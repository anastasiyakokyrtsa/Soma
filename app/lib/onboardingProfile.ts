// The onboarding answers that later steps AND Home/Care now depend on.
// Write-through module state (ADR 002, 2026-12-18 implementation): every
// setter still updates the in-memory variable synchronously (so a screen
// reading it right after calling a setter always sees the new value,
// zero-latency, same as before) AND fires an async write of the *whole*
// profile object to AsyncStorage under `soma.profile.v1` - one JSON blob,
// always rewritten in full, never a per-field key (ADR 002 section 4). The
// pub/sub layer below (subscribeOnboardingProfile/notify) is untouched - it
// already correctly solves brief 002's FAB-over-mounted-Home/Care problem,
// ADR 002 explicitly keeps it rather than swapping in a state library.
//
// Bootstrap: call `hydrateOnboardingProfile()` once, before the navigator
// decides its first real route (see RootNavigator.tsx/SplashScreen.tsx) -
// it reads the stored blob (if any) straight into these same module
// variables, the same ones every getter below already reads from
// synchronously. No screen needs to know hydration happened; they just see
// already-populated getters by the time they mount.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { BirthDate } from './biorhythm';
import type { CalendarDate } from '../components/CalendarRangePicker';
import type { SupportOptionId } from '../i18n/dictionaries/onboarding';

const STORAGE_KEY = 'soma.profile.v1';

type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((listener) => listener());
}

// Home/Care (and anything else reading the energy composite) subscribe here
// instead of polling - returns an unsubscribe function, the usual
// useEffect-cleanup shape.
export function subscribeOnboardingProfile(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export type Gender = 'female' | 'male';
export type SleepSchedule = { bedtimeMin: number; waketimeMin: number };
export type CycleRange = { start: CalendarDate; end: CalendarDate };

// Tier A (ADR 002 section 1) - name/email added to this tier 2026-12-15,
// same reasoning and same storage as every other field below: there's
// nowhere else in the product that could sensibly hold them, and the
// prototype can't read a value back on Home that it never kept.
let name: string | null = null;
let email: string | null = null;
let gender: Gender | null = null;
let birthDate: BirthDate | null = null;
let sleep: SleepSchedule | null = null;
let cycleRange: CycleRange | null = null;
// Three-state, not two (brief 001, decision 2026-11-21/22 #3): a profile can
// have a real range, no answer yet (both null, `false`), or an explicit "this
// doesn't apply to me right now" (`true`, range cleared) - the cycle step's
// new no-regular-cycle option needs to be told apart from "hasn't gotten to
// this step yet," not collapsed into the same "no data" bucket, even though
// both currently mean "skip the cycle component of the energy composite."
let cycleNotApplicable = false;
// Set by MoodCheckIn.tsx (see its own comment) - lifted up here so it's not
// stranded in that one component's local useState, per this brief's ask.
// product.md's "energy of the day" formula (biorhythm + sleep + cycle)
// still doesn't read this - but lib/focusRecommendations.ts's P1 now does
// (находка №18 follow-up, 2026-11-23: mood is Tier A, highest-priority
// signal for Home's "Фокус дня" cards), so `notify()` on set is no longer
// optional the way the original comment here assumed - without it, marking
// today's mood wouldn't make Home's focus cards update until something
// else happened to re-render the screen.
let todayMoodIndex: number | null = null;
// SupportScreen's "Где тебе нужна поддержка больше всего?" (находка №18,
// 2026-11-23) - was collected into the screen's own local useState and
// discarded the moment it navigated onward, the only onboarding step whose
// answer never made it here. Stored as stable ids (SupportOptionId), not the
// displayed strings, same reasoning as the comment on supportOptionIds. Not
// consumed by anything yet (FocusCard personalization is separate, follow-up
// work) - this only stops the answer from being thrown away before that
// work exists to read it.
let supportAreas: SupportOptionId[] = [];

// Whole-object snapshot written to AsyncStorage on every setter call (ADR
// 002 section 4 - "одним сериализованным объектом профиля, не по полю").
// Fire-and-forget: a failed write (quota, private-browsing storage block on
// web, etc.) shouldn't throw inside a screen's onPress handler - the
// in-memory value (already updated before this runs) is still correct for
// the rest of this session either way, only cross-restart persistence is
// at risk, and there's nothing actionable a screen could do about a failed
// background write anyway.
function persist() {
  const snapshot = { name, email, gender, birthDate, sleep, cycleRange, cycleNotApplicable, todayMoodIndex, supportAreas };
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot)).catch(() => {});
}

export function setOnboardingName(value: string) {
  name = value;
  notify();
  persist();
}

export function getOnboardingName() {
  return name;
}

export function setOnboardingEmail(value: string) {
  email = value;
  notify();
  persist();
}

export function getOnboardingEmail() {
  return email;
}

export function setOnboardingGender(value: Gender) {
  gender = value;
  notify();
  persist();
}

export function getOnboardingGender() {
  return gender;
}

export function includesCycleStep() {
  return gender === 'female';
}

