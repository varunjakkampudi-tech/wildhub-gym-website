import type { Enquiry } from './whatsapp';

export type EnquiryErrors = Partial<Record<'name' | 'goal' | 'preferredTime' | 'message', string>>;

export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: EnquiryErrors;
}

export const GOALS = [
  'Build muscle / strength',
  'Lose weight',
  'General fitness',
  'Beginner — need guidance',
  'Personal training enquiry',
  'Student membership enquiry',
] as const;

export const PREFERRED_TIMES = [
  'Early morning (5–8 AM)',
  'Morning (8–11 AM)',
  'Afternoon (12–4 PM)',
  'Evening (4–9 PM)',
  'Not sure yet',
] as const;

const MAX_NAME = 60;
const MAX_MESSAGE = 500;

/**
 * Validate the enquiry form. Pure function — the UI layer only
 * renders the returned errors, so rules stay unit-testable.
 */
export function validateEnquiry(input: Enquiry): ValidationResult {
  const errors: EnquiryErrors = {};

  const name = input.name.trim();
  if (name.length === 0) errors.name = 'Please enter your name.';
  else if (name.length < 2) errors.name = 'Name looks too short.';
  else if (name.length > MAX_NAME) errors.name = `Keep the name under ${MAX_NAME} characters.`;
  else if (!/^[\p{L}][\p{L}\p{M}\s.'-]*$/u.test(name))
    errors.name = 'Please use letters only for your name.';

  if (!(GOALS as readonly string[]).includes(input.goal))
    errors.goal = 'Please choose your fitness goal.';

  if (!(PREFERRED_TIMES as readonly string[]).includes(input.preferredTime))
    errors.preferredTime = 'Please choose a preferred workout time.';

  if ((input.message?.trim().length ?? 0) > MAX_MESSAGE)
    errors.message = `Keep the message under ${MAX_MESSAGE} characters.`;

  return { valid: Object.keys(errors).length === 0, errors };
}
