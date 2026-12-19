// Stable id for the app's one breathing practice - ADR 002 section 8's
// explicit technical gap: "Дыхание - единственный домен без какого-либо id
// вообще, хотя кнопка сохранения на его экране уже отрисована." Breathing
// has no content array/picker the way content/meditations.ts (MeditationId)
// or content/stories.ts (StoryId) do - BreathingInfoScreen/
// BreathingSessionScreen navigate only with a `{ title }` param, because the
// app only has one breathing practice today. A single literal id (same
// pattern, just one member) is enough to give Favorites a real id to
// reference (`breathing:boxBreath`) without inventing a lookup array for a
// domain that doesn't have more than one entry yet.
//
// "boxBreath" names the actual technique the screen teaches (4 equal
// phases - вдох/задержка/выдох/задержка, see i18n/dictionaries/breathing.ts)
// commonly called "box breathing" - not an arbitrary label.
export type BreathingId = 'boxBreath';

export const BREATHING_PRACTICE_ID: BreathingId = 'boxBreath';
