// Picks Home's quote-of-the-day from a signal-linked bucket, instead of it
// always being the same single quote - her explicit ask (2026-12-22) after
// catching that the quote never varied, then her follow-up catch that 4
// buckets under-used the same signals "Фокус дня" already splits into 7
// (находка №18's registry, docs/content/правила-рекомендаций.md). This file
// now mirrors that same 7-way split (mood/cycle/sleep/physical/emotional/
// intellect/composite-fallback) + a default, one real quote per bucket,
// instead of collapsing several signals into one bucket as the first pass
// did.
//
// Every quote here is real and independently verified (not reconstructed
// from memory) before being used - the quote this replaced ("It does not
// matter how slowly you go...", credited to Confucius) turned out to be a
// well-documented modern misattribution with no traceable source in the
// Analects, which is exactly the failure mode this file is trying to avoid
// repeating. Being real isn't the only bar, though - her follow-up catch
// (2026-12-22) on the original Seneca Letter 62 pick ("I have leisure,
// Lucilius, I have leisure, and wherever I am, there I belong to myself")
// was that it's genuinely confusing read on its own, without the rest of
// the letter's context - replaced with Ovid's field/rest metaphor below,
// which stands on its own. A wider research pass for *more* quotes per
// bucket (her "больше выбор" ask) hit mostly dead ends this round - most
// "famous quotes" circulating online can't be pinned to an exact wording in
// a real primary source once actually checked; logged here so a future pass
// doesn't have to rediscover which ones already failed verification:
// Jim Rohn's "only place you have to live" (no primary source found beyond
// secondary attribution), Matthew Walker's "Why We Sleep" (no book-verified
// line), Kristin Neff's "Self-Compassion" (no book-verified line), Epictetus
// on focus/clarity (no verified Discourses passage on this theme found),
// Thich Nhat Hanh's/Arianna Huffington's "rest is not a luxury" (the real
// source turned out to be Tricia Hersey's "Rest Is Resistance", not either
// of them).
// Sources that DID verify cleanly, checked 2026-12-22:
// - Audre Lorde, "A Burst of Light" (Firebrand Books, 1988), epilogue -
//   wording of the English original varies slightly across reprints
//   ("is self-preservation" vs "is an act of self-preservation"); RU below
//   is this session's own translation of the core line, not a quotation of
//   an existing published Russian edition.
// - Ovid, "Ars Amatoria" II.351 ("Da requiem; requietus ager bene credita
//   reddit") - English wording ("Take rest; a field that has rested gives a
//   bountiful crop") per Hoyt's New Cyclopedia of Practical Quotations
//   (1922), a named historical reference work, not an anonymous aggregator.
// - Seneca, "Epistulae Morales ad Lucilium", Letter XIII ("On Groundless
//   Fears") - per Gummere's (public-domain) translation. Same RU-rendering
//   caveat as Lorde above.
// - Lao Tzu, "Tao Te Ching", chapter 33 - the "knowing others .../knowing
//   yourself..." couplet is genuine and this old, but modern published
//   translations (Mitchell's especially) are copyrighted and their exact
//   wording couldn't be verified/reproduced here - both RU and EN lines
//   below are this session's own neutral rendering of the real couplet's
//   meaning, not a quotation of any one named translator.
// - Marcus Aurelius, "Meditations" - Book 10.16 ("Be one") is this
//   session's own rendering, same reasoning as the Lao Tzu line (the
//   commonly-quoted phrasing traces to Staniforth's copyrighted
//   translation, not reproduced verbatim here). Book 4's "tranquility is
//   nothing else than the good ordering of the mind" is George Long's 1862
//   translation, confirmed public domain (hosted as such on Standard
//   Ebooks) - quoted close to verbatim since there's no copyright concern.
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

export type DailyQuoteBucket =
  | 'mood' // mirrors P1
  | 'cycle' // mirrors P2
  | 'sleep' // mirrors P3
  | 'physical' // mirrors P4
  | 'emotional' // mirrors P5 - shares `mood`'s quote, same reasoning P1/P5 share a practice
  | 'intellect' // mirrors P6
  | 'composite' // mirrors P7 (fallback)
  | 'default'; // mirrors P8

export function pickDailyQuoteBucket({ birthDate, today = new Date() }: { birthDate: BirthDate | null; today?: Date }): DailyQuoteBucket {
  const mood = getTodayMood();
  const cycle = getOnboardingCycle();
  const sleep = getOnboardingSleep();
  const biorhythm = birthDate ? getBiorhythmValues(birthDate, today) : null;

  const moodLow = mood !== null && mood <= MOOD_LOW_MAX_INDEX;
  if (moodLow) return 'mood';

  const cycleLow = !!cycle.range && !cycle.notApplicable && cycleScore(cycle.range, today) < CYCLE_LOW_MAX;
  if (cycleLow) return 'cycle';

  const sleepShort = !!sleep && sleepDurationMinutes(sleep) < SHORT_SLEEP_MAX_MIN;
  if (sleepShort) return 'sleep';

  const physicalLow = !!biorhythm && biorhythm.physical < BIORHYTHM_LOW_MAX;
  if (physicalLow) return 'physical';

  const emotionalLow = !moodLow && !!biorhythm && biorhythm.emotional < BIORHYTHM_LOW_MAX;
  if (emotionalLow) return 'emotional';

  const intellectLow = !!biorhythm && biorhythm.intellect < BIORHYTHM_LOW_MAX;
  if (intellectLow) return 'intellect';

  const energy = computeEnergy({ sleep, today });
  if (energy && energy.value < COMPOSITE_LOW_MAX) return 'composite';

  return 'default';
}
