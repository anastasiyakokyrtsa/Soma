import type { Language } from '../i18n/LanguageContext';

// Journal entry editor's placeholder rotation (spec 002 §2.2, approved by
// the owner 2026-12-18 - exact RU copy below is hers, used as-is, not
// rewritten). English added here only because this app is already fully
// bilingual elsewhere (i18n project convention) - same neutral, non-
// clinical tone, no new question invented beyond what she approved.
export const JOURNAL_PROMPTS: Record<Language, string[]> = {
  ru: [
    'Что сегодня было самым важным — неважно, насколько большим?',
    'Какой момент дня запомнился сильнее всего?',
    'Что сегодня удивило?',
    'О чём сегодня думалось дольше обычного?',
    'Что сегодня получилось легко, само собой?',
    'Какой разговор или момент дня вспоминается чаще других?',
    'Если не знаешь, с чего начать, — просто опиши, что сейчас в голове.',
  ],
  en: [
    'What mattered most today, no matter how small?',
    'Which moment of the day stayed with you the most?',
    'What surprised you today?',
    'What did you find yourself thinking about longer than usual?',
    'What came easily today, almost on its own?',
    'What conversation or moment from today keeps coming back to you?',
    "If you don't know where to start, just describe what's on your mind right now.",
  ],
};

export const JOURNAL_NEUTRAL_PLACEHOLDERS: Record<Language, string[]> = {
  ru: ['Пиши, что захочется.', 'Здесь — просто чистый лист.', 'Можно начать с чего угодно.'],
  en: ['Write whatever you feel like.', "It's just a blank page here.", 'You can start with anything at all.'],
};

export type JournalPlaceholder = { kind: 'prompt' | 'neutral'; index: number };

// HARD ARCHITECTURAL RULE (spec 002 §2.2, ux-architect research 2026-12-18,
// her own decision "Подсказки не должны зависеть от персональных данных"):
// this pool is selected by rotation ONLY - never by anything read from the
// profile, mood, sleep, cycle, or tags. Contextual picking would read as
// surveillance even without literally reading entry text, which would
// directly contradict spec 002 §2.4's no-analysis boundary and the "too
// clinical" barrier shared by all 4 personas. This is a permanent product
// boundary, not a shortcut meant to be revisited later for
// "personalization" - do not wire this to onboardingProfile.ts or any
// other signal source.
const PROMPT_PROBABILITY = 0.75; // "примерно 3 открытия из 4" — spec 002 §2.2

// Module-level, not persisted (ADR 002 section 2 - plain session/UI state,
// same category as scroll position) - only needs to survive within one app
// run so the editor doesn't immediately repeat the same prompt; spec 002
// §2.2 only asks for "not identical to last time," not a server-grade
// non-repeat window surviving a restart.
let lastPromptIndex: number | null = null;

export function pickJournalPlaceholder(): JournalPlaceholder {
  const poolLength = JOURNAL_PROMPTS.ru.length;
  const showPrompt = Math.random() < PROMPT_PROBABILITY;
  if (showPrompt && poolLength > 0) {
    let index = Math.floor(Math.random() * poolLength);
    if (lastPromptIndex !== null && poolLength > 1) {
      while (index === lastPromptIndex) {
        index = Math.floor(Math.random() * poolLength);
      }
    }
    lastPromptIndex = index;
    return { kind: 'prompt', index };
  }
  const neutralLength = JOURNAL_NEUTRAL_PLACEHOLDERS.ru.length;
  return { kind: 'neutral', index: Math.floor(Math.random() * neutralLength) };
}

export function getJournalPlaceholderText(placeholder: JournalPlaceholder, language: Language): string {
  const pool = placeholder.kind === 'prompt' ? JOURNAL_PROMPTS[language] : JOURNAL_NEUTRAL_PLACEHOLDERS[language];
  return pool[placeholder.index] ?? pool[0];
}

// Home's "Откликается?" link under the daily quote (owner-approved
// 2026-12-22) lands here with the quote pre-filled as plain text in the
// editor's one TextInput - not a new structured field (JournalEntry stays
// `{ text: string, ... }`, no "sourceQuote" concept), per the same "single
// free-text input, nothing else to fill in" rule JournalEntryEditorScreen.tsx
// already documents. Consulted with Codex (gpt-5.4) on the exact formatting
// convention before building this: plain text, locale-correct quotation
// marks (« » for Russian, not the „ “ Codex's own first pass suggested -
// that pairing is German convention, wrong for this app's RU copy), an
// em-dash attribution line, one blank line, then wherever she types next -
// saved as an ordinary part of entry.text, indistinguishable from anything
// she'd typed or pasted herself. Deliberately NOT re-parsed/re-styled on the
// view screen afterward (same consult) - a fixed-pattern parser would break
// the moment she edits or deletes part of the quote block, for a payoff
// that's already there anyway (the quote reads fine as plain text).
export function formatJournalQuoteSeed(quoteText: string, quoteAuthor: string, language: Language): string {
  const [open, close] = language === 'ru' ? ['«', '»'] : ['“', '”'];
  return `${open}${quoteText}${close}\n— ${quoteAuthor}\n\n`;
}
