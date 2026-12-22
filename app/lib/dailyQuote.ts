// Picks Home's quote-of-the-day from a small set of state-linked buckets,
// instead of it always being the same single quote - her explicit ask
// (2026-12-22) after catching that the quote never varied. Reuses the exact
// same signals/thresholds focusRecommendations.ts already reads for
// "Фокус дня" (same находка №18 lineage) - this is the same kind of
// personalization already approved there, not a new category of decision.
//
// Every quote here is real and independently verified (not reconstructed
// from memory) before being used - the quote this replaced ("It does not
// matter how slowly you go...", credited to Confucius) turned out to be a
// well-documented modern misattribution with no traceable source in the
// Analects, which is exactly the failure mode this file is trying to avoid
// repeating. Sources, checked 2026-12-22:
// - Audre Lorde, "A Burst of Light" (Firebrand Books, 1988), epilogue -
//   wording of the English original varies slightly across reprints
//   ("is self-preservation" vs "is an act of self-preservation"); RU below
//   is this session's own translation of the core line, not a quotation of
//   an existing published Russian edition.
// - Seneca, "Epistulae Morales ad Lucilium", Letter XIII ("On Groundless
//   Fears") - English wording per Gummere's translation. Same caveat on the
//   RU line.
// - Lao Tzu, "Tao Te Ching", chapter 33 - the "knowing others .../knowing
//   yourself..." couplet is genuine and this old, but published English
//   translations (Mitchell's especially) are copyrighted and their exact
//   wording couldn't be verified/reproduced here - both RU and EN lines
//   below are this session's own neutral rendering of the real couplet's
//   meaning, not a quotation of any one named translator.
// - Marcus Aurelius, "Meditations", Book 10.16 - the "Be one" phrasing
//   matches the (public-domain) Staniforth translation's wording.
import { getBiorhythmValues, type BirthDate } from './biorhythm';
import { computeEnergy } from './energy';
import { getOnboardingCycle, getOnboardingSleep, getTodayMood } from './onboardingProfile';
import {
  BIORHYTHM_LOW_MAX,
  COMPOSITE_LOW_MAX,
  CYCLE_LOW_MAX,
  MOOD_LOW_MAX_INDEX,
  SHORT_SLEEP_MAX_MIN,
  cycleScore,
  sleepDurationMinutes,
} from './focusRecommendations';

export type DailyQuoteBucket = 'lowMood' | 'lowEnergy' | 'lowClarity' | 'default';

export function pickDailyQuoteBucket({ birthDate, today = new Date() }: { birthDate: BirthDate | null; today?: Date }): DailyQuoteBucket {
  const mood = getTodayMood();
  const cycle = getOnboardingCycle();
  const sleep = getOnboardingSleep();
  const biorhythm = birthDate ? getBiorhythmValues(birthDate, today) : null;

  const moodLow = mood !== null && mood <= MOOD_LOW_MAX_INDEX;
  const cycleLow = !!cycle.range && !cycle.notApplicable && cycleScore(cycle.range, today) < CYCLE_LOW_MAX;
  const emotionalLow = !!biorhythm && biorhythm.emotional < BIORHYTHM_LOW_MAX;
  if (moodLow || cycleLow || emotionalLow) return 'lowMood';

  const sleepShort = !!sleep && sleepDurationMinutes(sleep) < SHORT_SLEEP_MAX_MIN;
  const physicalLow = !!biorhythm && biorhythm.physical < BIORHYTHM_LOW_MAX;
  if (sleepShort || physicalLow) return 'lowEnergy';

  const intellectLow = !!biorhythm && biorhythm.intellect < BIORHYTHM_LOW_MAX;
  if (intellectLow) return 'lowClarity';

  const energy = computeEnergy({ sleep, today });
  if (energy && energy.value < COMPOSITE_LOW_MAX) return 'lowEnergy';

  return 'default';
}
