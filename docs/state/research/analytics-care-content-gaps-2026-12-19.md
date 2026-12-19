# Research: Analytics branch mismatch + Care's 2 remaining disabled tiles (2026-12-19)

Research only — no app code changed. See `app/screens/AnalyticsScreen.tsx`,
`app/screens/CareScreen.tsx`, `app/screens/Meditation*.tsx`,
`docs/state/decisions.md`, `docs/state/backlog.md`.

## 1. Analytics screen — branch-conditional logic

**There is none, anywhere.** `AnalyticsScreen.tsx`'s `STATS` array (lines
35–42) is a flat hardcoded list, unconditionally rendered for every user.
More broadly: there is no stored "which onboarding approach did this user
pick" field anywhere in the app. `ChooseApproachScreen.tsx` doesn't even
write the user's pick to `onboardingProfile` — `AVAILABLE_INDEX = 0`
("Научно-практический") is pre-selected and is the *only* selectable
option; "Астрологический" and "Синтез двух систем" are `available={false}`
("Скоро") and can't be chosen at all. No astrology-branch onboarding,
profile, or home screens exist anywhere under `app/screens/`. So: every
current user is unconditionally on the Научный branch, confirmed, and
there is currently no branch switch anywhere in the codebase to even
condition on — not just on Analytics, everywhere, including Home.

**This is NOT a simple oversight to just go fix — there's a real, on-record
tension to surface to her, not resolve silently.**

