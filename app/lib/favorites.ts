// Favorites (избранное) for Care practices - ADR 002 section 8 + specs/001
// section 9's "Favorites" sub-section. Deliberately its OWN module, not a
// field bolted onto onboardingProfile.ts - the ADR is explicit that a saved
// list of practice ids is not profile data (not Tier A, not Tier B): "новый
// маленький модуль (например, app/lib/favorites.ts), не довесок к
// onboardingProfile.ts - избранное не профильные данные и не должно делить
// файл с ними."
//
// Same write-through pattern as journalEntries.ts/onboardingProfile.ts (ADR
// 002 section 4): a synchronous in-memory array every getter reads from
// (isFavorite/getFavorites, zero-latency), mutators that update that array
// AND fire an async write of the *whole* array to AsyncStorage under its own
// key, and a bootstrap hydrate step called once from SplashScreen.tsx
// alongside hydrateOnboardingProfile()/hydrateJournalEntries() - not a
// fourth, differently-shaped persistence mechanism.
//
// Own subscribeFavorites/notify pub/sub (ADR 002 section 8: "переиспользуя
// тот же внутренний механизм, а не новую стейт-библиотеку") - needed for the
// same reason as the other two modules: the practice screen with the
// bookmark toggle and the future "Избранное" list screen are different
// mounted screens that both need to see the same toggle immediately.
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'soma.favorites.v1';

// ADR 002 section 8 - composite id, not a bare content id. MeditationId/
// StoryId/breathing's own BreathingId are only guaranteed unique within
// their own content file, not across all of them - nothing stops a future
// practice type from picking an id string that happens to collide with an
// existing one. The `type:id` prefix removes that risk structurally instead
// of relying on everyone remembering not to reuse a string.
// 'ambient' added for the nature-sounds/calming-music tracks
// (content/ambientSounds.ts) - each is a discrete, favoritable content
// item (same shape as a meditation/story id), not a single continuous
// per-category player, so it fits this same composite-id scheme cleanly.
export type FavoritePracticeType = 'meditation' | 'breathing' | 'story' | 'ambient';
export type FavoriteId = `${FavoritePracticeType}:${string}`;

export function makeFavoriteId(type: FavoritePracticeType, id: string): FavoriteId {
  return `${type}:${id}`;
}

type Listener = () => void;
const listeners = new Set<Listener>();
function notify() {
  listeners.forEach((listener) => listener());
}

// Same reason as journalEntries.ts's subscribe - the practice card/info
// screen (where the bookmark toggle lives) and the future "Избранное" list
// screen are different mounted screens that need to see each other's writes
// immediately, not after an unrelated re-render.
export function subscribeFavorites(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// New favorites go to the FRONT of the array, not the back - ADR 002
// section 8 explicitly rules out storing a separate "added at" timestamp
// ("никаких таймстампов... порядок элементов самого массива (порядок
// добавления) - бесплатный дефолт без нового поля") and specs/001 section 9
// says the "Избранное" list shows "новые сверху" (newest first). Keeping
// insertion order itself as the only ordering signal, with new items
// unshifted to the front, makes "newest first" the array's natural order -
// no separate sort/timestamp needed to satisfy that spec line.
let favorites: FavoriteId[] = [];

function persist() {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(favorites)).catch(() => {});
}

export function getFavorites(): FavoriteId[] {
  return favorites;
}

export function isFavorite(id: FavoriteId): boolean {
  return favorites.includes(id);
}

export function addFavorite(id: FavoriteId): void {
  if (favorites.includes(id)) return;
  favorites = [id, ...favorites];
  notify();
  persist();
}

export function removeFavorite(id: FavoriteId): void {
  if (!favorites.includes(id)) return;
  favorites = favorites.filter((f) => f !== id);
  notify();
  persist();
}

export function toggleFavorite(id: FavoriteId): void {
  if (favorites.includes(id)) removeFavorite(id);
  else addFavorite(id);
}

// Bootstrap read (ADR 002 section 3/8) - called once from SplashScreen.tsx
// alongside hydrateOnboardingProfile()/hydrateJournalEntries(), before the
// navigator decides its first real route.
export async function hydrateFavorites(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) favorites = parsed;
  } catch {
    // Corrupt/unreadable blob - same reasoning as the other two modules:
    // treat like "nothing ever saved" rather than crashing before the first
    // screen renders.
  } finally {
    notify();
  }
}

// Called from ProfileScreen.tsx's "Сбросить профиль" action (ADR 002
// section 8's explicit key-list update: profile/dailyObservations/
// journalEntries "и favorites" - minus language). A demo reset that left
// someone else's saved practices behind while the rest of the profile came
// back empty would be exactly the inconsistent half-reset section 5
// argues against, just on this key instead.
export async function clearFavorites(): Promise<void> {
  favorites = [];
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // Same reasoning as persist() - a failed clear shouldn't block
    // navigating back to onboarding; in-memory state is already reset.
  }
  notify();
}
