// "Indicator of the day" (specs/001 section 2.5, final decision 2026-12-18,
// title "Отражение сна" / "Reflection of your sleep") - the one number
// Care's ResourceRing shows. This file used to average biorhythm + sleep +
// cycle into one composite (brief 001 / decisions.md 2026-11-21/22 #2) -
// that direction went through two more open-options passes (see specs/001
// section 2.5's own history, kept there, not repeated here) before she
// decided, directly, not as a role's recommendation: the indicator is
// **sleep alone**. No biorhythm, no mood, and - after a real literature
// review (specs/001 section 2.5, "Вход 2 - ОТМЕНЕНО 2026-12-18") found no
// evidence-backed basis for a cycle-phase adjustment of any size or
// direction - no cycle either. Cycle phase is still shown next to the
// indicator on Care, but as a separate, non-numeric context element
// (CareScreen.tsx's own cyclePhaseContext line) that never feeds this
// calculation - see getCyclePhase below, which exists for exactly that
// context line, not for this function.
import type { CycleRange, SleepSchedule } from './onboardingProfile';

// Only one real source now - kept as a union (not just inlining the string)
// so a future source could be added here again without every caller's own
// shape changing.
export type EnergySource = 'sleep';
export type EnergyResult = { value: number; sources: EnergySource[] };

// Mirrors SleepWheelPicker.tsx's own LOOP_MIN/duration convention exactly
// (a single 12h loop is enough range for any realistic sleep duration) -
// not re-deriving a second formula for the same bedtime/waketime shape.
const LOOP_MIN = 720;

function sleepDurationMinutes(sleep: SleepSchedule): number {
  return ((sleep.waketimeMin - sleep.bedtimeMin + LOOP_MIN) % LOOP_MIN) || LOOP_MIN;
}

// Tier A heuristic (claims-reviewer protocol, decisions.md 2026-11-21/22
// #5 - sleep is evidence-backed, a plain heuristic is allowed): 8h scores
// 100, less scores down proportionally, more is never scored *down* - the
// product has no grounds to tell someone they slept "too much," and
// product.md's own CJM barriers warn against anything that reads as a
// judgment on a single number.
function sleepScore(sleep: SleepSchedule): number {
  const minutes = sleepDurationMinutes(sleep);
  return Math.min(100, (minutes / 480) * 100);
}

// specs/001 section 2.5 - sleep is the one hard, obligatory input. No sleep
// entered this session means the indicator has nothing to compute from at
// all, not a lower number - `null` here is what CareScreen reads as "ghost"
// (track-only ring, no arc, no claimed percentage).
export function computeEnergy({
  sleep,
  today: _today = new Date(),
}: {
  sleep: SleepSchedule | null;
  // Accepted for call-site symmetry with the old signature (and in case a
  // future sleep-duration source becomes date-dependent) - unused today,
  // since sleepScore above has nothing date-sensitive in it yet.
  today?: Date;
}): EnergyResult | null {
  if (!sleep) return null;
  return { value: Math.round(sleepScore(sleep)), sources: ['sleep'] };
}

export type CyclePhase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

function dayNumberUTC(d: { year: number; month: number; day: number }): number {
  return Math.floor(Date.UTC(d.year, d.month, d.day) / 86400000);
}

// specs/001 section 2.5's "Вариант C" - a separate, non-numeric context
// element next to the indicator, built on the same classical 28-day model
// the old cycle component used (low point = day 0/period start, high point
// around day 14), just no longer feeding any score. Phase boundaries are a
// plain, commonly-used quartering of that same 28-day model (5 days
// menstrual, roughly to ovulation around day 14, luteal for the remainder)
// - not a new or more precise model than the one already in this app, only
// a label on top of it.
export function getCyclePhase(cycle: CycleRange, today: Date): CyclePhase {
  const startDay = dayNumberUTC(cycle.start);
  const todayDay = dayNumberUTC({ year: today.getFullYear(), month: today.getMonth(), day: today.getDate() });
  const dayOfCycle = (((todayDay - startDay) % 28) + 28) % 28;
  if (dayOfCycle < 5) return 'menstrual';
  if (dayOfCycle < 13) return 'follicular';
  if (dayOfCycle < 16) return 'ovulation';
  return 'luteal';
}
