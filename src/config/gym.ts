/**
 * Single source of truth for every business fact used by the site's
 * logic layer (open-now status, WhatsApp deep links, form handling).
 *
 * IMPORTANT — fact discipline:
 * Only facts verified from the gym's public Google listing live here.
 * Prices, trainer names, class schedules and membership terms were NOT
 * published on the listing, so they are deliberately absent: the site
 * routes those questions to WhatsApp instead of inventing answers.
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
  "Hi WILDHUB Gym! I'd like to know more about membership, timings and fees. Please share the details.";

/**
 * ------------------------------------------------------------------
 * Owner-content slots (v2): configurable, currently EMPTY.
 *
 * The gym has not yet provided real photos, prices, trainer
 * profiles, transformations, an Instagram handle or a trial offer.
 * Rather than inventing them, the site ships with these typed slots
 * empty: the UI hides/disables the related sections and routes
 * enquiries to WhatsApp. When the owner supplies real content, fill
 * these in (see docs/CONTENT_GUIDE.md for example shapes) and the
 * sections render without restructuring. Static HTML copy must be
 * updated in the same change; scripts/validate.mjs guards drift.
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
  /** e.g. "₹1,000/month" — owner-confirmed text only. */
  readonly priceLabel: string;
  readonly duration: string;
  readonly benefits: readonly string[];
  readonly featured?: boolean;
}

/** Published pricing. Empty = "fees on WhatsApp" enquiry cards. */
export const PRICING_PLANS: readonly PricingPlan[] = [];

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

/** Trial offer. Disabled = book-a-visit wording only, no trial claim. */
export const TRIAL_OFFER: TrialOffer = { enabled: false, label: '', terms: '' };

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
