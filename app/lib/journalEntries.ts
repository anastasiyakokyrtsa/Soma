// Journal's own persistence (ADR 002 section 1, "Tier B′ — записи Дневника")
// - a deliberately separate key/module from onboardingProfile.ts's Tier A
// profile blob: free text + date/time, growing over time, not a
// perezapisyvaемый-целиком profile object, and ADR 002 is explicit that
// Journal's data must live in its own key space so a future product
// decision about Journal's role never has to untangle it from Tier B
// daily-observation data it was never part of.
//
// Same write-through pattern as onboardingProfile.ts (ADR 002 section 4):
// every mutator updates the in-memory array synchronously (so a screen that
// just called addJournalEntry/updateJournalEntry/deleteJournalEntry sees
// the new state immediately, zero-latency) AND fires an async write of the
// *whole* array to AsyncStorage under `soma.journalEntries.v1`. Getters
// read from memory synchronously; the one async read is the bootstrap
// (`hydrateJournalEntries`), called once from SplashScreen.tsx alongside
// `hydrateOnboardingProfile()`, before the navigator picks its first real
// route - not a new bootstrap mechanism, the same one.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { clearAllJournalPhotos, deleteJournalPhotoFile } from './journalPhotoStorage';

const STORAGE_KEY = 'soma.journalEntries.v1';

export type JournalEntry = {
  id: string;
  text: string;
  // Epoch ms. Set once at creation, never changed by an edit (spec 001 §9,
  // screen 5: "Дата создания не меняется при правке").
  createdAt: number;
  // Epoch ms of the most recent edit, or null if the entry has never been
  // edited since creation - screen 4 (view) shows an "изменено" mark only
  // when this is non-null, not a second date to track (spec 001 §9).
  updatedAt: number | null;
  // "Избранное" on a journal entry (owner-approved 2026-12-19) - a plain
  // boolean the person sets themselves, deliberately NOT the same concept as
  // lib/favorites.ts's FavoriteId list (that's for bookmarking practice
  // content - meditations/breathing/stories - on the shared Favorites
  // screen; a journal entry never appears there). Lives on the entry itself
  // because it's a fact about that one entry, same category as its text.
  favorite: boolean;
  // Optional single photo attachment (owner-approved 2026-12-19). Stores
  // only the URI, never the image bytes themselves - the actual file lives
  // in the app's own document directory on native (journalPhotoStorage.ts),
  // or is a self-contained `data:` URI on web, where there's no such
  // directory. Null, not undefined, when there's no photo - so a plain
  // `entry.photoUri ?? null` check never has to special-case "field missing
  // entirely" (e.g. entries created before this field existed).
  photoUri: string | null;
};

type Listener = () => void;
const listeners = new Set<Listener>();
function notify() {
  listeners.forEach((listener) => listener());
}

// Same reason as onboardingProfile.ts's subscribe - the list screen and the
// editor/view screens are different mounted screens that need to see each
// other's writes immediately, not after an unrelated re-render.
export function subscribeJournalEntries(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

let entries: JournalEntry[] = [];

function persist() {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries)).catch(() => {});
}

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// Reverse-chronological (newest first) - spec 001 §9 screen 2's explicit
// order. Sorted on read, not kept pre-sorted in memory, so insertion order
// in the underlying array never has to be maintained by every mutator.
export function getJournalEntries(): JournalEntry[] {
  return [...entries].sort((a, b) => b.createdAt - a.createdAt);
}

export function getJournalEntry(id: string): JournalEntry | undefined {
  return entries.find((entry) => entry.id === id);
}

// "Год назад в этот день" (owner-approved 2026-12-19, research doc
// journal-redesign-2026-12-19.md §2.2). Pure calendar-date arithmetic over
// `createdAt`, the same architectural boundary journalPrompts.ts already
// holds for prompts - never a selection by content/mood/anything but the
// date itself. Matches only a *different* year (today's own entries aren't
// "a year ago"); if more than one past year has an entry on this month+day,
// the most recent one wins - that's the one "a year ago" actually refers to
// once two+ years of entries exist.
export function getOnThisDayLastYearEntry(now: Date = new Date()): JournalEntry | null {
  const matches = entries.filter((entry) => {
    const d = new Date(entry.createdAt);
    return d.getMonth() === now.getMonth() && d.getDate() === now.getDate() && d.getFullYear() < now.getFullYear();
  });
  if (matches.length === 0) return null;
  return matches.sort((a, b) => b.createdAt - a.createdAt)[0];
}

export type JournalMonthKey = { year: number; month: number }; // month: 0-11

