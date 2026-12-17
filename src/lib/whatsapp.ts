import { DEFAULT_WHATSAPP_MESSAGE, GYM } from '../config/gym';

/**
 * Build a wa.me deep link. The message is always URL-encoded so
 * newlines, ₹ symbols and punctuation survive the handoff to WhatsApp.
 */
export function whatsappLink(message: string = DEFAULT_WHATSAPP_MESSAGE): string {
  const trimmed = message.trim();
  const text = trimmed.length > 0 ? trimmed : DEFAULT_WHATSAPP_MESSAGE;
  return `https://wa.me/${GYM.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export interface Enquiry {
  readonly name: string;
  readonly goal: string;
  readonly preferredTime: string;
  readonly message?: string;
}

/** Compose the prefilled WhatsApp message from the enquiry form. */
export function buildEnquiryMessage(enquiry: Enquiry): string {
  const lines = [
    `Hi WILDHUB Gym! I'm ${enquiry.name.trim()}.`,
    `My goal: ${enquiry.goal.trim()}.`,
    `Preferred workout time: ${enquiry.preferredTime.trim()}.`,
  ];
  const extra = enquiry.message?.trim();
  if (extra) lines.push(`Message: ${extra}`);
  lines.push('Please share membership fees and joining details. Thank you!');
  return lines.join('\n');
}

/** Intent-specific enquiry links used by the membership cards. */
export function membershipEnquiryLink(intent: string): string {
  return whatsappLink(
    `Hi WILDHUB Gym! I'd like to know the fees and details for ${intent}. Please share the information.`,
  );
}

export const telLink = `tel:${GYM.phoneE164}`;
