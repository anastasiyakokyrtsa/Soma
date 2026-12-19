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

export function addJournalEntry(text: string): JournalEntry {
  const entry: JournalEntry = { id: makeId(), text, createdAt: Date.now(), updatedAt: null };
  entries = [...entries, entry];
  notify();
  persist();
  return entry;
}

export function updateJournalEntry(id: string, text: string): void {
  entries = entries.map((entry) => (entry.id === id ? { ...entry, text, updatedAt: Date.now() } : entry));
  notify();
  persist();
}

// Part of her confirmed ТЗ scope (spec 002 §2.1: "история, редактирование,
// удаление" all confirmed, not just the first two) - not a feature this
// brief invents on its own.
export function deleteJournalEntry(id: string): void {
  entries = entries.filter((entry) => entry.id !== id);
  notify();
  persist();
}

export async function hydrateJournalEntries(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) entries = parsed;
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
  notify();
}
