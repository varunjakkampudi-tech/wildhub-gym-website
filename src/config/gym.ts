/**
 * Single source of truth for every business fact used by the site's
 * logic layer (open-now status, WhatsApp deep links, form handling).
 *
 * IMPORTANT — fact discipline:
 * Listing facts are verified from the gym's public Google listing.
 * Owner-provided on 2026-12-17: monthly membership is ₹2,000/month
 * and negotiable; standard amenities and certified-trainer guidance
 * are approved; a trial visit may be asked about (no free-trial
 * promise). Quarterly/annual/student/personal-training prices,
 * trainer names and class schedules remain unpublished, so the site
 * routes those to WhatsApp instead of inventing answers.
 * See docs/CONTENT_GUIDE.md before editing.
 *
 * Static copy in index.html mirrors these values for SEO / no-JS
 * rendering; scripts/validate.mjs fails the build if they drift apart.
 */

/** Minutes from midnight, local gym time (Asia/Kolkata). */
export interface DayHours {
  /** 0 = Sunday … 6 = Saturday, matching Date#getDay(). */
  readonly day: number;
  readonly label: string;
  readonly openMinutes: number;
  readonly closeMinutes: number;
}

const at = (hour: number, minute = 0): number => hour * 60 + minute;

export const GYM = {
  name: 'WILDHUB Gym',
  category: 'Fitness center',
  tagline: 'Train wild. Stay consistent.',
  phoneDisplay: '+91 98488 84752',
  phoneLocalDisplay: '098488 84752',
  phoneE164: '+919848884752',
  /** Digits only, as required by wa.me deep links. */
  whatsappNumber: '919848884752',
  address: {
    line1: '3rd Floor, Chanti Raju Plaza',
    line2: 'Near SRKR Engineering College, Chinnamiram',
    locality: 'Chinamiram Rural',
    region: 'Andhra Pradesh',
    postalCode: '534204',
    country: 'IN',
    plusCode: 'GFVV+4R Chinamiram Rural, Andhra Pradesh',
  },
  geo: { latitude: 16.542769, longitude: 81.494507 },
  mapsUrl: 'https://maps.app.goo.gl/PtAR417tgR9iRo4Q8?g_st=ic',
  rating: { value: 5.0, reviewCount: 43 },
  timeZone: 'Asia/Kolkata',
  siteUrl: 'https://varunjakkampudi-tech.github.io/wildhub-gym-website/',
} as const;

/**
 * Verified opening hours.
 * Mon–Sat 5:00 AM–9:00 PM; Sunday 6:00 AM–10:00 AM.
 * (Sunday close is 10 AM per structured listing data — not 10 PM.)
 */
export const WEEK_HOURS: readonly DayHours[] = [
  { day: 0, label: 'Sunday', openMinutes: at(6), closeMinutes: at(10) },
  { day: 1, label: 'Monday', openMinutes: at(5), closeMinutes: at(21) },
  { day: 2, label: 'Tuesday', openMinutes: at(5), closeMinutes: at(21) },
  { day: 3, label: 'Wednesday', openMinutes: at(5), closeMinutes: at(21) },
  { day: 4, label: 'Thursday', openMinutes: at(5), closeMinutes: at(21) },
  { day: 5, label: 'Friday', openMinutes: at(5), closeMinutes: at(21) },
  { day: 6, label: 'Saturday', openMinutes: at(5), closeMinutes: at(21) },
] as const;

export const DEFAULT_WHATSAPP_MESSAGE =
  "Hi WILDHUB Gym! I'd like to know more about membership (₹2,000/month, negotiable), timings and joining details. Please share the details.";

/** Owner-provided monthly price (2026-12-17). The only published amount. */
export const MONTHLY_MEMBERSHIP = {
  amount: 2000,
  currency: 'INR',
  priceLabel: '₹2,000/month',
  negotiable: true,
} as const;

