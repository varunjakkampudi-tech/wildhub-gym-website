import {
  calculateFitness,
  calculatorFingerprint,
  resultsAreStale,
  validateCalculatorInput,
  type CalculatorErrors,
  type CalculatorInput,
} from '../lib/calculators';
import {
  formatVisitDate,
  nowMinutesInGymTimeZone,
  slotLabel,
  slotsForDate,
  todayIsoInGymTimeZone,
  validateVisit,
  type VisitErrors,
} from '../lib/booking';
import { whatsappLink } from '../lib/whatsapp';

function renderErrors(
  form: HTMLFormElement,
  errors: Record<string, string | undefined>,
  fields: readonly string[],
): void {
  for (const field of fields) {
    const input = form.elements.namedItem(field) as HTMLElement | null;
    const errorEl = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
    const message = errors[field];
    if (errorEl) {
      errorEl.textContent = message ?? '';
      errorEl.hidden = !message;
    }
    if (message) input?.setAttribute('aria-invalid', 'true');
    else input?.removeAttribute('aria-invalid');
  }
}

function focusFirstInvalid(
  form: HTMLFormElement,
  errors: Record<string, string | undefined>,
  fields: readonly string[],
): void {
  const first = fields.find((f) => errors[f]);
  if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
}

/** Clear a field's error (and any form status) as soon as it is edited. */
function clearErrorsOnEdit(form: HTMLFormElement, status: HTMLElement | null): void {
  form.addEventListener('input', (event) => {
    if (status) status.textContent = '';
    const target = event.target as HTMLElement;
    const field = target.getAttribute('name');
    if (!field) return;
    target.removeAttribute('aria-invalid');
    const errorEl = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  });
}

const CALC_FIELDS = ['sex', 'age', 'heightCm', 'weightKg', 'activity', 'goal'] as const;

/** BMI + calorie calculator. Computes locally; nothing is sent/stored. */
export function initCalculator(): void {
  const form = document.querySelector<HTMLFormElement>('[data-calculator-form]');
  if (!form) return;
  // No-JS privacy: the form ships hidden so it can never native-GET
  // submit personal data into the URL; JS reveals it on init.
  form.hidden = false;
  const results = form.querySelector<HTMLElement>('[data-calculator-results]');
  const status = form.querySelector<HTMLElement>('[data-calculator-status]');
  clearErrorsOnEdit(form, status);
  const waCta = form.querySelector<HTMLAnchorElement>('[data-calculator-whatsapp]');
  const preview = form.querySelector<HTMLElement>('[data-calculator-preview]');
  const readInput = (): CalculatorInput => {
    const data = new FormData(form);
    return {
      sex: String(data.get('sex') ?? ''),
      age: Number(data.get('age')),
      heightCm: Number(data.get('heightCm')),
      weightKg: Number(data.get('weightKg')),
      activity: String(data.get('activity') ?? ''),
      goal: String(data.get('goal') ?? ''),
    };
  };
  // WH-13: editing any input after calculating invalidates the shown
  // results and the WhatsApp share link until recalculated, so stale
  // numbers can never be read or sent as if current.
  let computedFor: string | null = null;
  const invalidateStaleResults = (): void => {
    if (!resultsAreStale(computedFor, readInput())) return;
    computedFor = null;
    if (results) results.hidden = true;
    if (preview) preview.hidden = true;
    if (waCta) {
      waCta.hidden = true;
      waCta.removeAttribute('href');
    }
    if (status) {
      status.textContent = 'Inputs changed — calculate again to see updated estimates.';
    }
  };
  form.addEventListener('input', invalidateStaleResults);
  form.addEventListener('change', invalidateStaleResults);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = readInput();
    const errors: CalculatorErrors = validateCalculatorInput(input);
    renderErrors(form, errors, CALC_FIELDS);
    if (Object.keys(errors).length > 0) {
      if (status) status.textContent = 'Please fix the highlighted fields and try again.';
      computedFor = null;
      if (results) results.hidden = true;
      focusFirstInvalid(form, errors, CALC_FIELDS);
      return;
    }

    const result = calculateFitness(input);
    const set = (key: string, value: string): void => {
      const el = form.querySelector<HTMLElement>(`[data-result="${key}"]`);
      if (el) el.textContent = value;
    };
    set('bmi', result.bmi.toFixed(1));
    set('bmiCategory', result.bmiCategory);
    set('bmr', `${result.bmr.toLocaleString('en-IN')} kcal`);
    set('tdee', `${result.tdee.toLocaleString('en-IN')} kcal/day`);
    set('target', `${result.targetCalories.toLocaleString('en-IN')} kcal/day`);
    set('protein', `${result.proteinRange[0]}–${result.proteinRange[1]} g/day`);
    if (results) results.hidden = false;
    if (status) {
      status.textContent = `Your results: BMI ${result.bmi.toFixed(1)}, ${result.bmiCategory}. Maintenance ${result.tdee.toLocaleString('en-IN')} kilocalories per day. Rough goal estimate ${result.targetCalories.toLocaleString('en-IN')} kilocalories per day. Protein ${result.proteinRange[0]} to ${result.proteinRange[1]} grams per day.`;
    }
    // Results are never auto-shared: the WhatsApp handoff happens only
    // if the visitor explicitly taps the CTA, and the exact message is
    // previewed beside it before they do.
    const message = `Hi WILDHUB Gym! I used your website calculator — BMI ${result.bmi.toFixed(1)} (${result.bmiCategory}), estimated maintenance ${result.tdee} kcal/day, rough goal estimate ${result.targetCalories} kcal/day (estimate only). Please guide me on training and membership.`;
    computedFor = calculatorFingerprint(input);
    if (preview) {
      preview.textContent = `Nothing is sent automatically. Only if you tap the button below, WhatsApp opens with this message ready to send: “${message}”`;
      preview.hidden = false;
    }
    if (waCta) {
      waCta.href = whatsappLink(message);
      waCta.hidden = false;
    }
  });
}