// Brief 002 (FAB quick-log) - single source of truth for "does this profile
// have a cycle component the + button should offer at all." Not just
// `includesCycleStep()`: a profile that already answered "у меня сейчас нет
// регулярного цикла" (setOnboardingCycleNotApplicable) is a real, explicit
// answer too, not a female profile still waiting on cycle data - the FAB
// shouldn't keep surfacing a Cycle tile for an answer that's already "this
// doesn't apply to me."
export function hasRelevantCycle() {
  return includesCycleStep() && !cycleNotApplicable;
}

// "Шаг X/N" of the profile mini-flow: date of birth, sleep, [cycle], mood.
export function profileStepTotal() {
  return includesCycleStep() ? 4 : 3;
}

export function setOnboardingBirthDate(value: BirthDate) {
  birthDate = value;
  notify();
  persist();
}

export function getOnboardingBirthDate() {
  return birthDate;
}

export function setOnboardingSleep(value: SleepSchedule) {
  sleep = value;
  notify();
  persist();
}

export function getOnboardingSleep() {
  return sleep;
}

export function setOnboardingCycleRange(range: CycleRange) {
  cycleRange = range;
  cycleNotApplicable = false;
  notify();
  persist();
}

// The cycle step's "У меня сейчас нет регулярного цикла" button (brief 001)
// - a real answer ("doesn't apply"), not a skip, so it's stored distinctly
// from `cycleRange` staying null.
export function setOnboardingCycleNotApplicable() {
  cycleRange = null;
  cycleNotApplicable = true;
  notify();
  persist();
}

export function getOnboardingCycle(): { range: CycleRange | null; notApplicable: boolean } {
  return { range: cycleRange, notApplicable: cycleNotApplicable };
}

export function setOnboardingSupportAreas(ids: SupportOptionId[]) {
  supportAreas = ids;
  notify();
  persist();
}

export function getOnboardingSupportAreas() {
  return supportAreas;
}

export function setTodayMood(index: number) {
  todayMoodIndex = index;
  notify();
  persist();
}

export function getTodayMood() {
  return todayMoodIndex;
}

// RootNavigator's bootstrap gate (ADR 002 section 3) - "онбординг пройден
// достаточно, чтобы открыть Main сразу" needs a real rule, not "any field at
// all": a birth date plus at least one profile-mini-flow answer (sleep,
// cycle, or mood), mirroring the same steps profileStepTotal() counts. A
// birth date alone (e.g. only entered via Home/Care's "Указать дату
// рождения" ghost-state invite, decisions.md 2026-11-21/22 #2) is a real
// answer but not "finished onboarding" - that invite is explicitly a
// one-field shortcut into the biorhythm layer, not a stand-in for having
// gone through the mini-flow at all.
export function isProfileReadyForMain(): boolean {
  if (!birthDate) return false;
  const cycleAnswered = includesCycleStep() && (cycleRange !== null || cycleNotApplicable);
  return sleep !== null || cycleAnswered || todayMoodIndex !== null;
}

// Bootstrap read (ADR 002 section 3) - the one async read in this whole
// module, meant to run exactly once, before RootNavigator/SplashScreen
// decide the first real route. Deliberately does NOT go through the
// individual setters above (would mean N redundant persist() writes of the
// same blob being read back in, plus N notify() calls before any listener
// could possibly exist yet) - assigns the module variables directly, then
// notifies once at the end so this stays safe to call even if some screen
// somehow already mounted and subscribed first.
export async function hydrateOnboardingProfile(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<{
      name: string | null;
      email: string | null;
      gender: Gender | null;
      birthDate: BirthDate | null;
      sleep: SleepSchedule | null;
      cycleRange: CycleRange | null;
      cycleNotApplicable: boolean;
      todayMoodIndex: number | null;
      supportAreas: SupportOptionId[];
    }>;
    name = parsed.name ?? null;
    email = parsed.email ?? null;
    gender = parsed.gender ?? null;
    birthDate = parsed.birthDate ?? null;
    sleep = parsed.sleep ?? null;
    cycleRange = parsed.cycleRange ?? null;
    cycleNotApplicable = parsed.cycleNotApplicable ?? false;
    todayMoodIndex = parsed.todayMoodIndex ?? null;
    supportAreas = parsed.supportAreas ?? [];
  } catch {
    // Corrupt/unreadable blob - treat exactly like "no profile ever saved"
    // (variables are already at their fresh-install defaults) rather than
    // crashing the whole app before its first screen even renders.
  } finally {
    notify();
  }
}

// "Сбросить профиль и пройти онбординг заново" (ADR 002 section 5, her own
// direct product requirement - a demo/portfolio build must always have an
// in-app way back to a clean slate). Clears only this module's own key -
// `soma.language` (i18n/LanguageContext.tsx) is a device/interface setting,
// not profile data, and must survive a profile reset untouched (her
// explicit ask, same ADR section).
export async function resetOnboardingProfile(): Promise<void> {
  name = null;
  email = null;
  gender = null;
  birthDate = null;
  sleep = null;
  cycleRange = null;
  cycleNotApplicable = false;
  todayMoodIndex = null;
  supportAreas = [];
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // Same reasoning as persist() - a failed clear shouldn't block the user
    // from being navigated back to onboarding; in-memory state (what every
    // screen actually reads from) is already reset regardless.
  }
  notify();
}
