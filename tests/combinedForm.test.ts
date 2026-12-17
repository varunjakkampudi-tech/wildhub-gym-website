import { describe, expect, it } from 'vitest';
import {
  buildCombinedMessage,
  isVisitInterest,
  validateCombined,
  type CombinedInput,
} from '../src/lib/combinedForm';

// Thursday 2026-12-17; Sunday is 2026-12-20.
const TODAY = '2026-12-17';

const base: CombinedInput = {
  name: 'Alex Kumar',
  interest: 'Membership fees',
  preferredTime: 'Early morning (5–8 AM)',
};

describe('validateCombined', () => {
  it('accepts a plain fees enquiry without visit fields', () => {
    expect(validateCombined(base, TODAY, 600)).toEqual({});
  });

  it('rejects unknown interest and preferred time', () => {
    const errors = validateCombined(
      { ...base, interest: 'Free trial', preferredTime: 'Midnight' },
      TODAY,
    );
    expect(errors.interest).toBeTruthy();
    expect(errors.preferredTime).toBeTruthy();
  });

  it('requires date and slot only for visit requests', () => {
    const errors = validateCombined({ ...base, interest: 'Book a visit' }, TODAY, 600);
    expect(errors.visitDate).toBeTruthy();
    expect(errors.visitSlot).toBeTruthy();
    expect(validateCombined(base, TODAY, 600).visitDate).toBeUndefined();
  });

  it('accepts a valid future visit', () => {
    const errors = validateCombined(
      { ...base, interest: 'Book a visit', visitDate: '2026-12-18', visitSlotMinutes: 7 * 60 },
      TODAY,
      600,
    );
    expect(errors).toEqual({});
  });

  it('rejects Sunday evening visits (morning-only)', () => {
    const errors = validateCombined(
      { ...base, interest: 'Book a visit', visitDate: '2026-12-20', visitSlotMinutes: 18 * 60 },
      TODAY,
      600,
    );
    expect(errors.visitSlot).toMatch(/Sunday/);
  });

  it('rejects elapsed slots today (IST)', () => {
    const errors = validateCombined(
      { ...base, interest: 'Book a visit', visitDate: TODAY, visitSlotMinutes: 9 * 60 },
      TODAY,
      15 * 60,
    );
    expect(errors.visitSlot).toMatch(/already passed/);
  });

  it('rejects past dates and overlong messages', () => {
    const errors = validateCombined(
      {
        ...base,
        interest: 'Book a visit',
        visitDate: '2026-12-16',
        visitSlotMinutes: 7 * 60,
        message: 'x'.repeat(501),
      },
      TODAY,
      600,
    );
    expect(errors.visitDate).toBeTruthy();
    expect(errors.message).toBeTruthy();
  });
});

describe('buildCombinedMessage', () => {
  it('composes an enquiry message', () => {
    const msg = buildCombinedMessage({ ...base, message: 'Student at SRKR' });
    expect(msg).toContain("I'm Alex Kumar.");
    expect(msg).toContain("I'm interested in: Membership fees.");
    expect(msg).toContain('Message: Student at SRKR');
  });

  it('composes a visit request asking for confirmation', () => {
    const msg = buildCombinedMessage({
      ...base,
      interest: 'Book a visit',
      visitDate: '2026-12-20',
      visitSlotMinutes: 8 * 60,
    });
    expect(msg).toContain('visit the gym on Sunday, 20 December 2026 at 8:00 AM');
    expect(msg).toContain('Please confirm if this time works.');
  });

  it('isVisitInterest only matches the visit option', () => {
    expect(isVisitInterest('Book a visit')).toBe(true);
    expect(isVisitInterest('Membership fees')).toBe(false);
  });
});