const VISIT_FIELDS = ['visitName', 'visitDate', 'visitSlot', 'visitGoal'] as const;

/** Book-a-visit request → WhatsApp message for gym confirmation. */
export function initVisitForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-visit-form]');
  if (!form) return;
  form.hidden = false; // ships hidden: no native-GET submit without JS
  const status = form.querySelector<HTMLElement>('[data-visit-status]');
  clearErrorsOnEdit(form, status);
  const dateInput = form.elements.namedItem('visitDate') as HTMLInputElement | null;
  const slotSelect = form.elements.namedItem('visitSlot') as HTMLSelectElement | null;
  if (dateInput) dateInput.min = todayIsoInGymTimeZone();

  // Offer only slots that exist for the chosen date: Sunday shows
  // morning slots only, and today's elapsed slots are removed.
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

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const input = {
      name: String(data.get('visitName') ?? ''),
      date: String(data.get('visitDate') ?? ''),
      slotMinutes: Number(data.get('visitSlot')),
      goal: String(data.get('visitGoal') ?? ''),
    };
    const rawErrors: VisitErrors = validateVisit(
      input,
      todayIsoInGymTimeZone(),
      nowMinutesInGymTimeZone(),
    );
    const errors: Record<string, string | undefined> = {
      visitName: rawErrors.name,
      visitDate: rawErrors.date,
      visitSlot: rawErrors.slot,
      visitGoal: rawErrors.goal,
    };
    renderErrors(form, errors, VISIT_FIELDS);
    if (Object.keys(rawErrors).length > 0) {
      if (status) status.textContent = 'Please fix the highlighted fields and try again.';
      focusFirstInvalid(form, errors, VISIT_FIELDS);
      return;
    }
    if (status) {
      status.textContent = 'Opening WhatsApp — the gym will confirm your visit there.';
    }
    const message = [
      `Hi WILDHUB Gym! I'm ${input.name.trim()}.`,
      `I would like to visit the gym on ${formatVisitDate(input.date)} at ${slotLabel(input.slotMinutes)}.`,
      `My goal: ${input.goal.trim()}.`,
      'Please confirm if this time works. Thank you!',
    ].join('\n');
    window.open(whatsappLink(message), '_blank', 'noopener');
  });
}
