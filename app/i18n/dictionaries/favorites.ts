// "Избранное" - Care's Favorites chip + list screen (ADR 002 section 8 /
// specs/001 section 9). Own dictionary file, same one-file-per-feature-area
// convention as journal.ts/practices.ts - the Care chip label itself stays
// here too (not in dictionaries/care.ts) so every Favorites string lives in
// one place.
export const favorites = {
  ru: {
    chipLabel: 'Избранное',
    listTitle: 'Избранное',
    listSubtitle: 'Сохранённые практики',
    emptyTitle: 'Пока ничего не сохранено',
    emptySubtitle: 'Нажми на закладку на любой практике, чтобы добавить её сюда.',
  },
  en: {
    chipLabel: 'Favorites',
    listTitle: 'Favorites',
    listSubtitle: 'Practices you saved',
    emptyTitle: "Nothing saved yet",
    emptySubtitle: 'Tap the bookmark on any practice to add it here.',
  },
};
