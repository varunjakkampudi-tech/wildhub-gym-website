import {
  buildCombinedMessage,
  isVisitInterest,
  validateCombined,
  type CombinedErrors,
} from '../lib/combinedForm';
import { nowMinutesInGymTimeZone, slotsForDate, todayIsoInGymTimeZone } from '../lib/booking';
import { membershipEnquiryLink, whatsappLink } from '../lib/whatsapp';

/** Wire membership enquiry chips to intent-specific WhatsApp messages. */
export function initMembershipLinks(): void {
  document.querySelectorAll<HTMLAnchorElement>('[data-membership-intent]').forEach((link) => {
    const intent = link.dataset.membershipIntent;
    if (intent) link.href = membershipEnquiryLink(intent);
  });
}

const FIELD_IDS = [
  'name',
  'interest',
  'visitDate',
  'visitSlot',
  'preferredTime',
  'message',
] as const;

/**
 * Combined enquiry + book-a-visit form (v4): one form, one WhatsApp
 * handoff. "Book a visit" reveals date/slot fields (Sunday
 * morning-only, elapsed slots removed — same booking rules as v3).
 * Ships hidden so it can never native-GET submit without JS; the
 * <noscript> fallback offers direct Call/WhatsApp links. Typed values
 * are preserved on validation failure (we never reset the form).
 */
export function initCombinedForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-combined-form]');
  if (!form) return;
  form.hidden = false;
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const interestSelect = form.elements.namedItem('interest') as HTMLSelectElement | null;
  const visitFields = form.querySelector<HTMLElement>('[data-visit-fields]');
  const dateInput = form.elements.namedItem('visitDate') as HTMLInputElement | null;
  const slotSelect = form.elements.namedItem('visitSlot') as HTMLSelectElement | null;
  if (dateInput) dateInput.min = todayIsoInGymTimeZone();

  const syncVisitFields = (): void => {
    if (visitFields && interestSelect) {
      visitFields.hidden = !isVisitInterest(interestSelect.value);
    }
  };
  interestSelect?.addEventListener('change', syncVisitFields);
  syncVisitFields();

  // Hero/nav/FAQ "Book a Visit" links preselect the visit interest.
  document.querySelectorAll<HTMLAnchorElement>('[data-interest]').forEach((link) => {
    link.addEventListener('click', () => {
      if (interestSelect && link.dataset.interest) {
        interestSelect.value = link.dataset.interest;
        syncVisitFields();
      }
    });
  });

  // Offer only slots that exist for the chosen date.
  const refreshSlots = (): void => {
    if (!dateInput || !slotSelect) return;
    const allowed = new Set(
      slotsForDate(dateInput.value, todayIsoInGymTimeZone(), nowMinutesInGymTimeZone()),
    );
    let selectedStillValid = false;
    slotSelect.querySelectorAll<HTMLOptionElement>('option[value]').forEach((option) => {
      if (option.value === '') return;
      const ok = allowed.has(Number(option.value));
      option.hidden = !ok;
      option.disabled = !ok;
      if (ok && option.selected) selectedStillValid = true;
    });
    if (!selectedStillValid) slotSelect.value = '';
  };
  dateInput?.addEventListener('change', refreshSlots);
  refreshSlots();

  const showErrors = (errors: CombinedErrors): void => {
    for (const field of FIELD_IDS) {
      const input = form.elements.namedItem(field) as HTMLElement | null;
      const errorEl = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
      const message = errors[field];
      if (errorEl) {
        errorEl.textContent = message ?? '';
        errorEl.hidden = !message;
      }
      if (input) {
        if (message) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      }
    }
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const input = {
      name: String(data.get('name') ?? ''),
      interest: String(data.get('interest') ?? ''),
      preferredTime: String(data.get('preferredTime') ?? ''),
      message: String(data.get('message') ?? ''),
      visitDate: String(data.get('visitDate') ?? ''),
      visitSlotMinutes: Number(data.get('visitSlot')),
    };
    const errors = validateCombined(input, todayIsoInGymTimeZone(), nowMinutesInGymTimeZone());
    showErrors(errors);

    if (Object.keys(errors).length > 0) {
      if (status) status.textContent = 'Please fix the highlighted fields and try again.';
      const firstInvalid = FIELD_IDS.find((f) => errors[f]);
      if (firstInvalid) {
        (form.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus();
      }
      return;
    }

    if (status) {
      status.textContent = isVisitInterest(input.interest)
        ? 'Opening WhatsApp — the gym will confirm your visit there.'
        : 'Opening WhatsApp with your enquiry — just press send there.';
    }
    window.open(whatsappLink(buildCombinedMessage(input)), '_blank', 'noopener');
  });

  form.addEventListener('input', (event) => {
    if (status) status.textContent = '';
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
