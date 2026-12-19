// Real content array for the app's breathing practices - was a single
// literal id (`BreathingId = 'boxBreath'`, see this file's own prior
// history) because the app only ever had one practice, box breathing. Now
// 3 practices, same MEDITATIONS-array shape content/meditations.ts already
// established (per-practice title/duration/description/whyItHelps as
// per-language Records, long-form text living here rather than in an i18n
// dictionary - i18n/dictionaries/breathing.ts keeps only the chrome shared
// by every practice: start button, "N sec" format, safety-note copy,
// complete screen).
//
// Box breathing is the one domain this file also has to drive the orb's own
// animation from (BreathingOrb.tsx) - unlike meditation/story, which are
// plain timers/readers with no per-second visual choreography. Each
// practice owns its own phase sequence (`phases`) instead of the orb
// hardcoding a single 4-phase inhale/hold/exhale/hold shape: a phase is a
// title/subtitle (its own text, not shared dictionary keys, since the same
// phase *name* can still need different subtitle wording per practice - e.g.
// box breathing's "Вдыхай через нос" vs coherent breathing's "Вдыхай
// медленно и ровно") plus a `levels` array of one LevelKey per second of
// that phase - `getBreathingSteps` below flattens a practice's phases into
// the flat per-second step list BreathingOrb actually animates against, with
// the on-screen "seconds remaining" counting down within each phase exactly
// like box breathing's original hardcoded 4,3,2,1.
import type { Language } from '../i18n/LanguageContext';
import type { GradientIconName } from '../components/icons/GradientIcon';
import type { LevelKey } from '../components/breathingLevels';

export type BreathingId = 'boxBreath' | 'physiologicalSigh' | 'coherentBreathing';

export type BreathingPhaseBlock = {
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  // One LevelKey per second of this phase - levels.length IS the phase's
  // duration in seconds (no separate "duration" field to keep in sync).
  levels: LevelKey[];
};

export type BreathingPractice = {
  id: BreathingId;
  icon: GradientIconName;
  // How many times the full phase sequence repeats in one session - replaces
  // BreathingSessionScreen's old module-level `TOTAL_CYCLES = 6` constant,
  // now per-practice since the 2 new practices have shorter cycles (8s/10s
  // vs box breathing's 16s) and need more reps to fill their own ~2-3 minute
  // target length.
  totalCycles: number;
  // Only box breathing has a breath-holding phase - specific to that
  // technique, per practice-content-verification-2026-12-19.md. Renders
  // `breathing.safetyNote` on the info screen when true, nothing when false.
  hasSafetyNote: boolean;
  title: Record<Language, string>;
  duration: Record<Language, string>;
  description: Record<Language, string>;
  // Box breathing has never shown a "why it helps" box (its info screen
  // never had one) - optional so the 2 new practices can have real,
  // source-backed grounding without retrofitting one onto box breathing's
  // unchanged screen.
  whyItHelps?: Record<Language, string>;
  phases: BreathingPhaseBlock[];
};

export type BreathingOrbStep = {
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  sec: number;
  level: LevelKey;
};

// Flattens a practice's phase blocks into the flat per-second list
// BreathingOrb animates against - one step per second, `sec` counting down
// from the phase's own length to 1 within each phase (box breathing's
// original 4,3,2,1 per phase falls out of this automatically for a
// 4-level-long phase, no behavior change).
export function getBreathingSteps(practice: BreathingPractice): BreathingOrbStep[] {
  const steps: BreathingOrbStep[] = [];
  for (const phase of practice.phases) {
    const total = phase.levels.length;
    phase.levels.forEach((level, i) => {
      steps.push({ title: phase.title, subtitle: phase.subtitle, sec: total - i, level });
    });
  }
  return steps;
}

const phaseInhale: Record<Language, string> = { ru: 'Вдох', en: 'Inhale' };
const phaseHold: Record<Language, string> = { ru: 'Задержка', en: 'Hold' };
const phaseExhale: Record<Language, string> = { ru: 'Выдох', en: 'Exhale' };

