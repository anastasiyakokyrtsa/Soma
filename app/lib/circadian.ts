// Shared circadian-rhythm computation, extracted 2026-12-19 out of
// `components/CircadianCard.tsx` so Analytics' compact stat tile can read
// the exact same real number Home's full card already shows, instead of a
// second parallel implementation of the same concept (owner's own framing
// in chat: "вместо них Цикл... циркадные ритмы?" - reuse, not reinvent).
// See CircadianCard.tsx for the full honesty/limitations writeup this
// logic carries (reconstructed wake hour, generic documented curve shape,
// "approximate" never "measured") - kept there once, not repeated here.
import type { SleepSchedule } from './onboardingProfile';

// Mirrors SleepWheelPicker.tsx's own 12h-loop convention - not re-deriving
// a second formula for the same bedtime/waketime shape.
const LOOP_MIN = 720;

export function wakeHourFromSchedule(sleep: SleepSchedule): number {
  return (((sleep.waketimeMin % LOOP_MIN) + LOOP_MIN) % LOOP_MIN) / 60;
}

export function formatClockHour(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const h = Math.floor(normalized);
  const m = Math.round((normalized - h) * 60);
  const carry = m === 60 ? 1 : 0;
  const hh = String((h + carry) % 24).padStart(2, '0');
  const mm = String(carry ? 0 : m).padStart(2, '0');
  return `${hh}:${mm}`;
}

// A generic, documented circadian shape, not a per-person lab measurement -
// see CircadianCard.tsx's own comment for the full reasoning. Expressed
// purely in hours-since-waking, so the same shape plots for every person;
// only the clock-time label attached to it is person-specific.
export const PEAK_OFFSET_HOURS = 4; // peak alertness ~4h after waking
export const DIP_OFFSET_HOURS = 8; // post-lunch dip ~8h after waking
export const WINDOW_HOURS = 16; // a typical waking day's worth of curve to plot

export function alertnessAt(hoursAfterWake: number): number {
  const base = 50 + 32 * Math.cos((2 * Math.PI * (hoursAfterWake - PEAK_OFFSET_HOURS)) / 24);
  const dip = 24 * Math.exp(-((hoursAfterWake - DIP_OFFSET_HOURS) ** 2) / (2 * 1.6 ** 2));
  return Math.max(6, Math.min(94, base - dip));
}

// The one real value Analytics' compact tile needs - same dip-offset/
// wake-hour reconstruction CircadianCard's own dip label already uses,
// just exposed for a consumer that doesn't need the full curve.
export function getDipClockLabel(sleep: SleepSchedule): string {
  return formatClockHour(wakeHourFromSchedule(sleep) + DIP_OFFSET_HOURS);
}

// 2026-12-21, ui-designer consult (home-card visual-polish pass): mirrors
// getDipClockLabel - the peak marker added to the chart needs the same
// clock-time computation, not a second parallel one.
export function getPeakClockLabel(sleep: SleepSchedule): string {
  return formatClockHour(wakeHourFromSchedule(sleep) + PEAK_OFFSET_HOURS);
}
