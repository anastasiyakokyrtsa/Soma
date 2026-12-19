// Nature-sounds / calming-music placeholder tracks for Care's two
// previously-disabled tiles/chips ("Звуки природы" / "Успокаивающая
// музыка") - docs/state/research/analytics-care-content-gaps-2026-12-19.md
// section 2, plus her follow-up decisions in chat: no info screen, straight
// from list to player; a sleep timer ships in v1. Same "typed array of
// content items" convention as content/meditations.ts/content/stories.ts.
//
// No real audio file exists yet (she's sourcing/deciding that separately in
// a different conversation) - each track's `soundSource` follows
// BreathingSessionScreen.tsx's own `AMBIENT_SOUND` convention exactly:
// `require()` with a path that doesn't exist yet crashes Metro at bundle
// time, so it stays `null` until a real file lands. How to wire one in once
// it exists:
// 1. Drop the licensed/loop-ready file into app/assets/audio/<name>.mp3
// 2. Replace that track's `soundSource: null` with
//    `soundSource: require('../assets/audio/<name>.mp3')`
import type { Language } from '../i18n/LanguageContext';
import type { GradientIconName } from '../components/icons/GradientIcon';

export type AmbientCategory = 'nature' | 'music';

export type AmbientTrackId = 'seaWaves' | 'forest' | 'rain' | 'piano' | 'strings';

export type AmbientTrack = {
  id: AmbientTrackId;
  category: AmbientCategory;
  icon: GradientIconName;
  title: Record<Language, string>;
  // Structural placeholder only, not a real audio asset - see file header.
  soundSource: number | null;
};

// 3 nature tracks + 2 music tracks - more than the "1-2 placeholders"
// floor since the icons for a 3rd nature track (`windyWeather`, already
// sitting unused in CareScreen's own iconography for this exact category)
// were already on hand; `cello` is this kit's only music-specific glyph, so
// the 2 music tracks share it rather than borrowing an unrelated icon.
export const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    id: 'seaWaves',
    category: 'nature',
    icon: 'seaWaves',
    title: { ru: 'Шум моря', en: 'Ocean waves' },
    soundSource: null,
  },
  {
    id: 'forest',
    category: 'nature',
    icon: 'largeTree',
    title: { ru: 'Лес', en: 'Forest' },
    soundSource: null,
  },
  {
    id: 'rain',
    category: 'nature',
    icon: 'windyWeather',
    title: { ru: 'Дождь', en: 'Rain' },
    soundSource: null,
  },
  {
    id: 'piano',
    category: 'music',
    icon: 'cello',
    title: { ru: 'Фортепиано', en: 'Piano' },
    soundSource: null,
  },
  {
    id: 'strings',
    category: 'music',
    icon: 'cello',
    title: { ru: 'Струнные', en: 'Strings' },
    soundSource: null,
  },
];

export function getAmbientTracksByCategory(category: AmbientCategory): AmbientTrack[] {
  return AMBIENT_TRACKS.filter((t) => t.category === category);
}

export function getAmbientTrack(id: string): AmbientTrack | undefined {
  return AMBIENT_TRACKS.find((t) => t.id === id);
}
