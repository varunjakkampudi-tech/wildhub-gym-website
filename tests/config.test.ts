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

import {
  AMENITIES,
  INSTAGRAM_URL,
  MONTHLY_MEMBERSHIP,
  TRAINER_GUIDANCE,
  OWNER_PHOTOS,
  PRICING_PLANS,
  TRAINER_PROFILES,
  TRANSFORMATIONS,
  TRIAL_OFFER,
  ownerContentVisibility,
} from '../src/config/gym';

describe('owner-content slots (authenticity guard, v6 owner decisions)', () => {
  it('publishes only the owner-provided monthly price, negotiable', () => {
    expect(MONTHLY_MEMBERSHIP).toEqual({
      amount: 2000,
      currency: 'INR',
      priceLabel: '₹2,000/month',
      negotiable: true,
    });
    expect(PRICING_PLANS).toHaveLength(1);
    expect(PRICING_PLANS[0]).toMatchObject({
      name: 'Monthly membership',
      priceLabel: '₹2,000/month',
      duration: '1 month',
      featured: true,
    });
    // No other rupee amount may appear anywhere in pricing config.
    const amounts = JSON.stringify(PRICING_PLANS).match(/₹[\d,]+/g) ?? [];
    expect(new Set(amounts)).toEqual(new Set(['₹2,000']));
  });

  it('carries the owner-approved amenities and trainer guidance', () => {
    expect(AMENITIES).toEqual([
      'AC training floor',
      'Free weights & dumbbells',
      'Cable machines',
      'Benches',
      'Beginner-friendly guidance',
      'Certified trainer guidance',
      'Flexible early timings',
      'Near SRKR Engineering College',
      'WhatsApp support',
    ]);
    expect(TRAINER_GUIDANCE.join(' ')).toMatch(/Certified trainer/);
    expect(TRAINER_GUIDANCE.join(' ')).toMatch(/Form correction/);
    expect(TRAINER_GUIDANCE.join(' ')).toMatch(/Workout planning/);
    expect(TRAINER_GUIDANCE.join(' ')).toMatch(/Beginner onboarding/);
  });

  it('trial visit is ask-only, never a free promise', () => {
    expect(TRIAL_OFFER.enabled).toBe(true);
    expect(TRIAL_OFFER.label).toBe('Ask about a trial visit');
    expect(`${TRIAL_OFFER.label} ${TRIAL_OFFER.terms}`).not.toMatch(/free/i);
  });

  it('unprovided slots stay empty; pricing and trial now render', () => {
    expect(OWNER_PHOTOS).toEqual([]);
    expect(TRAINER_PROFILES).toEqual([]);
    expect(TRANSFORMATIONS).toEqual([]);
    expect(INSTAGRAM_URL).toBe('');
    expect(ownerContentVisibility()).toEqual({
      photos: false,
      pricing: true,
      trainers: false,
      transformations: false,
      instagram: false,
      trial: true,
    });
  });
});
