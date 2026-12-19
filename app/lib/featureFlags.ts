// First real feature-flag in this codebase - no existing flag/remote-config
// infra to extend (grepped before adding this; the closest precedent is a
// handful of one-off local override constants like
// ProfileDateOfBirthScreen.tsx's FORCE_IOS_WHEEL_PREVIEW or
// BiorhythmInsightScreen.tsx's USE_HOME_DEMO_INSIGHT). Kept intentionally
// tiny - a plain exported boolean, no remote config/AB-testing service - so
// a new scenario can ship behind something flip-able (CLAUDE-team.md's
// standing rule) without pulling in a whole flag-service dependency for a
// still-mid-build single-dev app. Flip to `false` to instantly restore the
// FAB's previous no-op behavior if brief 002's quick-log needs to be pulled
// without a code revert.
export const FEATURE_FAB_QUICK_LOG = true;

// Brief 003 / decisions.md 2026-11-21/22 #6 - the two brand-new, unvoiced
// practice flows this cycle adds behind Care's "Медитации"/"Сказки" chips
// (MeditationList -> Info -> Session -> Complete, StoriesList -> StoryReader).
// One flag for both since they shipped together in the same cycle and share
// the same risk profile (a new, not-yet-production-reviewed content surface)
// - split into two flags later only if one needs pulling without the other.
// `true` = shipped; flip to `false` to instantly fall back to the chips'
// previous dead-tap state (CareScreen checks this before wiring their
// onPress) without a code revert.
export const FEATURE_CARE_PRACTICES = true;

// ADR 001 "3. Чай ×4 категории" / decisions.md 2026-11-21/22 #6 - turns
// TeaCategoriesScreen's 4 "Скоро" cards (soft energy, focus, warmth,
// intuitive choice) into real destinations and parametrizes
// TeaCeremonyScreen by category instead of its old single hardcoded
// "Успокоение на вечер" SLIDES array (content/teaCategories.ts). `false`
// restores the exact previous behavior (only "Успокоение на вечер"
// available, the other 4 cards shown with the "Скоро" badge and disabled) -
// kept separate from FEATURE_CARE_PRACTICES since illustrations for
// categories 2-4 are still a placeholder (owner's real art lands next
// cycle), a materially different risk/completeness profile than the
// meditation/story flows.
export const FEATURE_TEA_FULL_CATEGORIES = true;

// ADR 002 section 8 / specs/001 section 9 ("Favorites") - the bookmark
// toggle on meditation/story list+info screens + the "Избранное" chip and
// list screen in Care, now that the write-through persistence layer the
// ADR required as a precondition exists (lib/favorites.ts). `true` =
// shipped; flip to `false` to instantly fall back to the previous state
// (meditation/story cards with no bookmark at all, no "Избранное" chip/
// screen) without a code revert. Doesn't gate BreathingSessionScreen's own
// bookmark control, which already existed before this feature (its
// comment there used to call it "a persistent saved/liked flag" even
// though nothing actually persisted it yet - ADR 002 section 8's own
// grep-verified finding) - this flag only controls the brand-new surfaces
// this cycle adds, not that pre-existing control's real wiring.
export const FEATURE_FAVORITES = true;

// Care's 2 remaining disabled tiles/chips (2026-12-19 brief) - "Звуки
// природы"/"Успокаивающая музыка" now have a real list+player screen pair
// (AmbientListScreen.tsx/AmbientPlayerScreen.tsx, content/ambientSounds.ts),
// but every track's actual audio source is still a structural `null`
// placeholder (she's sourcing/deciding real files in a separate
// conversation - see that content file's own header comment). `true` =
// shipped; flip to `false` to instantly fall back to both tiles/chips'
// previous honest "Скоро" dead-tap-free state (CareScreen checks this
// before wiring their onPress/available) without a code revert, e.g. if the
// screen itself needs pulling independently of the audio-sourcing timeline.
export const FEATURE_AMBIENT_SOUNDS = true;

// content/breathing.ts going from a single hardcoded practice to a real
// 3-practice array (owner-approved, 2026-12-19) - gates Care's "Дыхание"
// Mini Ritual Tile and chip routing to the new BreathingListScreen picker.
// `true` = shipped; flip to `false` to instantly fall back to the previous
// single-practice behavior (both entry points go straight to BreathingInfo
// for box breathing, no list screen in between) without a code revert. Does
// NOT gate the underlying data-driven BreathingOrb/BreathingInfoScreen/
// BreathingSessionScreen rework itself - those changes are a pure
// refactor (box breathing's own behavior is byte-for-byte unchanged) and
// stay in place either way; this flag only decides whether the other 2
// practices are reachable from Care yet.
export const FEATURE_BREATHING_PRACTICES = true;

// Journal redesign research doc (journal-redesign-2026-12-19.md) - the 4
// owner-approved additive features (favorite toggle + filter, "Год назад в
// этот день", "Подборка за месяц", photo attachment), all of which lean on
// new `JournalEntry` fields (`favorite`/`photoUri`) and, for the photo
// feature specifically, a brand-new native dependency (expo-image-picker)
// that hasn't been through a real device build yet. One flag for all 4
// since they shipped together in the same cycle and share the same risk
// profile (first real exercise of file-backed - not just AsyncStorage -
// Journal data), same reasoning as FEATURE_CARE_PRACTICES bundling its own
// same-cycle flows. `true` = shipped; flip to `false` to instantly fall
// back to Journal's previous exact behavior (no star/filter, no On-This-Day
// card, no digest link, no photo button) without a code revert.
export const FEATURE_JOURNAL_ENHANCEMENTS = true;