/** Owner-approved standard amenities (2026-12-17). */
export const AMENITIES: readonly string[] = [
  'AC training floor',
  'Free weights & dumbbells',
  'Cable machines',
  'Benches',
  'Beginner-friendly guidance',
  'Certified trainer guidance',
  'Flexible early timings',
  'Near SRKR Engineering College',
  'WhatsApp support',
];

/** Owner-approved trainer guidance; no names or years of experience. */
export const TRAINER_GUIDANCE: readonly string[] = [
  'Certified trainer guidance',
  'Form correction on every station',
  'Workout planning for your goal',
  'Beginner onboarding from day one',
];

/**
 * ------------------------------------------------------------------
 * Owner-content slots (v2, updated v6 2026-12-17).
 *
 * Owner-provided: monthly pricing, amenities, certified-trainer
 * guidance and trial-visit enquiries. Still not provided: real
 * photos, trainer profiles, transformations or an Instagram handle
 * — those slots stay empty rather than invented, and no social
 * account is to be created. Static HTML copy must be updated in
 * the same change; scripts/validate.mjs guards drift.
 * ------------------------------------------------------------------
 */

export interface OwnerPhoto {
  readonly src: string;
  readonly alt: string;
  readonly caption?: string;
}

/** Real gym photography. Empty = illustrative stock stays labelled. */
export const OWNER_PHOTOS: readonly OwnerPhoto[] = [];

export interface PricingPlan {
  readonly name: string;
  /** Owner-confirmed text only, e.g. MONTHLY_MEMBERSHIP.priceLabel. */
  readonly priceLabel: string;
  readonly duration: string;
  readonly benefits: readonly string[];
  readonly featured?: boolean;
}

/**
 * Published pricing: monthly only (owner-provided, negotiable).
 * Quarterly/annual/student/personal-training totals are NOT
 * published — those chips say "negotiable — ask on WhatsApp".
 */
export const PRICING_PLANS: readonly PricingPlan[] = [
  {
    name: 'Monthly membership',
    priceLabel: MONTHLY_MEMBERSHIP.priceLabel,
    duration: '1 month',
    benefits: ['Negotiable — ask on WhatsApp', ...AMENITIES],
    featured: true,
  },
];

export interface TrainerProfile {
  readonly name: string;
  readonly role: string;
  readonly qualifications: readonly string[];
  readonly photoSrc?: string;
  readonly bio?: string;
}

/** Real trainer profiles. Empty = review-evidenced guidance section. */
export const TRAINER_PROFILES: readonly TrainerProfile[] = [];

export interface Transformation {
  readonly memberLabel: string;
  readonly resultSummary: string;
  readonly beforeSrc?: string;
  readonly afterSrc?: string;
  /** Must be true: written member consent on file with the gym. */
  readonly consentConfirmed: boolean;
}

/** Member transformations. Empty = section hidden entirely. */
export const TRANSFORMATIONS: readonly Transformation[] = [];

/** Instagram profile URL. Empty string = no social links rendered. */
export const INSTAGRAM_URL = '';

export interface TrialOffer {
  readonly enabled: boolean;
  readonly label: string;
  readonly terms: string;
}

/**
 * Trial-visit enquiry (owner-approved 2026-12-17): visitors may ask
 * about a trial visit; availability and terms are confirmed by the
 * gym on WhatsApp. This is not a free-trial promise.
 */
export const TRIAL_OFFER: TrialOffer = {
  enabled: true,
  label: 'Ask about a trial visit',
  terms: 'Availability and terms are confirmed by the gym on WhatsApp.',
};

/** Which owner-content sections may render. Pure + unit-tested. */
export function ownerContentVisibility(): {
  photos: boolean;
  pricing: boolean;
  trainers: boolean;
  transformations: boolean;
  instagram: boolean;
  trial: boolean;
} {
  return {
    photos: OWNER_PHOTOS.length > 0,
    pricing: PRICING_PLANS.length > 0,
    trainers: TRAINER_PROFILES.length > 0,
    transformations: TRANSFORMATIONS.some((t) => t.consentConfirmed),
    instagram: INSTAGRAM_URL.trim().length > 0,
    trial: TRIAL_OFFER.enabled,
  };
}
