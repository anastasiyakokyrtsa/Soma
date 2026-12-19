// ArticlesListScreen.tsx - plan-full-completion-2026-12-18 section B/H.
// Deliberately its own tiny namespace rather than folded into `care` - this
// screen's own header strings (back link / title) aren't Care-screen
// copy, even though its list rows reuse `care`'s own article titles/
// subtitles verbatim (same articles, no reason to duplicate that text a
// third time).
export const articlesList = {
  ru: {
    backLink: '← Назад',
    title: 'Все статьи',
  },
  en: {
    backLink: '← Back',
    title: 'All articles',
  },
};