// "Подборка за месяц" (owner-approved 2026-12-19) - every year+month that
// has at least one entry, newest first (same order as getJournalEntries(),
// which this is derived from). Purely a list of calendar buckets to let a
// digest screen pick one - no content/analysis involved.
export function getJournalMonthKeys(): JournalMonthKey[] {
  const seen = new Set<string>();
  const keys: JournalMonthKey[] = [];
  for (const entry of getJournalEntries()) {
    const d = new Date(entry.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!seen.has(key)) {
      seen.add(key);
      keys.push({ year: d.getFullYear(), month: d.getMonth() });
    }
  }
  return keys;
}

export function getJournalEntriesForMonth(year: number, month: number): JournalEntry[] {
  return getJournalEntries().filter((entry) => {
    const d = new Date(entry.createdAt);
    return d.getFullYear() === year && d.getMonth() === month;
  });
}

export function addJournalEntry(text: string, photoUri: string | null = null): JournalEntry {
  const entry: JournalEntry = {
    id: makeId(),
    text,
    createdAt: Date.now(),
    updatedAt: null,
    favorite: false,
    photoUri,
  };
  entries = [...entries, entry];
  notify();
  persist();
  return entry;
}

// `photoUri` is the entry's final photo state at save time (null = no
// photo), not a delta - the editor always passes its own current local
// state, same as it always passes the current full `text`. Callers are
// responsible for deleting any now-superseded photo *file* themselves
// (JournalEntryEditorScreen.tsx does this around its own save/discard/
// replace points) - this function only ever writes the URI string, never
// touches the filesystem, same separation as the rest of this module.
export function updateJournalEntry(id: string, text: string, photoUri?: string | null): void {
  entries = entries.map((entry) =>
    entry.id === id
      ? { ...entry, text, updatedAt: Date.now(), ...(photoUri !== undefined ? { photoUri } : {}) }
      : entry
  );
  notify();
  persist();
}

// Toggled from the list row and the view screen (owner-approved "Избранное"
// feature, 2026-12-19) - a plain flip, not a dated/ordered event, so no
// `notify`-then-persist choreography beyond the usual write-through pair.
export function setJournalEntryFavorite(id: string, favorite: boolean): void {
  entries = entries.map((entry) => (entry.id === id ? { ...entry, favorite } : entry));
  notify();
  persist();
}

// Part of her confirmed ТЗ scope (spec 002 §2.1: "история, редактирование,
// удаление" all confirmed, not just the first two) - not a feature this
// brief invents on its own.
export function deleteJournalEntry(id: string): void {
  const entry = entries.find((e) => e.id === id);
  // Delete the entry's own copied photo file before dropping the record -
  // otherwise it's an orphaned file nothing ever points to again (owner-
  // approved photo-attachment brief, 2026-12-19: "when an entry with a
  // photo is deleted, also delete the copied image file").
  if (entry?.photoUri) deleteJournalPhotoFile(entry.photoUri);
  entries = entries.filter((entry) => entry.id !== id);
  notify();
  persist();
}

export async function hydrateJournalEntries(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    // Backfills entries saved before `favorite`/`photoUri` existed - without
    // this, an old stored entry would come back with `favorite: undefined`
    // (truthy-unsafe in a filter) and no `photoUri` key at all, rather than
    // the documented "always boolean / always string-or-null" shape every
    // other reader of JournalEntry can rely on.
    if (Array.isArray(parsed)) {
      entries = parsed.map((entry) => ({
        favorite: false,
        photoUri: null,
        ...entry,
      }));
    }
  } catch {
    // Corrupt/unreadable blob - same reasoning as onboardingProfile.ts:
    // treat like "no entries ever saved" rather than crashing before the
    // first screen renders.
  } finally {
    notify();
  }
}

// Called from ProfileScreen.tsx's "Сбросить профиль" action (ADR 002
// section 8's key list: profile/dailyObservations/journalEntries, minus
// language) - a demo reset that left someone else's journal entries behind
// while the rest of the profile came back empty would be the same
// inconsistent half-reset that section 5 of the ADR already argues against
// for Favorites, just on this key instead.
export async function clearJournalEntries(): Promise<void> {
  entries = [];
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // Same reasoning as persist() - a failed clear shouldn't block
    // navigating back to onboarding; in-memory state is already reset.
  }
  // Photos live outside this AsyncStorage blob (journalPhotoStorage.ts) -
  // clearing the JSON alone would leave every copied photo file orphaned on
  // disk after a reset. One directory wipe here covers every entry at once,
  // cheaper than looping deleteJournalPhotoFile per old entry.
  clearAllJournalPhotos();
  notify();
}
