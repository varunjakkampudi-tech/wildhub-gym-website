import { GYM, WEEK_HOURS } from '../src/config/gym';

describe('gym config integrity', () => {
  it('phone formats are consistent', () => {
    expect(GYM.whatsappNumber).toBe('919848884752');
    expect(GYM.phoneE164).toBe(`+${GYM.whatsappNumber}`);
    expect(GYM.phoneDisplay).toBe('+91 98488 84752');
  });

  it('hours cover all seven days exactly once, open before close', () => {
    expect(WEEK_HOURS).toHaveLength(7);
    expect(new Set(WEEK_HOURS.map((d) => d.day)).size).toBe(7);
    for (const d of WEEK_HOURS) expect(d.openMinutes).toBeLessThan(d.closeMinutes);
  });

  it('matches verified hours: Mon–Sat 5–21, Sun 6–10', () => {
    for (const d of WEEK_HOURS) {
      if (d.day === 0) {
        expect([d.openMinutes, d.closeMinutes]).toEqual([6 * 60, 10 * 60]);
      } else {
        expect([d.openMinutes, d.closeMinutes]).toEqual([5 * 60, 21 * 60]);
      }
    }
  });

  it('rating and geo match the verified listing', () => {
    expect(GYM.rating).toEqual({ value: 5.0, reviewCount: 43 });
    expect(GYM.geo.latitude).toBeCloseTo(16.542769, 6);
    expect(GYM.geo.longitude).toBeCloseTo(81.494507, 6);
  });
});