`decisions.md` (2026-09-14, "архитектура ввода/редактирования данных...,
сетка Аналитики") has the product owner explicitly deciding to **keep**
Луна/Солнце on Analytics, after other roles raised exactly the
branch-mixing risk this task asked me to check:

> Луна и Солнце — остаются, пересмотрено обоснование: не «это астрология»,
> а смешанная, но реальная доказательность (Cajochen et al. 2013 про Луну
> и сон... геомагнитная активность и метеозависимость... тоже
> исследуется). Статус ближе к чаю... не к классическим биоритмам...
> Формулировки в этих карточках — на том же уровне честности, что у чая.

And explicitly, under "Открыто, требует решения владельца":

> Позиционирование ветки: Луна/Солнце наравне с Сон/Цикл/Состояния в
> научной ветке — владелец считает это нормальным, роли отмечали риск
> смешения с астрологической веткой; решение за владельцем, **не
> пересматривается без повода**.

Meanwhile, Home's near-identical card *was* already removed: `CircadianCard.tsx`'s
own header comment says Moon/Sun are "Astrological-branch content
(CLAUDE.md's own 'don't mix branch content' rule)" and cites a second,
independent reason — the old `MoonSunCard` had zero interactive elements
behind it (a true dead, non-tappable informational card, flagged in
`recording-findings-2026-12-15-dataflow.md` line 267) — as grounds to
replace it with the circadian-dip card (shipped, commit `c30290d`).

So the codebase is internally inconsistent right now on this exact point:
Home dropped Moon/Sun for branch-mixing + dead-tap reasons; Analytics kept
it, backed by an explicit owner decision marked "not revisited without
cause." I'm flagging this plainly rather than assuming this task's framing
(strict removal) overrides her own prior recorded decision. Two honest
paths, not a recommendation of one over the other — this is a product-identity
call, not an engineering one:

**A. Reaffirm the 2026-09-14 decision.** Keep Луна/Солнце on Analytics as
deliberate "mixed-evidence, chai-tier-honesty" cards, finish the one
already-open backlog item for them ("Луна/Солнце — формулировки на уровне
честности чая", `backlog.md` line 156) instead of removing them. Under
this path, nothing needs to change about which content fills these 2
slots — only their copy's honesty level, which is separately-tracked
backlog work, not a gap this research needs to fill.

**B. Revisit the 09-14 decision** and treat Moon/Sun as astro-branch-only
after all, aligning Analytics with Home's precedent and with CLAUDE.md's
general rule. She has since weighed in directly, asking what concretely
should fill these 2 slots — answer below, built only from content
already built/collected in this app, no fabricated metric.

Scope correction first: the current 6-card grid is **Биоритмы / Сон /
Состояния / Луна / Солнце / Паттерны** (`AnalyticsScreen.tsx` lines
36–41) — "Сон" and "Состояния" already each have their *own* dedicated
placeholder slot, separate from Moon/Sun. So Сон isn't a candidate to
fill one of Moon/Sun's 2 freed slots — it's already one of the other 4.
The real question is: what 2 *new, distinct* concepts (not already one of
the other 4 planned cards) replace Moon/Sun specifically.

**Concrete proposal:**

1. **Replace "Луна" → "Цикл."** Already-recorded owner decision
   (2026-09-14) calls for a Цикл card "distinct from Moon — different
   kind of data (real personal medical dates vs. an astronomical
   calculation), visible to not all profiles." Putting it directly into
   Moon's vacated slot (instead of adding a theoretical 7th card) resolves
   that already-open backlog item for free, with zero grid resize. Real
   data already stored: `CycleRange` in `onboardingProfile.ts`, the same
   `getCyclePhase()` logic Care already runs (menstrual/follicular/
   ovulation/luteal), plus the existing 3-state "no answer yet / has a
   range / explicitly not applicable" distinction CareScreen already
   handles. Content: current phase name + days to the next phase/period,
   same honest ghost-state convention (`—` / dashed contour + CTA)
   `BiorhythmChart`/`ResourceRing`/`CircadianCard` already use when a
   profile hasn't entered that data. Open sub-question, not resolved
   here: for profiles where cycle is explicitly "not applicable," does
   this card hide from the grid entirely, or show a persistent explainer
   ghost? Either way this reopens a small, currently-nonexistent
   profile-conditional rendering need on Analytics (not just a content
   swap) — worth sizing separately, not the same size as a plain copy edit.

2. **Replace "Солнце" → "Дневник" (entry count / journaling streak).**
   Real data already stored, zero new storage domain:
   `JournalEntry.createdAt` timestamps already exist in
   `journalEntries.ts` for every entry a user has written. A simple,
   read-only derived stat — total entry count and/or current
   consecutive-day streak — needs one new small pure function
   (streak-from-timestamps) on top of data that already exists, not a new
   feature. Flagging one real tension to confirm, not glossing over it:
   `decisions.md` (2026-09-16) states "Дневник этой роли не имеет вообще"
   (Journal has no analytics role) — but that decision is specifically
   about *edit authority* for structured data ("Аналитика — единственное
   место истории и точечной правки... Дневник этой роли не имеет"), not
   about whether Analytics may ever *display* a derived, read-only journal
   statistic. I read this as compatible (nothing here edits anything), but
   it's a new use of Journal data nobody explicitly pre-approved — needs
   her confirmation, not something I'm asserting is already settled.

- **Состояния** (mood history) stays exactly the placeholder it already
  is — not ready regardless of the Moon/Sun question: `onboardingProfile.ts`
  stores `todayMoodIndex` as one value, overwritten daily, no history
  array yet. A small, grounded extension of already-collected data (log
  mood by date instead of overwriting), not a new data domain — but not
  free today either.
- **Паттерны** also stays exactly where it already is — explicitly
  deferred to a separate discussion by the owner's own recorded principle
  (no correlation shown before ~14 paired observations; biorhythm↔feeling
  never framed as a correlation at all, since the biorhythm curve is
  determined by birth date, not behavior).
- **Net effect:** Биоритмы (built) / Сон (placeholder, unchanged) /
  Состояния (placeholder, unchanged) / **Цикл** (new, real data, grid-ready)
  / **Дневник** (new, real data, grid-ready, pending her confirmation on
  the 2026-09-16 tension) / Паттерны (placeholder, unchanged) — a
  complete, concrete 6-card answer with no invented metric: 2 of the 6
  ready to build against real data now, the other 4 unchanged from their
  current status.

### Architecture question: one shared Analytics component, or parallel branch-specific screens?

**Recommendation: one shared screen/component with slot-level content
substitution — not a parallel branch-specific screen.** Reasoning:

- CLAUDE.md's own branch section states per-branch *Home* content
  explicitly (biorhythm cards vs. moon-phase/planetary cards) but lists
  Дневник/Статистика/Профиль only once, as shared "Core sections" both
  branches converge into — no stated per-branch Stats content. That's a
  textual signal this section was conceived as common, unlike Home.
- The actual shape of the difference under discussion is a couple of
  content slots in a 6-card grid, not the screen's structure, layout, or
  interaction model. This codebase already has a working precedent for
  exactly this shape of problem: Home kept one component and swapped a
  card (`MoonSunCard` → `CircadianCard`) rather than forking into two
  parallel `HomeScreen` files. Reusing that precedent is cheaper and more
  consistent than introducing a second pattern for a materially identical
  problem.
- A parallel screen would double the maintenance surface for every card
  that has zero reason to differ by branch, for the sake of the 1–2 that
  do.
- Genuine open caveat, not glossed over: this assumes the astro branch's
  data model can plug into the same card slots as the science branch's
  (per CLAUDE.md, astro's Home gets "planetary aspects/transits,
  natal-chart forecast" instead of biorhythms — a different shape of
  thing, not just a different topic). If that branch's real data model
  turns out structurally incompatible once it's actually speced, a shared
  component with heavy internal branching could get messier than two
  screens — that's a real engineering judgment call to make once the
  astro branch has an actual spec, not something I can certify now, since
  that branch doesn't exist yet anywhere in the codebase.

## 2. Care's 2 disabled tiles — "Звуки природы" / "Успокаивающая музыка"

Confirmed via `CareScreen.tsx`: both are `available={false}` in two places
each — the `MiniRitualTile` row (line ~208–216 for nature) and the
`NavChip` row (lines 248/263) — same honest "Скоро" treatment as every
other unbuilt destination in this app, not a silent dead tap.

**Established pattern to extend or diverge from**, read from
`MeditationListScreen.tsx` → `MeditationInfoScreen.tsx` →
`MeditationSessionScreen.tsx` → `MeditationCompleteScreen.tsx`:
List (icon-ring cards, title/duration/description) → Info (glowing circle,
"why it helps" box, Start button) → Session (glowing pulsing circle,
timed-reveal paced text — there's no audio yet, text pacing *is* the
pacing — pause/play FAB, elapsed/total time, progress bar, auto-advances
to Complete once content runs out) → Complete (closing screen).

**What's actually different about nature sounds / calming music, reasoned
from what these categories concretely are — not fabricated requirements:**

- No paced narrative content to drive the screen. Meditation's pacing
  mechanism is entirely the sentence-reveal timer (`useTimedReveal`); ambient
  sound/music has no text at all to pace against.
- No natural end. A guided meditation has a designed arc and finishes —
  that's what the Complete screen is for. Ambient sound/music is a loop
  with no inherent duration; the person starts it and leaves it running
  for a self-chosen length (falling asleep, working), then stops it
  themselves. Modeling a "Complete" screen here the way
  `MeditationCompleteScreen` does would be dishonest — there's nothing
  finished to congratulate.
- Likely more than one distinct track per category (plural icons already
  in CareScreen's own copy/iconography — `seaWaves`, `largeTree`, `cello`
  are three different glyphs already sitting across the nature/music
  labels) — but I don't have real track names, counts, or licensing
  status, and that's explicitly the parallel audio-sourcing research's job,
  not mine; flagging the *shape* of the gap, not inventing content for it.

**Proposed structure, consistent with the app's existing visual/nav
conventions, deliberately diverging from Meditation's session/complete
model only where the above differences require it:**

1. **Entry** — unchanged: Care's existing tile + chip (already wired to
   `available={false}`) become real `onPress`es into a **List** screen per
   category (e.g. `NatureSoundsListScreen` / `CalmingMusicListScreen`),
   visually the same icon-ring card list as `MeditationListScreen`, except
   each card's "duration" line should read as loop/no-fixed-length (e.g.
   "Без ограничения по времени"), not a session length — there is no
   session length.
2. **Tap-through to an Info screen or straight to the player?** Open
   question, not a strong call either way: Meditation's Info screen exists
   to state *why* a guided practice helps before committing to it; a plain
   ambient sound doesn't obviously need that same justification step. I'd
   lean toward skipping straight to the player, but this is a real
   UX judgment for her/the team to make, not something the existing
   material settles.
3. **Player screen** — reuse Meditation's visual chassis (StarsBackground,
   glowing circle with the track's icon, back button) for consistency, but:
   - no timed-reveal text (nothing to read);
   - no fixed total-duration / progress-bar-toward-an-end — replace with a
     plain elapsed-time readout and a loop indicator, since there's no
     total to count toward;
   - a stop control, obviously, but **no auto-navigate-on-a-timer** — the
     session only ends when the user taps stop/back, unlike Meditation's
     `finished` + `HOLD_AFTER_LAST_MS` auto-advance;
   - **no Complete screen** — returns to Care/List on stop, not a
     congratulatory screen;
   - a sleep-timer control (play N minutes then auto-stop) is a common
     pattern in this product category and *might* be worth adding, but I'm
     flagging it as a hypothesis for her to decide, not a requirement — no
     persona/CJM material in this codebase specifically asks for it.
4. **Background/lock-screen playback.** She already stated elsewhere in
   this cycle's parallel conversation that audio must keep playing if the
   app is backgrounded or the phone is locked. That requirement applies at
   least as strongly here — lying down and locking the phone mid-track is
   plausibly the primary real use case for this content type, more so than
   for a guided, actively-watched meditation session. This is a real
   implementation consideration (a backgrounded audio session, not a
   trivial 1-line config in Expo/RN) for whoever eventually builds the
   player — flagging it for sizing, not solving it here; this research
   task was explicitly scoped to the screen/flow, not to the audio
   implementation.

**Open questions for her, stated as open, not decided for her:**

- Info/preview step before playback, or straight from list to player (point 2 above).
- Whether a sleep-timer ships in v1.
- Real track names/count/licensing — audio-sourcing research's job.
- Whether "Nature sounds" and "Calming music" stay as 2 separate
  destinations (matching the existing 2 tiles/2 chips in `CareScreen.tsx`
  today) or could later merge into one filterable "Ambient" list — no
  reason in the existing material to diverge from keeping them separate,
  so that's the default unless she wants fewer screens.
