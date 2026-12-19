import type { Language } from '../i18n/LanguageContext';

// Shared by JournalScreen.tsx (list's date-group headers) and
// JournalEntryViewScreen.tsx (the entry's own "Создано"/"Изменено" line) -
// one formatter, not two independent copies of the same month-name table.
//
// Russian month names here are a separate small table, not a reuse of
// lib/biorhythm.ts's MONTHS_GENITIVE/formatBirthDate - that pair is
// RU-only by design (memory note: date-picker month/weekday names are the
// one deliberate gap left by the 2026-11-21 i18n pass), and Journal's
// dates need to render correctly in English too.
const MONTH_NAMES_GENITIVE: Record<Language, string[]> = {
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

function isSameCalendarDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

// "Сегодня" / "Вчера" / "18 декабря" / "18 декабря 2025" - spec 001 §9
// screen 2's "группировка по дню/месяцу подписями". Today/yesterday cover
// the two labels the owner's wireframe calls for explicitly; anything
// older falls back to a real calendar date (with year only when it's not
// the current year) rather than inventing more relative labels ("3 дня
// назад" etc.) that spec 001 never asked for.
export function formatJournalGroupLabel(timestamp: number, language: Language, todayLabel: string, yesterdayLabel: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  if (isSameCalendarDay(date, now)) return todayLabel;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameCalendarDay(date, yesterday)) return yesterdayLabel;
  const day = date.getDate();
  const month = MONTH_NAMES_GENITIVE[language][date.getMonth()];
  const sameYear = date.getFullYear() === now.getFullYear();
  return sameYear ? `${day} ${month}` : `${day} ${month} ${date.getFullYear()}`;
}

// HH:MM, 24h - disambiguates multiple entries under the same day-group
// header, not a duplicate of the header's own date (spec 001 §9's "превью
// = первая строка + дата" is satisfied by the pair of group header + this
// time, not by repeating the full date on every single row).
export function formatJournalTime(timestamp: number): string {
  const date = new Date(timestamp);
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

// Full date for the view screen's "Создано"/"Изменено" line (not grouped,
// no "Сегодня"/"Вчера" shorthand there - that relative framing belongs to
// the list's scanning context, not to a single already-open entry).
export function formatJournalFullDate(timestamp: number, language: Language): string {
  const date = new Date(timestamp);
  const day = date.getDate();
  const month = MONTH_NAMES_GENITIVE[language][date.getMonth()];
  return `${day} ${month} ${date.getFullYear()}, ${formatJournalTime(timestamp)}`;
}
