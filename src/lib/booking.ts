import { WEEK_HOURS } from '../config/gym';
import { formatMinutes } from './openNow';

/**
 * Book-a-visit validation. Pure logic: the UI collects a name, a
 * preferred date, a time slot and a goal, then hands a composed
 * WhatsApp message to the gym for confirmation. Nothing is booked
 * or promised by the website itself.
 */

export interface VisitInput {
  readonly name: string;
  /** ISO date, yyyy-mm-dd. */
  readonly date: string;
  /** Minutes from midnight (gym-local). */
  readonly slotMinutes: number;
  readonly goal: string;
}

export type VisitErrors = Partial<Record<'name' | 'date' | 'slot' | 'goal', string>>;

/** Hourly visit start slots offered in the UI (5 AM – 8 PM). */
export const VISIT_SLOTS: readonly number[] = Array.from({ length: 16 }, (_, i) => (5 + i) * 60);

export function slotLabel(minutes: number): string {
  return formatMinutes(minutes);
}

/** Day index (0=Sun) for an ISO date, timezone-independent. */
export function dayIndexForIsoDate(iso: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const [, y, m, d] = match;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  // Reject overflow dates such as 2026-02-31.
  if (
    date.getUTCFullYear() !== Number(y) ||
    date.getUTCMonth() !== Number(m) - 1 ||
    date.getUTCDate() !== Number(d)
  ) {
    return null;
  }
  return date.getUTCDay();
}

/**
 * Slots actually offerable on a date: within that day's opening hours
 * (start ≥ opening, ≥30 min before close — so Sunday is morning-only)
 * and, for today, not already elapsed in gym-local time.
 * `nowMinutes` is gym-local minutes-from-midnight, injected for testing;
 * pass null/undefined to skip the elapsed check (future dates).
 */
export function slotsForDate(
  isoDate: string,
  todayIso: string,
  nowMinutes?: number | null,
): readonly number[] {
  const dayIndex = dayIndexForIsoDate(isoDate);
  if (dayIndex === null || isoDate < todayIso) return [];
  const hours = WEEK_HOURS.find((d) => d.day === dayIndex);
  if (!hours) return [];
  return VISIT_SLOTS.filter(
    (slot) =>
      slot >= hours.openMinutes &&
      slot <= hours.closeMinutes - 30 &&
      (isoDate !== todayIso ||
        nowMinutes === null ||
        nowMinutes === undefined ||
        slot > nowMinutes),
  );
}

/**
 * Validate a visit request against verified opening hours.
 * `todayIso` is the gym-local (IST) date, injected for testing.
 * `nowMinutes` (gym-local) rejects today's already-elapsed slots.
 * A visit must start at/after opening and at least 30 minutes
 * before closing, so Sunday visits are morning-only (6–9:30 AM).
 */
export function validateVisit(
  input: VisitInput,
  todayIso: string,
  nowMinutes?: number | null,
): VisitErrors {
  const errors: VisitErrors = {};

  const name = input.name.trim();
  if (name.length < 2) errors.name = 'Please enter your name.';
  else if (!/^[\p{L}][\p{L}\p{M}\s.'-]*$/u.test(name))
    errors.name = 'Please use letters only for your name.';

  const dayIndex = dayIndexForIsoDate(input.date);
  if (dayIndex === null) {
    errors.date = 'Please choose a valid date.';
  } else if (input.date < todayIso) {
    errors.date = 'Please choose today or a future date.';
  }

  if (!VISIT_SLOTS.includes(input.slotMinutes)) {
    errors.slot = 'Please choose a visit time.';
  } else if (dayIndex !== null && !errors.date) {
    const hours = WEEK_HOURS.find((d) => d.day === dayIndex);
    if (hours) {
      const latestStart = hours.closeMinutes - 30;
      if (
        input.date === todayIso &&
        nowMinutes !== null &&
        nowMinutes !== undefined &&
        input.slotMinutes <= nowMinutes
      ) {
        errors.slot = 'That time has already passed today. Please pick a later slot.';
      } else if (input.slotMinutes < hours.openMinutes || input.slotMinutes > latestStart) {
        errors.slot =
          dayIndex === 0
            ? 'Sunday visits are morning-only (6:00–10:00 AM). Please pick a morning slot.'
            : `Please pick a time between ${formatMinutes(hours.openMinutes)} and ${formatMinutes(latestStart)}.`;
      }
    }
  }

  if (input.goal.trim().length === 0) errors.goal = 'Please choose your goal.';

  return errors;
}

/** Gym-local (IST) minutes-from-midnight for an instant. */
export function nowMinutesInGymTimeZone(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string): number => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return (get('hour') % 24) * 60 + get('minute');
}

/** Gym-local (IST) ISO date for an instant. */
export function todayIsoInGymTimeZone(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** "Sunday, 20 December 2026" for an ISO date (no timezone shift). */
export function formatVisitDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const [, y, m, d] = match;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
