// Chrome strings shared by every breathing practice (buttons, the list
// screen's own header, the shared "N sec" format, the one safety caveat
// that applies only to box breathing's hold phases). Per-practice content
// itself (title/duration/description/phase text/why-it-helps) now lives in
// content/breathing.ts as per-language Records, same split
// i18n/dictionaries/practices.ts already uses for meditations/stories - was
// a single flat practice's own title/duration/description living here as
// `defaultTitle`/`defaultDuration`/`defaultDescription` route-param
// fallbacks before this file became a real array; removed along with the
// shared phaseInhale/phaseHold/phaseExhale keys BreathingOrb used to read
// (now per-practice text in content/breathing.ts, see that file's own
// comment on why the same phase name can still need different subtitle
// wording per practice).
export const breathing = {
  ru: {
    listTitle: 'Дыхательные практики',
    listSubtitle: 'Выбери практику, которая откликается сейчас',

    // Added 2026-12-19 per practice-content-verification-2026-12-19.md: the
    // technique description was accurate but the app had no caveat at all
    // for a breath-holding practice, which some sources flag for certain
    // conditions. One calm line, not a clinical contraindication list. Only
    // box breathing has a hold phase - BreathingPractice.hasSafetyNote gates
    // this, the 2 newer practices don't render it at all.
    safetyNote: 'Если есть проблемы с сердцем или дыханием, ты беременна или раньше кружилась голова от глубокого дыхания, лучше сначала посоветоваться с врачом.',
    startButton: 'Я готов',

    secondsSuffix: '{n} сек',

    completeTitle: 'Поздравляем!\nТы выполнил практику',
    completeButton: 'К другим дыхательным практикам',
  },
  en: {
    listTitle: 'Breathing Practices',
    listSubtitle: 'Choose whatever practice fits how you feel right now',

    safetyNote: "If you have a heart or breathing condition, you're pregnant, or deep breathing has made you dizzy before, it's worth checking with a doctor first.",
    startButton: "I'm ready",

    secondsSuffix: '{n}s',

    completeTitle: 'Congratulations!\nYou completed the practice',
    completeButton: 'More breathing practices',
  },
};
