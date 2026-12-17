import { validateEnquiry, type EnquiryErrors } from '../lib/validation';
import { buildEnquiryMessage, membershipEnquiryLink, whatsappLink } from '../lib/whatsapp';

/** Wire membership-card CTAs to intent-specific WhatsApp messages. */
export function initMembershipLinks(): void {
  document.querySelectorAll<HTMLAnchorElement>('[data-membership-intent]').forEach((link) => {
    const intent = link.dataset.membershipIntent;
    if (intent) link.href = membershipEnquiryLink(intent);
  });
}

const FIELD_IDS = ['name', 'goal', 'preferredTime', 'message'] as const;

/**
 * Enquiry form: validates, shows inline errors (aria-describedby),
 * then opens WhatsApp with the composed message. Without JS the form
 * still exposes direct Call/WhatsApp links beside it.
 */
export function initEnquiryForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-enquiry-form]');
  if (!form) return;
  form.hidden = false; // ships hidden: no native-GET submit without JS
  const status = form.querySelector<HTMLElement>('[data-form-status]');

  const showErrors = (errors: EnquiryErrors): void => {
    for (const field of FIELD_IDS) {
      const input = form.elements.namedItem(field) as HTMLElement | null;
      const errorEl = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
      const message = errors[field];
      if (errorEl) {
        errorEl.textContent = message ?? '';
        errorEl.hidden = !message;
      }
      if (input) {
        // Only present an error state after a submit attempt; never mark
        // untouched fields invalid.
        if (message) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      }
    }
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const enquiry = {
      name: String(data.get('name') ?? ''),
      goal: String(data.get('goal') ?? ''),
      preferredTime: String(data.get('preferredTime') ?? ''),
      message: String(data.get('message') ?? ''),
    };
    const { valid, errors } = validateEnquiry(enquiry);
    showErrors(errors);

    if (!valid) {
      if (status) status.textContent = 'Please fix the highlighted fields and try again.';
      const firstInvalid = FIELD_IDS.find((f) => errors[f]);
      if (firstInvalid) {
        (form.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus();
      }
      return;
    }

    if (status) {
      status.textContent = 'Opening WhatsApp with your enquiry — just press send there.';
    }
    window.open(whatsappLink(buildEnquiryMessage(enquiry)), '_blank', 'noopener');
  });

  form.addEventListener('input', (event) => {
    if (status) status.textContent = '';
    // Clear a field's error as soon as the user edits it.
    const target = event.target as HTMLElement;
    const field = target.getAttribute('name');
    if (field) {
      target.removeAttribute('aria-invalid');
      const errorEl = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.hidden = true;
      }
    }
  });
}
