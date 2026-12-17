import { formatVisitDate, slotLabel, validateVisit } from './booking';
import { PREFERRED_TIMES } from './validation';

/**
 * Combined enquiry + book-a-visit form (v4). One form, one WhatsApp
 * handoff: choosing "Book a visit" reveals date/slot fields validated
 * by the same booking rules as before (Sunday morning-only, elapsed
 * slots rejected in IST). Nothing is booked by the website — the gym
 * confirms on WhatsApp. Pure logic, unit-tested.
 */

export const INTERESTS = [
  'Membership fees',
  'Book a visit',
  'Personal training',
  'Student membership',
  'Other',
] as const;

export type Interest = (typeof INTERESTS)[number];

export interface CombinedInput {
  readonly name: string;
  readonly interest: string;
  readonly preferredTime: string;
  readonly message?: string;
  /** ISO date, required only for visit requests. */
  readonly visitDate?: string;
  /** Minutes from midnight, required only for visit requests. */
  readonly visitSlotMinutes?: number;
}

export type CombinedErrors = Partial<
  Record<'name' | 'interest' | 'preferredTime' | 'message' | 'visitDate' | 'visitSlot', string>
>;

export const isVisitInterest = (interest: string): boolean => interest === 'Book a visit';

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

  if (!(PREFERRED_TIMES as readonly string[]).includes(input.preferredTime))
    errors.preferredTime = 'Please choose a preferred workout time.';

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
  if (isVisitInterest(input.interest) && input.visitDate && input.visitSlotMinutes !== undefined) {
    lines.push(
      `I would like to visit the gym on ${formatVisitDate(input.visitDate)} at ${slotLabel(input.visitSlotMinutes)}.`,
      'Please confirm if this time works.',
    );
  } else {
    lines.push(`I'm interested in: ${input.interest.trim()}.`);
  }
  lines.push(`Preferred workout time: ${input.preferredTime.trim()}.`);
  const extra = input.message?.trim();
  if (extra) lines.push(`Message: ${extra}`);
  lines.push('Please share membership fees and joining details. Thank you!');
  return lines.join('\n');
}
