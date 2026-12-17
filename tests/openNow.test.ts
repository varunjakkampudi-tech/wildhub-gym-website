import { formatMinutes, getOpenStatus, zonedParts } from '../src/lib/openNow';

/**
 * IST = UTC+05:30. Reference week: Thu 17 Dec 2026 (IST), so
 * Sat = 19 Dec, Sun = 20 Dec, Mon = 21 Dec 2026.
 * Helper converts an IST wall-clock time to the UTC instant.
 */
const ist = (day: number, hour: number, minute = 0): Date =>
  new Date(Date.UTC(2026, 11, day, hour, minute) - 5.5 * 60 * 60 * 1000);

describe('formatMinutes', () => {
  it('formats AM/PM boundaries', () => {
    expect(formatMinutes(0)).toBe('12:00 AM');
    expect(formatMinutes(5 * 60)).toBe('5:00 AM');
    expect(formatMinutes(12 * 60)).toBe('12:00 PM');
    expect(formatMinutes(21 * 60)).toBe('9:00 PM');
    expect(formatMinutes(10 * 60 + 30)).toBe('10:30 AM');
  });
});

describe('zonedParts', () => {
  it('reads IST wall clock regardless of device timezone', () => {
    // 2026-12-21T00:00Z is Monday 05:30 IST.
    const parts = zonedParts(new Date(Date.UTC(2026, 11, 21, 0, 0)));
    expect(parts.dayIndex).toBe(1);
    expect(parts.minutes).toBe(5 * 60 + 30);
  });
});

describe('getOpenStatus — weekday (Mon–Sat 5 AM–9 PM)', () => {
  it('is closed one minute before opening', () => {
    const s = getOpenStatus(ist(21, 4, 59));
    expect(s.isOpen).toBe(false);
    expect(s.label).toBe('Closed · opens 5:00 AM today');
    expect(s.minutesUntilChange).toBe(1);
  });

  it('opens exactly at 5:00 AM (inclusive boundary)', () => {
    const s = getOpenStatus(ist(21, 5, 0));
    expect(s.isOpen).toBe(true);
    expect(s.label).toBe('Open now · closes 9:00 PM');
  });

  it('is open mid-day and at 8:59 PM', () => {
    expect(getOpenStatus(ist(21, 13, 0)).isOpen).toBe(true);
    expect(getOpenStatus(ist(21, 20, 59)).isOpen).toBe(true);
  });

  it('closes exactly at 9:00 PM (exclusive boundary)', () => {
    const s = getOpenStatus(ist(21, 21, 0));
    expect(s.isOpen).toBe(false);
    expect(s.label).toBe('Closed · opens 5:00 AM tomorrow');
    expect(s.minutesUntilChange).toBe(8 * 60);
  });
});

describe('getOpenStatus — Sunday (6 AM–10 AM only)', () => {
  it('is closed before 6 AM, opening today', () => {
    const s = getOpenStatus(ist(20, 5, 59));
    expect(s.isOpen).toBe(false);
    expect(s.label).toBe('Closed · opens 6:00 AM today');
  });

  it('is open during the Sunday morning window', () => {
    const s = getOpenStatus(ist(20, 8, 0));
    expect(s.isOpen).toBe(true);
    expect(s.label).toBe('Open now · closes 10:00 AM');
  });

  it('is closed from 10 AM Sunday (not 10 PM)', () => {
    const s = getOpenStatus(ist(20, 10, 0));
    expect(s.isOpen).toBe(false);
    expect(s.label).toBe('Closed · opens 5:00 AM tomorrow');
    expect(getOpenStatus(ist(20, 18, 0)).isOpen).toBe(false);
  });

  it('Saturday night points to Sunday 6 AM opening', () => {
    const s = getOpenStatus(ist(19, 21, 30));
    expect(s.isOpen).toBe(false);
    expect(s.label).toBe('Closed · opens 6:00 AM tomorrow');
  });
});

describe('shortLabel (header pill)', () => {
  it('is "Open Now" while open and "Closed" otherwise', () => {
    expect(getOpenStatus(ist(17, 10)).shortLabel).toBe('Open Now');
    expect(getOpenStatus(ist(17, 22)).shortLabel).toBe('Closed');
    expect(getOpenStatus(ist(20, 15)).shortLabel).toBe('Closed'); // Sunday afternoon
  });
});
