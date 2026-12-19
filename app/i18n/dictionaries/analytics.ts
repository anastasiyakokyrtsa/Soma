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
    moonTitle: 'Луна',
    moonValue: 'Убывающая',
    sunTitle: 'Солнце',
    sunValue: 'Низкая активность',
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
    moonTitle: 'Moon',
    moonValue: 'Waning',
    sunTitle: 'Sun',
    sunValue: 'Low activity',
    patternsTitle: 'Patterns',
    patternsValue: '2 matches',
  },
};
