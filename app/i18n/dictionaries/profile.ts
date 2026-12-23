// New screen, persistence brief (ADR 002), 2026-12-18 - "Профиль" reached
// from Home's header avatar (ProfileIcon). Not part of onboarding's own
// dictionary file even though several labels mirror onboarding field names
// (nameFieldLabel etc.) - this is a different screen with its own tone
// (read + edit, not "answer a question to move forward"), kept in its own
// namespace per this file's existing per-screen convention.
export const profile = {
  ru: {
    title: 'Профиль',
    nameLabel: 'Имя',
    namePlaceholder: 'Твоё имя',
    emailLabel: 'Email',
    emailPlaceholder: 'Твоя почта',
    birthDateLabel: 'Дата рождения',
    birthDateEmpty: 'Не указана',
    sleepLabel: 'Расписание сна',
    sleepEmpty: 'Не указано',
    sleepDurationHours: '{h} ч сна',
    sleepDurationHoursMinutes: '{h} ч {m} мин сна',
    cycleLabel: 'Цикл',
    cycleNotApplicable: 'Сейчас не отслеживается',
    cycleEmpty: 'Не указан',
    cycleRange: '{start} — {end}',
    editAction: 'Изменить',
    // Только научная ветка реально построена (ChooseApproachScreen.tsx,
    // её решение 2026-11-23) - статичная подпись, не хранимое/переключаемое
    // поле. Она явно попросила оставить (2026-12-23), хоть переключать
    // сейчас не на что - см. docs/state/backlog.md про будущее переключение.
    approachLabel: 'Научный подход',
    aboutYouSection: 'О тебе',
    settingsSection: 'Настройки',
    languageLabel: 'Язык / Language',
    dangerZoneTitle: 'Сброс',
    // Раньше не упоминало Избранное, хотя сброс реально стирает и его
    // (resetOnboardingProfile + clearJournalEntries + clearFavorites, все
    // три) - найдено при редизайне 2026-12-23, не новая логика, просто
    // точный текст того, что уже и так происходит.
    dangerZoneDescription: 'Сотрёт имя, email, весь собранный профиль, все записи дневника и избранное, вернёт к самому началу онбординга. Язык интерфейса не затронется.',
    resetButton: 'Сбросить профиль и пройти онбординг заново',
    resetConfirmTitle: 'Это сотрёт профиль и весь прогресс — продолжить?',
    resetConfirmConfirm: 'Сбросить',
    resetConfirmCancel: 'Отмена',
  },
  en: {
    title: 'Profile',
    nameLabel: 'Name',
    namePlaceholder: 'Your name',
    emailLabel: 'Email',
    emailPlaceholder: 'Your email',
    birthDateLabel: 'Date of birth',
    birthDateEmpty: 'Not set',
    sleepLabel: 'Sleep schedule',
    sleepEmpty: 'Not set',
    sleepDurationHours: '{h}h of sleep',
    sleepDurationHoursMinutes: '{h}h {m}m of sleep',
    cycleLabel: 'Cycle',
    cycleNotApplicable: "Not tracked right now",
    cycleEmpty: 'Not set',
    cycleRange: '{start} – {end}',
    editAction: 'Edit',
    approachLabel: 'Scientific approach',
    aboutYouSection: 'About you',
    settingsSection: 'Settings',
    languageLabel: 'Язык / Language',
    dangerZoneTitle: 'Reset',
    dangerZoneDescription: 'Erases your name, email, the whole profile, every journal entry, and your favorites, and sends you back to the very start of onboarding. The interface language is not affected.',
    resetButton: 'Reset profile and go through onboarding again',
    resetConfirmTitle: 'This will erase your profile and all progress — continue?',
    resetConfirmConfirm: 'Reset',
    resetConfirmCancel: 'Cancel',
  },
};
