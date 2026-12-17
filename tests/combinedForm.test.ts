import { describe, expect, it } from 'vitest';
import {
  buildCombinedMessage,
  INTERESTS,
  isPersonalTrainingInterest,
  isTrialVisitInterest,
  isVisitInterest,
  submitLabelFor,
  TRAINING_GOALS,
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

  it('rejects unknown interest and a provided-but-invalid preferred time', () => {
    const errors = validateCombined(
      { ...base, interest: 'Free trial', preferredTime: 'Midnight' },
      TODAY,
    );
    expect(errors.interest).toBeTruthy();
    expect(errors.preferredTime).toBeTruthy();
  });

  it('preferred time is optional for every non-visit interest', () => {
    for (const interest of INTERESTS.filter((i) => i !== 'Book a visit')) {
      expect(validateCombined({ name: base.name, interest }, TODAY, 600)).toEqual({});
      expect(
        validateCombined({ name: base.name, interest, preferredTime: '' }, TODAY, 600),
      ).toEqual({});
      expect(
        validateCombined({ name: base.name, interest, preferredTime: '  ' }, TODAY, 600),
      ).toEqual({});
    }
  });

  it('visit requests need no preferred time and ignore a stale one', () => {
    const visit = {
      name: base.name,
      interest: 'Book a visit',
      visitDate: '2026-12-18',
      visitSlotMinutes: 7 * 60,
    };
    expect(validateCombined(visit, TODAY, 600)).toEqual({});
    expect(validateCombined({ ...visit, preferredTime: '' }, TODAY, 600)).toEqual({});
    // Even a stale/invalid hidden value must not block a visit.
    expect(validateCombined({ ...visit, preferredTime: 'Midnight' }, TODAY, 600)).toEqual({});
    expect(validateCombined({ ...visit, preferredTime: 'Evening (4–9 PM)' }, TODAY, 600)).toEqual(
      {},
    );
  });

  it('goal is optional for personal training, validated only when provided', () => {
    const pt = { name: base.name, interest: 'Personal training' };
    expect(validateCombined(pt, TODAY, 600)).toEqual({});
    expect(validateCombined({ ...pt, goal: '' }, TODAY, 600)).toEqual({});
    expect(validateCombined({ ...pt, goal: TRAINING_GOALS[0] }, TODAY, 600)).toEqual({});
    // Every option in the v5 goal select must validate.
    for (const goal of ['Strength', 'Muscle building', 'Fat loss', 'General fitness']) {
      expect(validateCombined({ ...pt, goal }, TODAY, 600)).toEqual({});
    }
    expect(validateCombined({ ...pt, goal: 'Get huge overnight' }, TODAY, 600).goal).toBeTruthy();
  });

  it('a stale goal never blocks other interests', () => {
    expect(validateCombined({ ...base, goal: 'Get huge overnight' }, TODAY, 600)).toEqual({});
    expect(
      validateCombined(
        {
          name: base.name,
          interest: 'Book a visit',
          goal: 'Get huge overnight',
          visitDate: '2026-12-18',
          visitSlotMinutes: 7 * 60,
        },
        TODAY,
        600,
      ),
    ).toEqual({});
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

  it('fees interests carry the published monthly price, negotiable', () => {
    expect(buildCombinedMessage(base)).toContain('₹2,000/month (negotiable)');
    const student = buildCombinedMessage({ name: base.name, interest: 'Student membership' });
    expect(student).toContain('₹2,000/month (negotiable)');
    expect(student).toContain('student gym membership');
  });

  it('personal training is negotiable with no invented total', () => {
    const pt = buildCombinedMessage({ name: base.name, interest: 'Personal training' });
    expect(pt).toMatch(/negotiable/);
    expect(pt).not.toMatch(/₹/);
  });

  it('trial visit asks about availability and terms, never free', () => {
    expect(validateCombined({ name: base.name, interest: 'Trial visit' }, TODAY, 600)).toEqual({});
    const msg = buildCombinedMessage({
      name: base.name,
      interest: 'Trial visit',
      preferredTime: 'Morning (8–11 AM)',
    });
    expect(msg).toContain("I'm interested in: Trial visit.");
    expect(msg).toContain('Please share trial visit availability and terms.');
    expect(msg).not.toMatch(/free/i);
    expect(isTrialVisitInterest('Trial visit')).toBe(true);
    expect(isTrialVisitInterest('Book a visit')).toBe(false);
  });

  it('includes the preferred-time line only when provided', () => {
    expect(buildCombinedMessage(base)).toContain('Preferred workout time: Early morning (5–8 AM).');
    const without = buildCombinedMessage({ name: base.name, interest: base.interest });
    expect(without).not.toContain('Preferred workout time');
    const blank = buildCombinedMessage({ ...base, preferredTime: '  ' });
    expect(blank).not.toContain('Preferred workout time');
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

  it('excludes preferred time and goal from visit messages even if set', () => {
    const msg = buildCombinedMessage({
      ...base,
      interest: 'Book a visit',
      goal: TRAINING_GOALS[0],
      visitDate: '2026-12-20',
      visitSlotMinutes: 8 * 60,
    });
    expect(msg).not.toContain('Preferred workout time');
    expect(msg).not.toContain('My goal');
  });

  it('includes the goal only for personal training when set', () => {
    const pt = buildCombinedMessage({
      name: base.name,
      interest: 'Personal training',
      goal: 'Lose weight',
      preferredTime: 'Evening (4–9 PM)',
    });
    expect(pt).toContain("I'm interested in: Personal training.");
    expect(pt).toContain('My goal: Lose weight.');
    expect(pt).toContain('Preferred workout time: Evening (4–9 PM).');

    const noGoal = buildCombinedMessage({ name: base.name, interest: 'Personal training' });
    expect(noGoal).not.toContain('My goal');

    const other = buildCombinedMessage({ ...base, goal: 'Lose weight' });
    expect(other).not.toContain('My goal');
  });

  it('isVisitInterest only matches the visit option', () => {
    expect(isVisitInterest('Book a visit')).toBe(true);
    expect(isVisitInterest('Membership fees')).toBe(false);
    expect(isPersonalTrainingInterest('Personal training')).toBe(true);
    expect(isPersonalTrainingInterest('Membership fees')).toBe(false);
  });
});

describe('submitLabelFor', () => {
  it('maps each interest to its submit label', () => {
    expect(submitLabelFor('Membership fees')).toBe('Get Membership Fees');
    expect(submitLabelFor('Book a visit')).toBe('Request a Visit');
    expect(submitLabelFor('Personal training')).toBe('Ask About Training');
    expect(submitLabelFor('Student membership')).toBe('Ask About Student Plans');
    expect(submitLabelFor('Trial visit')).toBe('Ask About a Trial Visit');
    expect(submitLabelFor('Other')).toBe('Continue on WhatsApp');
  });

  it('defaults for empty or unknown interests', () => {
    expect(submitLabelFor('')).toBe('Continue on WhatsApp');
    expect(submitLabelFor('Free trial')).toBe('Continue on WhatsApp');
  });
});
