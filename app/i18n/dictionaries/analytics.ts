export const analytics = {
  ru: {
    title: 'Аналитика',
    biorhythmsTitle: 'Биоритмы',
    // plan-full-completion-2026-12-18 section I - was a hardcoded '68%
    // сегодня' regardless of profile; now reads the real birth date
    // (AnalyticsScreen.tsx), `{value}` is that real computed number.
    biorhythmsValue: '{value}% сегодня',
    sleepTitle: 'Сон',
    sleepValue: '7ч 32 м',
    statesTitle: 'Состояния',
    statesValue: 'Ровный фон',
    // Replaced "Луна"/"Солнце" (2026-12-19, owner decision - see
    // AnalyticsScreen.tsx's STATS comment). `cycleTitle`'s own value text
    // is read live in AnalyticsScreen.tsx (phase name / "—" / "Сейчас не
    // отслеживается" depending on profile state) - no static value key.
    cycleTitle: 'Цикл',
    circadianTitle: 'Циркадный ритм',
    // Same "Спад внимания ~{time}" concept home.circadianDipLabel already
    // states on the full Home card, just a shorter one-line version for
    // this small grid tile.
    circadianValue: 'Спад ~{time}',
    patternsTitle: 'Паттерны',
    patternsValue: '2 совпадения',
  },
  en: {
    title: 'Analytics',
    biorhythmsTitle: 'Biorhythms',
    biorhythmsValue: '{value}% today',
    sleepTitle: 'Sleep',
    sleepValue: '7h 32m',
    statesTitle: 'State',
    statesValue: 'Steady',
    cycleTitle: 'Cycle',
    circadianTitle: 'Circadian rhythm',
    circadianValue: 'Dip ~{time}',
    patternsTitle: 'Patterns',
    patternsValue: '2 matches',
  },
};
