import { formatVisitDate, slotLabel, validateVisit } from './booking';
import { GOALS, PREFERRED_TIMES } from './validation';

/**
 * Combined enquiry + book-a-visit form (v4, conditional fields v5,
 * trial visit + published monthly price v6).
 * One form, one WhatsApp handoff: choosing "Book a visit" reveals
 * date/slot fields validated by the same booking rules as before
 * (Sunday morning-only, elapsed slots rejected in IST) and hides the
 * preferred-workout-time field; "Personal training" reveals an
 * optional goal field. Preferred workout time is optional for every
 * interest — validated only when provided, and ignored entirely for
 * visit requests. Nothing is booked by the website — the gym
 * confirms on WhatsApp. Pure logic, unit-tested.
 */

export const INTERESTS = [
  'Membership fees',
  'Book a visit',
  'Trial visit',
  'Personal training',
  'Student membership',
  'Other',
] as const;

export type Interest = (typeof INTERESTS)[number];

/**
 * Allowed values for the optional personal-training goal select:
 * the v5 select options (Strength / Muscle building / Fat loss /
 * General fitness) plus the legacy enquiry goal list, so validation
 * accepts whichever set the markup ships. Option values must match
 * these strings exactly.
 */
export const TRAINING_GOALS = [
  'Strength',
  'Muscle building',
  'Fat loss',
  'General fitness',
  ...GOALS.filter((goal) => goal !== 'General fitness'),
] as const;

export type TrainingGoal = (typeof TRAINING_GOALS)[number];

export interface CombinedInput {
  readonly name: string;
  readonly interest: string;
  /** Optional for all interests; ignored for visit requests. */
  readonly preferredTime?: string;
  /** Optional; only used for personal-training enquiries. */
  readonly goal?: string;
  readonly message?: string;
  /** ISO date, required only for visit requests. */
  readonly visitDate?: string;
  /** Minutes from midnight, required only for visit requests. */
  readonly visitSlotMinutes?: number;
}

export type CombinedErrors = Partial<
  Record<
    'name' | 'interest' | 'preferredTime' | 'goal' | 'message' | 'visitDate' | 'visitSlot',
    string
  >
>;

export const isVisitInterest = (interest: string): boolean => interest === 'Book a visit';

export const isPersonalTrainingInterest = (interest: string): boolean =>
  interest === 'Personal training';

/** Trial-visit enquiry: ask-only, no free-trial promise (v6). */
export const isTrialVisitInterest = (interest: string): boolean => interest === 'Trial visit';

/** Submit-button label for the chosen interest (default: generic). */
export function submitLabelFor(interest: string): string {
  switch (interest) {
    case 'Membership fees':
      return 'Get Membership Fees';
    case 'Book a visit':
      return 'Request a Visit';
    case 'Trial visit':
      return 'Ask About a Trial Visit';
    case 'Personal training':
      return 'Ask About Training';
    case 'Student membership':
      return 'Ask About Student Plans';
    default:
      return 'Continue on WhatsApp';
  }
}

const MAX_NAME = 60;
const MAX_MESSAGE = 500;

export function validateCombined(
  input: CombinedInput,
  todayIso: string,
  nowMinutes?: number | null,
): CombinedErrors {
  const errors: CombinedErrors = {};

  const name = input.name.trim();
  if (name.length === 0) errors.name = 'Please enter your name.';
  else if (name.length < 2) errors.name = 'Name looks too short.';
  else if (name.length > MAX_NAME) errors.name = `Keep the name under ${MAX_NAME} characters.`;
  else if (!/^[\p{L}][\p{L}\p{M}\s.'-]*$/u.test(name))
    errors.name = 'Please use letters only for your name.';

  if (!(INTERESTS as readonly string[]).includes(input.interest))
    errors.interest = 'Please choose what you are interested in.';

  // Preferred workout time is optional. For visit requests the field
  // is hidden, so a stale value must neither block nor be sent; for
  // other interests a provided value must be a known option.
  const preferredTime = input.preferredTime?.trim() ?? '';
  if (
    !isVisitInterest(input.interest) &&
    preferredTime.length > 0 &&
    !(PREFERRED_TIMES as readonly string[]).includes(preferredTime)
  )
    errors.preferredTime = 'Please choose a valid preferred workout time.';

  // Goal is optional and only shown for personal training; a stale
  // value from another interest is ignored, a provided one must be
  // a known option.
  const goal = input.goal?.trim() ?? '';
  if (
    isPersonalTrainingInterest(input.interest) &&
    goal.length > 0 &&
    !(TRAINING_GOALS as readonly string[]).includes(goal)
  )
    errors.goal = 'Please choose a valid goal.';

  if ((input.message?.trim().length ?? 0) > MAX_MESSAGE)
    errors.message = `Keep the message under ${MAX_MESSAGE} characters.`;

  if (isVisitInterest(input.interest)) {
    // Reuse the booking rules verbatim (hours, Sunday, elapsed slot).
    const visit = validateVisit(
      {
        name: name.length >= 2 ? name : 'Visitor',
        date: input.visitDate ?? '',
        slotMinutes: input.visitSlotMinutes ?? Number.NaN,
        goal: 'Visit',
      },
      todayIso,
      nowMinutes,
    );
    if (visit.date) errors.visitDate = visit.date;
    if (visit.slot) errors.visitSlot = visit.slot;
  }

  return errors;
}

/** Compose the prefilled WhatsApp message for the combined form. */
export function buildCombinedMessage(input: CombinedInput): string {
  const lines = [`Hi WILDHUB Gym! I'm ${input.name.trim()}.`];
  const visit = isVisitInterest(input.interest);
  if (visit && input.visitDate && input.visitSlotMinutes !== undefined) {
    lines.push(
      `I would like to visit the gym on ${formatVisitDate(input.visitDate)} at ${slotLabel(input.visitSlotMinutes)}.`,
      'Please confirm if this time works.',
    );
  } else {
    lines.push(`I'm interested in: ${input.interest.trim()}.`);
  }
  const goal = input.goal?.trim() ?? '';
  if (isPersonalTrainingInterest(input.interest) && goal) lines.push(`My goal: ${goal}.`);
  const preferredTime = input.preferredTime?.trim() ?? '';
  if (!visit && preferredTime) lines.push(`Preferred workout time: ${preferredTime}.`);
  const extra = input.message?.trim();
  if (extra) lines.push(`Message: ${extra}`);
  // Fees interests carry the owner-published monthly price; other
  // pricing stays negotiable with no invented totals, and a trial
  // visit is an ask about availability/terms, never a free promise.
  switch (input.interest.trim()) {
    case 'Membership fees':
      lines.push(
        'I saw monthly membership is ₹2,000/month (negotiable). Please share joining details. Thank you!',
      );
      break;
    case 'Student membership':
      lines.push(
        'I saw monthly membership is ₹2,000/month (negotiable). Please share student gym membership details. Thank you!',
      );
      break;
    case 'Personal training':
      lines.push(
        'Please share personal training fees and availability; I understand pricing is negotiable. Thank you!',
      );
      break;
    case 'Trial visit':
      lines.push('Please share trial visit availability and terms. Thank you!');
      break;
    case 'Book a visit':
      lines.push('Thank you!');
      break;
    default:
      lines.push('Please share the details. Thank you!');
  }
  return lines.join('\n');
}
