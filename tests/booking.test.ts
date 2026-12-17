import {
  dayIndexForIsoDate,
  formatVisitDate,
  validateVisit,
  VISIT_SLOTS,
  type VisitInput,
} from '../src/lib/booking';

// Reference: Thu 17 Dec 2026. Sat 19, Sun 20, Mon 21 Dec 2026.
const TODAY = '2026-12-17';
const base: VisitInput = {
  name: 'Varun',
  date: '2026-12-21', // Monday
  slotMinutes: 18 * 60,
  goal: 'Build muscle / strength',
};

describe('dayIndexForIsoDate', () => {
  it('maps ISO dates to weekday indexes without timezone shift', () => {
    expect(dayIndexForIsoDate('2026-12-20')).toBe(0); // Sunday
    expect(dayIndexForIsoDate('2026-12-21')).toBe(1); // Monday
    expect(dayIndexForIsoDate('2026-12-19')).toBe(6); // Saturday
  });

  it('rejects malformed and overflow dates', () => {
    expect(dayIndexForIsoDate('21-12-2026')).toBeNull();
    expect(dayIndexForIsoDate('2026-02-31')).toBeNull();
    expect(dayIndexForIsoDate('')).toBeNull();
  });
});

describe('validateVisit', () => {
  it('accepts a valid weekday evening visit', () => {
    expect(validateVisit(base, TODAY)).toEqual({});
  });

  it('accepts a visit today and rejects past dates', () => {
    expect(validateVisit({ ...base, date: TODAY }, TODAY)).toEqual({});
    expect(validateVisit({ ...base, date: '2026-12-16' }, TODAY).date).toBeTruthy();
  });

  it('enforces Sunday morning-only hours', () => {
    const sunday = { ...base, date: '2026-12-20' };
    expect(validateVisit({ ...sunday, slotMinutes: 7 * 60 }, TODAY)).toEqual({});
    expect(validateVisit({ ...sunday, slotMinutes: 9 * 60 }, TODAY)).toEqual({});
    const evening = validateVisit({ ...sunday, slotMinutes: 18 * 60 }, TODAY);
    expect(evening.slot).toContain('Sunday');
    // 5 AM is before Sunday opening (6 AM).
    expect(validateVisit({ ...sunday, slotMinutes: 5 * 60 }, TODAY).slot).toBeTruthy();
  });

  it('enforces weekday opening/closing bounds', () => {
    expect(validateVisit({ ...base, slotMinutes: 5 * 60 }, TODAY)).toEqual({});
    expect(validateVisit({ ...base, slotMinutes: 20 * 60 }, TODAY)).toEqual({});
    // Slots are hourly 5 AM–8 PM; anything else is not offered.
    expect(validateVisit({ ...base, slotMinutes: 21 * 60 }, TODAY).slot).toBeTruthy();
    expect(validateVisit({ ...base, slotMinutes: Number.NaN }, TODAY).slot).toBeTruthy();
  });

  it('validates name and goal', () => {
    expect(validateVisit({ ...base, name: ' ' }, TODAY).name).toBeTruthy();
    expect(validateVisit({ ...base, name: 'Varun123' }, TODAY).name).toBeTruthy();
    expect(validateVisit({ ...base, goal: '' }, TODAY).goal).toBeTruthy();
  });

  it('offers hourly slots from 5 AM to 8 PM', () => {
    expect(VISIT_SLOTS[0]).toBe(5 * 60);
    expect(VISIT_SLOTS[VISIT_SLOTS.length - 1]).toBe(20 * 60);
    expect(VISIT_SLOTS).toHaveLength(16);
  });
});

describe('formatVisitDate', () => {
  it('formats a human date', () => {
    expect(formatVisitDate('2026-12-20')).toContain('Sunday');
    expect(formatVisitDate('2026-12-20')).toContain('2026');
  });
});