export const BREATHING_PRACTICES: BreathingPractice[] = [
  {
    id: 'boxBreath',
    icon: 'breathingCircle',
    // 4 phases x 4s = 16s/cycle x 6 = 96s, rounded to "2 минуты" on the info
    // screen - unchanged from before this file became an array (see
    // BreathingInfoScreen.tsx's own comment on the rounding choice).
    totalCycles: 6,
    hasSafetyNote: true,
    title: { ru: 'Дыхание для возвращения в тело', en: 'Come back to your body' },
    duration: { ru: '2 минуты', en: '2 minutes' },
    description: {
      ru: 'Эта практика помогает замедлиться и выровнять дыхание. Подходит, если внутри есть напряжение или усталость.',
      en: 'This practice helps you slow down and steady your breath. Good for moments when you feel tense or worn out.',
    },
    phases: [
      {
        title: phaseInhale,
        subtitle: { ru: 'Вдыхай через нос', en: 'Breathe in through your nose' },
        levels: ['A', 'B', 'C', 'D'],
      },
      // Full-lungs hold - peaks at E/D since the lungs are actually full
      // (unlike the empty-lungs hold below, held flat near resting level A).
      {
        title: phaseHold,
        subtitle: { ru: 'Задержи дыхание', en: 'Hold your breath' },
        levels: ['E', 'D', 'E', 'D2'],
      },
      {
        title: phaseExhale,
        subtitle: { ru: 'Выдыхай через рот', en: 'Breathe out through your mouth' },
        levels: ['D', 'C', 'B', 'A2'],
      },
      // Empty-lungs hold - small-amplitude pulse between A/A2, no real
      // inhale-style rise within the hold itself.
      {
        title: phaseHold,
        subtitle: { ru: 'Задержи дыхание', en: 'Hold your breath' },
        levels: ['A', 'A2', 'A', 'A2'],
      },
    ],
  },
  {
    id: 'physiologicalSigh',
    icon: 'pulse',
    // 2s + 6s = 8s/cycle x 15 = 120s = exactly the "2 минуты" label.
    totalCycles: 15,
    hasSafetyNote: false,
    title: { ru: 'Физиологический вздох', en: 'Physiological Sigh' },
    duration: { ru: '2 минуты', en: '2 minutes' },
    description: {
      ru: 'Два коротких вдоха через нос подряд, затем долгий выдох ртом. Один из самых быстрых способов снизить напряжение — легче становится уже после одного цикла.',
      en: 'Two short inhales through your nose, back to back, then one long exhale through your mouth. One of the fastest ways to ease tension. You can feel it after just one cycle.',
    },
    whyItHelps: {
      ru: 'Исследование Стэнфорда (Cell Reports Medicine, 2023) показало: ежедневная практика физиологического вздоха за месяц улучшает настроение и снижает частоту дыхания сильнее, чем box breathing или медитация — и не требует задержки дыхания.',
      en: "A Stanford study (Cell Reports Medicine, 2023) found that one month of daily physiological-sigh practice improved mood and lowered breathing rate more than box breathing or meditation, and it doesn't involve holding your breath.",
    },
    phases: [
      {
        title: { ru: 'Два вдоха', en: 'Two Inhales' },
        subtitle: { ru: 'Вдохни дважды подряд через нос', en: 'Breathe in twice through your nose' },
        // Quick rise to near-full over the 2 short inhales.
        levels: ['C', 'E'],
      },
      {
        title: phaseExhale,
        subtitle: { ru: 'Медленно выдохни через рот', en: 'Slowly breathe out through your mouth' },
        // Long, slow fall back to resting over 6s.
        levels: ['E', 'D', 'C', 'B', 'A2', 'A'],
      },
    ],
  },
  {
    id: 'coherentBreathing',
    icon: 'windyWeather',
    // 5s + 5s = 10s/cycle x 18 = 180s = exactly the "3 минуты" label.
    totalCycles: 18,
    hasSafetyNote: false,
    title: { ru: 'Ровное дыхание', en: 'Steady Breathing' },
    duration: { ru: '3 минуты', en: '3 minutes' },
    description: {
      ru: 'Вдох и выдох одинаковой длины — медленно и ровно, без задержек. Просто устойчивый, спокойный ритм.',
      en: 'Inhale and exhale for the same length of time, slow and steady, with no holding. Just a calm, even rhythm.',
    },
    whyItHelps: {
      ru: 'Такой медленный, ровный ритм — около 5-6 вдохов в минуту — называют резонансным или когерентным дыханием. Исследования связывают его с ростом вариабельности сердечного ритма (HRV), одним из признаков того, что тело переходит в более спокойное состояние.',
      en: 'This slow, steady pace (around 5-6 breaths a minute) is known as resonance or coherent breathing. Research links it to higher heart rate variability (HRV), one sign that the body is settling into a calmer state.',
    },
    phases: [
      {
        title: phaseInhale,
        subtitle: { ru: 'Вдыхай медленно и ровно', en: 'Breathe in slowly and evenly' },
        levels: ['B', 'C', 'D', 'D2', 'E'],
      },
      {
        title: phaseExhale,
        subtitle: { ru: 'Выдыхай так же медленно', en: 'Breathe out just as slowly' },
        levels: ['D', 'C', 'B', 'A2', 'A'],
      },
    ],
  },
];
