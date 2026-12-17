import { GYM, WEEK_HOURS, type DayHours } from '../config/gym';

export interface OpenStatus {
  readonly isOpen: boolean;
  /** Day index (0=Sun) in gym-local time. */
  readonly todayIndex: number;
  readonly today: DayHours;
  /** Human label, e.g. "Open now · closes 9:00 PM" / "Closed · opens 5:00 AM tomorrow". */
  readonly label: string;
  /** Compact label for the header pill, e.g. "Open Now" / "Closed". */
  readonly shortLabel: string;
  /** Minutes until the next open/close transition. */
  readonly minutesUntilChange: number;
}

/** Format minutes-from-midnight as "5:00 AM" / "9:00 PM". */
export function formatMinutes(totalMinutes: number): string {
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(wrapped / 60);
  const minute = wrapped % 60;
  const suffix = hour24 < 12 ? 'AM' : 'PM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

interface ZonedParts {
  dayIndex: number;
  minutes: number;
}

/**
 * Wall-clock parts of `instant` in the gym's timezone, independent of
 * the visitor's device timezone. Uses Intl (no date library needed).
 */
export function zonedParts(instant: Date, timeZone: string = GYM.timeZone): ZonedParts {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(instant);

  const get = (type: string): string => parts.find((p) => p.type === type)?.value ?? '';
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const dayIndex = weekdayMap[get('weekday')] ?? 0;
  // hourCycle h23 can yield "24" at midnight in some engines; normalise.
  const hour = Number(get('hour')) % 24;
  const minute = Number(get('minute'));
  return { dayIndex, minutes: hour * 60 + minute };
}

function hoursFor(dayIndex: number, week: readonly DayHours[]): DayHours {
  const found = week.find((d) => d.day === dayIndex);
  if (!found) throw new Error(`No hours configured for day index ${dayIndex}`);
  return found;
}

/**
 * Pure open/closed calculation. `now` is injectable for testing;
 * all comparisons happen in gym-local wall-clock minutes.
 *
 * Boundary semantics: opening minute is inclusive, closing minute is
 * exclusive (at exactly 9:00 PM the gym is closed).
 */
export function getOpenStatus(
  now: Date = new Date(),
  week: readonly DayHours[] = WEEK_HOURS,
  timeZone: string = GYM.timeZone,
): OpenStatus {
  const { dayIndex, minutes } = zonedParts(now, timeZone);
  const today = hoursFor(dayIndex, week);

  if (minutes >= today.openMinutes && minutes < today.closeMinutes) {
    return {
      isOpen: true,
      todayIndex: dayIndex,
      today,
      label: `Open now · closes ${formatMinutes(today.closeMinutes)}`,
      shortLabel: 'Open Now',
      minutesUntilChange: today.closeMinutes - minutes,
    };
  }

  if (minutes < today.openMinutes) {
    return {
      isOpen: false,
      todayIndex: dayIndex,
      today,
      label: `Closed · opens ${formatMinutes(today.openMinutes)} today`,
      shortLabel: 'Closed',
      minutesUntilChange: today.openMinutes - minutes,
    };
  }

  const tomorrow = hoursFor((dayIndex + 1) % 7, week);
  return {
    isOpen: false,
    todayIndex: dayIndex,
    today,
    label: `Closed · opens ${formatMinutes(tomorrow.openMinutes)} tomorrow`,
    shortLabel: 'Closed',
    minutesUntilChange: 1440 - minutes + tomorrow.openMinutes,
  };
}
