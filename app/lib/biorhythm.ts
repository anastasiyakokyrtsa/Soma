export type BirthDate = { day: number; month: number; year: number };

// Neutral last-resort fallback for screens that need *some* birth date and
// have neither a route param nor a stored profile (normally only reachable
// via a direct DevMenu jump, not the real flow). 2026-12-21: two screens had
// each hardcoded their own personal/arbitrary placeholder independently
// (one her own real birth year, the other a slightly different month of
// the same year) - a shared, computed-from-today value here means neither
// looks like anyone's real birthday and neither silently drifts out of sync
// with the other or with "a plausible age" as real time passes.
const DEFAULT_BIRTH_YEAR_OFFSET = 28;
// day 15 / month 5 (June), not day 1 / January - her catch, 2026-12-21: at
// Jan 1, the day and month wheel columns sit at the very first row of their
// own list, so there's nothing above them to show (empty space) while the
// year column, mid-range, shows neighbors above and below - correct per
// each list's own boundaries, but a jarring asymmetry for a one-time
// "neutral" default to land on specifically. Mid-month/mid-year keeps it
// just as neutral while landing all 3 columns on an ordinary middle row.
export const DEFAULT_BIRTH_DATE: BirthDate = {
  day: 15,
  month: 5,
  year: new Date().getFullYear() - DEFAULT_BIRTH_YEAR_OFFSET,
};
export type BiorhythmValues = { physical: number; emotional: number; intellect: number };

// Classical biorhythm formula (physical 23-day / emotional 28-day /
// intellectual 33-day cycles from date of birth) - genuinely computed from
// the date entered, not the hand-authored 9-day demo curve BiorhythmChart.tsx
// uses on Home. First real use: the onboarding insight screen right after
// date-of-birth entry (2026-09-15) - showing something "as if" computed
// would contradict the whole point of that screen and everything already
// decided about honest claims (audit findings #3/#9).
//
// `month` is 0-indexed, same as JS Date - not a second convention to track
// (ProfileDateOfBirthScreen.tsx converts to/from a real Date for the native
// date picker, this shape is just the plain-data form carried between
// screens).
//
// Scale: 0-100, 50 = the cycle's zero-crossing, not a negative/positive
// split - matches BiorhythmChart's own established "no negatives" convention
// (see that file's yToPct comment, 2026-08-19: "уберу минусы").
//
// Fractional-day variant (2026-11-22, real-data reactivity brief 001) -
// `daysSinceBirth` doesn't have to be an integer here, unlike
// `getBiorhythmValues` below. Needed by BiorhythmChart.tsx to sample a
// genuinely continuous curve (the underlying model IS a sum of sines, so a
// real curve between two calendar days doesn't need bezier-fitting or any
// other approximation - just evaluating this same formula at in-between
// offsets).
export function getBiorhythmValuesAtDayOffset(birth: BirthDate, daysSinceBirth: number): BiorhythmValues {
  const cyclePct = (periodDays: number) => {
    const phase = (2 * Math.PI * daysSinceBirth) / periodDays;
    return ((Math.sin(phase) + 1) / 2) * 100;
  };

  return {
    physical: cyclePct(23),
    emotional: cyclePct(28),
    intellect: cyclePct(33),
  };
}

export function daysSinceBirthOn(birth: BirthDate, on: Date): number {
  const birthUTC = Date.UTC(birth.year, birth.month, birth.day);
  const onUTC = Date.UTC(on.getFullYear(), on.getMonth(), on.getDate());
  return Math.floor((onUTC - birthUTC) / 86400000);
}

export function getBiorhythmValues(birth: BirthDate, on: Date = new Date()): BiorhythmValues {
  return getBiorhythmValuesAtDayOffset(birth, daysSinceBirthOn(birth, on));
}

// Plain calendar-day arithmetic, local time (not UTC like the two functions
// above - those need UTC specifically to avoid DST ever shifting which
// day a timestamp falls on; this one is just "n days from this date" for
// building a real axis of real calendar days around today).
export function addDays(date: Date, n: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

// One formatter, not a copy in every screen that shows a birth date -
// ProfileDateOfBirthScreen.tsx (its Android field) and BiorhythmsScreen.tsx
// (finding #17's self-check line, 2026-09-18) both use this.
export function formatBirthDate(v: BirthDate): string {
  return `${v.day} ${MONTHS_GENITIVE[v.month]} ${v.year}`;
}

export type CycleId = 'physical' | 'emotional' | 'intellect';

// Which of the 3 cycles reads most extreme today (furthest from the 50
// crossing point, either direction) - the one worth mentioning in a single
// one-line insight, rather than all three at once (habit-designer's call,
// 2026-09-15: a full 3-line chart is noise for someone who doesn't yet know
// what biorhythms are).
export function getStandoutCycle(values: BiorhythmValues): { cycle: CycleId; direction: 'high' | 'low' } {
  const entries: [CycleId, number][] = [
    ['physical', values.physical],
    ['emotional', values.emotional],
    ['intellect', values.intellect],
  ];
  const [cycle, value] = entries.reduce((most, entry) => (Math.abs(entry[1] - 50) > Math.abs(most[1] - 50) ? entry : most));
  return { cycle, direction: value >= 50 ? 'high' : 'low' };
}
