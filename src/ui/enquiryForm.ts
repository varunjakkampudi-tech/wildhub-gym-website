import {
  buildCombinedMessage,
  isPersonalTrainingInterest,
  isTrialVisitInterest,
  isVisitInterest,
  submitLabelFor,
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
  'goal',
  'preferredTime',
  'message',
] as const;

/**
 * Combined enquiry + book-a-visit form (v4, conditional fields v5):
 * one form, one WhatsApp handoff. "Book a visit" reveals date/slot
 * fields (Sunday morning-only, elapsed slots removed — same booking
 * rules as v3) and hides preferred workout time; "Personal training"
 * reveals the optional goal field. The submit label follows the
 * chosen interest. Ships hidden so it can never native-GET submit
 * without JS; the <noscript> fallback offers direct Call/WhatsApp
 * links. Typed values are preserved on validation failure and when
 * switching interest (we never reset or clear the form; hidden
 * fields are excluded by the pure logic, not by clearing them).
 * All v5 hooks are optional — missing elements are skipped so this
 * works before/after the markup lands.
 */
export function initCombinedForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-combined-form]');
  if (!form) return;
  form.hidden = false;
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const interestSelect = form.elements.namedItem('interest') as HTMLSelectElement | null;
  const visitFields = form.querySelector<HTMLElement>('[data-visit-fields]');
  const preferredTimeField = form.querySelector<HTMLElement>('[data-preferred-time-field]');
  const goalField = form.querySelector<HTMLElement>('[data-goal-field]');
  const submitLabel = form.querySelector<HTMLElement>('[data-submit-label]');
  const dateInput = form.elements.namedItem('visitDate') as HTMLInputElement | null;
  const slotSelect = form.elements.namedItem('visitSlot') as HTMLSelectElement | null;
  if (dateInput) dateInput.min = todayIsoInGymTimeZone();

  // Preferred workout time and goal are optional — never advertise
  // them as required to assistive tech, whatever the markup says.
  for (const name of ['preferredTime', 'goal'] as const) {
    (form.elements.namedItem(name) as HTMLElement | null)?.removeAttribute('aria-required');
  }

  const syncConditionalFields = (): void => {
    const interest = interestSelect?.value ?? '';
    if (visitFields) visitFields.hidden = !isVisitInterest(interest);
    if (preferredTimeField) preferredTimeField.hidden = isVisitInterest(interest);
    if (goalField) goalField.hidden = !isPersonalTrainingInterest(interest);
    if (submitLabel) submitLabel.textContent = submitLabelFor(interest);
  };
  interestSelect?.addEventListener('change', syncConditionalFields);
  syncConditionalFields();

  // Hero/nav/FAQ links preselect an interest (e.g. "Book a Visit").
  document.querySelectorAll<HTMLAnchorElement>('[data-interest]').forEach((link) => {
    link.addEventListener('click', () => {
      if (interestSelect && link.dataset.interest) {
        interestSelect.value = link.dataset.interest;
        syncConditionalFields();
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
      goal: String(data.get('goal') ?? ''),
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
        : isTrialVisitInterest(input.interest)
          ? 'Opening WhatsApp — the gym will confirm trial visit availability and terms there.'
          : 'Opening WhatsApp with your enquiry — just press send there.';
    }
    const handoffUrl = whatsappLink(buildCombinedMessage(input));
    const popup = window.open(handoffUrl, '_blank', 'noopener');
    if (!popup && status) {
      // Popup blocked: never leave the visitor with a dead end —
      // offer the same handoff as a plain link they can tap, and
      // move focus to it so keyboard users find it immediately.
      status.textContent = 'Your browser blocked the WhatsApp window. ';
      const fallback = document.createElement('a');
      fallback.href = handoffUrl;
      fallback.target = '_blank';
      fallback.rel = 'noopener noreferrer';
      fallback.textContent = 'Open your WhatsApp enquiry';
      status.append(fallback);
      fallback.focus();
    }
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
