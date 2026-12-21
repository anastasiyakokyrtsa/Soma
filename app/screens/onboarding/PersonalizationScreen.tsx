import { useCallback, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  FadeInDown,
  Easing,
  useSharedValue,
  useDerivedValue,
  useFrameCallback,
  useAnimatedReaction,
  runOnJS,
  type SharedValue,
  type FrameInfo,
} from 'react-native-reanimated';
import { colors, glow, fontFamily, spacing } from '../../theme';
import { StepProgressRing } from '../../components/icons/StepProgressRing';
import { ProgressRingCheckIcon } from '../../components/icons/ProgressRingCheckIcon';
import { PersonalizationIllustration } from '../../components/PersonalizationIllustration';
import { GradientHeading } from '../../components/GradientHeading';
import { useT } from '../../i18n/useT';

// "Настраиваем пространство" - the auto-advancing screen shown right after
// "Применить стиль" on Visual style / Style preview. 1:1 from Figma's 5
// "Personalization" frames (node 402:3007/3220/3455/3697/4000): 2 real 5s
// phases (step 1's circular loading ring, then step 2's), then the screen
// completes.
//
// Take 3, 2026-09-29 (see PersonalizationIllustration.tsx for the full
// history): the clock is now a Reanimated shared value advanced by
// useFrameCallback, and every progress value below is a useDerivedValue
// worklet - a pure function of that one shared value, computed on the UI
// thread. Nothing here causes a React re-render on a per-frame basis
// anymore; the JS thread only hears about it twice, at the two real phase
// transitions (via useAnimatedReaction + runOnJS below), to switch the
// title/step-badge UI. This replaces the previous "React state ticks every
// frame" approach, whose real per-frame cost (recomputing ~40 Skia star
// positions + a full Canvas repaint via ordinary re-render) is what
// regressed on Android after the SDK 54->57 upgrade - throttling that
// approach to ~30fps didn't fully fix it, so this removes the JS-thread
// bottleneck itself instead of just reducing how often it's paid.
const STEP_DURATION_MS = 5000;
// The final checkmark draws in over this long rather than popping in
// instantly (2026-08-09 review: "галочка... пусть помедленнее и поплавнее").
const CHECK_DURATION_MS = 900;

type Phase = 'step1' | 'step2' | 'done';
type StepState = 'pending' | 'active' | 'done';

function clamp01(v: number) {
  'worklet';
  return Math.min(1, Math.max(0, v));
}

function smoothstep(t: number) {
  'worklet';
  return t * t * (3 - 2 * t);
}

export function PersonalizationScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [phase, setPhase] = useState<Phase>('step1');
  const t = useT();

  const time = useSharedValue(0);
  // A stable callback identity is load-bearing here, not a style nicety: an
  // inline arrow re-created on every render made useFrameCallback's own
  // effect (deps [callback, autostart]) tear down and re-register a brand
  // new callback at each of this screen's two React re-renders (the phase
  // flips at 5s/10s, driven by setPhase below) - and a freshly-registered
  // callback's *own* startTime is null, so Reanimated reports its next tick
  // as frame 0 all over again (see FrameCallbackRegistryUI's "First frame"
  // branch). `time` silently snapped back to 0 right as step 2 was supposed
  // to begin, undrawing ring 1 and stalling ring 2 forever - her 2026-09-29
  // catch ("ты всю последовательность испортил"). `time` itself (the
  // useSharedValue return) is a stable ref across renders, so memoizing on
  // it is enough to keep this one callback registered for the screen's
  // entire lifetime.
  // 'worklet' explicit and mandatory here, not optional style - Reanimated's
  // babel plugin only auto-marks a function as a worklet when it sees it
  // written directly inline as the argument of a known hook call
  // (useFrameCallback(fn), useDerivedValue(fn), ...). Once it's wrapped in
  // useCallback like this, the plugin can no longer trace it back to
  // useFrameCallback's argument position, so without the explicit directive
  // it stays a plain JS closure - which crashed for real on-device (2026-09-29,
  // her report): Android threw "[Worklets] Tried to synchronously call a
  // Remote Function" (the UI thread tried to run a non-worklet JS function
  // synchronously), iOS just hard-crashed out of the app on the same call.
  const onFrame = useCallback(
    (frame: FrameInfo) => {
      'worklet';
      time.value = frame.timeSinceFirstFrame;
    },
    [time]
  );
  useFrameCallback(onFrame);

  // Continuous, deterministic functions of `time` alone - each phase has a
  // fixed duration, so there's no need to capture "when did the previous
  // phase actually end" the way the old React-state version had to; the
  // fixed boundaries (STEP_DURATION_MS, its double) are exact instead of
  // whichever rAF tick happened to observe the crossing.
  const progress1 = useDerivedValue(() => clamp01(time.value / STEP_DURATION_MS));
  const progress2 = useDerivedValue(() => clamp01((time.value - STEP_DURATION_MS) / STEP_DURATION_MS));
  const checkProgress = useDerivedValue(() =>
    smoothstep(clamp01((time.value - STEP_DURATION_MS * 2) / CHECK_DURATION_MS))
  );

  // The only bridge back to JS: runs on the UI thread every frame (cheap -
  // just three comparisons), but only actually calls into JS at the two
  // instants the phase label changes, not every frame.
  useAnimatedReaction(
    () => (checkProgress.value > 0 ? 'done' : progress2.value > 0 ? 'step2' : 'step1'),
    (current, previous) => {
      if (current !== previous) {
        runOnJS(setPhase)(current as Phase);
      }
    }
  );

  const step1State: StepState = phase === 'step1' ? 'active' : 'done';
  const step2State: StepState = phase === 'step1' ? 'pending' : phase === 'step2' ? 'active' : 'done';

  const title =
    phase === 'step1'
      ? t('onboarding.personalizationTitleStep1')
      : phase === 'step2'
        ? t('onboarding.personalizationTitleStep2')
        : t('onboarding.personalizationTitleDone');

  const illustrationWidth = width - spacing.screenPadding * 2;

  // App.tsx's DesktopPhoneFrame (web only) fixes width at 390 but caps
  // height at `min(844, browserWindowHeight - 48)` - on a browser window
  // shorter than ~892px that's less than a real phone's height, while this
  // screen's content (title + illustration + 2 step rows) stays the same
  // size regardless. The old fix shrank the illustration to compensate,
  // but she wants the animation back at its real size and the gap problem
  // solved a different way (2026-11-23). Fix: `topScroll` (flex:1) now
  // claims all the space `bottom` doesn't need, and its content scrolls
  // instead of being squeezed if it doesn't fit, with its own
  // `styles.top.paddingBottom` (32) guaranteeing breathing room above
  // `bottom` regardless of how much had to scroll. On an actual phone
  // (always tall enough) this renders identically to before: content is
  // shorter than the ScrollView's flex space, so nothing scrolls, and
  // `bottom` still sits at the true bottom of the screen.

  return (
    <Animated.View
      style={styles.container}
      entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}
    >
      <ScrollView
        style={styles.topScroll}
        contentContainerStyle={[styles.top, { paddingTop: insets.top + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {phase === 'done' ? (
          // 2026-12-19 (audit finding - SvgText ignores the OS "larger
          // text" setting entirely, see GradientHeading.tsx): this used to
          // be a single-line SvgText with no re-wrapping at all - a
          // Chromium screenshot at a simulated larger fontScale showed it
          // clipped on *both* edges (x="50%"+textAnchor="middle" centers
          // regardless of how wide the scaled-up text actually is). Shares
          // the same measure-and-wrap technique as Home's/Care's own
          // gradient titles now, so a longer translation or a larger font
          // scale wraps to 2 lines instead of overflowing past the screen.
          <GradientHeading
            text={title}
            fontSize={24}
            fontFamily={fontFamily.semiBold}
            align="center"
            width="100%"
            gradientId="personalizationTitleGrad"
            gradientDirection="horizontal"
          />
        ) : (
          <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
            {title}
          </Text>
        )}

        <View style={[styles.illustration, { width: illustrationWidth, height: (illustrationWidth * 368) / 380 }]}>
          <PersonalizationIllustration
            width={illustrationWidth}
            height={(illustrationWidth * 368) / 380}
            time={time}
            ring1Progress={progress1}
            ring2Progress={progress2}
            checkProgress={checkProgress}
          />
        </View>

        <View style={styles.steps}>
          <StepRow
            number={1}
            title={t('onboarding.personalizationStep1Title')}
            subtitle={t('onboarding.personalizationStep1Subtitle')}
            state={step1State}
            progress={progress1}
          />
          <StepRow
            number={2}
            title={t('onboarding.personalizationStep2Title')}
            subtitle={t('onboarding.personalizationStep2Subtitle')}
            state={step2State}
            progress={progress2}
          />
        </View>
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 40 }]}>
        {phase === 'done' ? (
          <Animated.View entering={FadeInDown.duration(400).easing(Easing.inOut(Easing.cubic))}>
            <Pressable
              style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
              onPress={() => navigation.replace('ProfileStart')}
            >
              <Text style={styles.buttonLabel}>{t('common.continueButton')}</Text>
            </Pressable>
          </Animated.View>
        ) : (
          <Text style={styles.caption}>{t('onboarding.personalizationCaption')}</Text>
        )}
      </View>
    </Animated.View>
  );
}

function StepRow({
  number,
  title,
  subtitle,
  state,
  progress,
}: {
  number: number;
  title: string;
  subtitle: string;
  state: StepState;
  progress: SharedValue<number>;
}) {
  const pending = state === 'pending';
  return (
    <View style={[styles.stepRow, pending && styles.stepRowPending, state === 'active' && styles.stepRowActive]}>
      <View style={styles.stepLeft}>
        <View style={[styles.stepBadge, state !== 'pending' && styles.stepBadgeFilled]}>
          <Text style={styles.stepBadgeLabel}>{number}</Text>
        </View>
        <View style={styles.stepText}>
          {/* Fixed size, not adjustsFontSizeToFit — that let each row's
              title shrink independently based on its own text length, so
              the longer "Настраиваем пространство" ended up visibly
              smaller than "Анализируем данные" (2026-08-09 review, twice
              now: an onTextLayout-based measure-and-sync attempt didn't
              actually report the post-shrink size reliably). A single
              literal number removes the guesswork entirely - both rows
              share the same available width, so one safe value fits both. */}
          <Text style={[styles.stepTitle, pending && styles.stepTextPending]} numberOfLines={1}>
            {title}
          </Text>
          <Text
            style={[styles.stepSubtitle, pending && styles.stepTextPending]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {subtitle}
          </Text>
        </View>
      </View>
      <View style={styles.stepRing}>
        {state === 'active' ? <StepProgressRing progress={progress} size={38} /> : null}
        {state === 'done' ? <ProgressRingCheckIcon size={38} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg0,
  },
  // flex:1 so this claims all space `bottom` doesn't need - on a real
  // phone (always tall enough) its content is shorter than that space and
  // just top-aligns, identical to the old plain View; on a short web
  // viewport it actually scrolls instead of being squeezed.
  topScroll: {
    flex: 1,
  },
  top: {
    paddingHorizontal: spacing.screenPadding,
    // 32 -> 0, 2026-12-21: this is pure trailing space after the last step
    // row, inside the scrollable content, with no visual role of its own -
    // the biggest single piece of the 60px freed up to create a real gap
    // above the Continue button (her explicit spec), without touching the
    // illustration (kept at full size per her 2026-11-23 decision) or
    // `steps.marginTop` (the illustration-to-steps gap, which she also
    // wants left alone so the steps don't crowd the animation).
    paddingBottom: 0,
  },
  title: {
    fontFamily: fontFamily.semiBold,
    fontSize: 24,
    lineHeight: 24,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  illustration: {
    alignSelf: 'center',
    // 20 -> 8, 2026-12-21: title-to-illustration gap, untouched by her
    // 2026-11-23 "keep the animation full size" decision (that was about
    // the illustration's own dimensions and the gap *after* it, not this
    // one) - a small, safe contribution to the 60px freed up below.
    marginTop: 8,
  },
  // 40 -> spacing.sp6 (24) (2026-08-09: "уменьшим... сколько у нас обычно
  // расстояние" - sp6/24 is this screen's own next-smaller token, and reads
  // consistent with the 20px gap already used right above between the
  // title and the illustration, instead of doubling it). Left at sp6
  // 2026-12-21 - this is the illustration-to-steps gap she explicitly
  // doesn't want shrunk ("не налазили на анимацию"); the 60px gap above the
  // Continue button came from elsewhere (top.paddingBottom, this row gap,
  // and stepRow's own padding) instead.
  steps: {
    marginTop: spacing.sp6,
    // Back to its original 12 (2026-12-21: she caught the between-row gap
    // itself had shrunk too, which wasn't the ask - only the gap to the
    // Continue button was supposed to change). The 8px this gives back
    // comes out of stepRow's own paddingVertical below instead, keeping
    // the total 60px freed up unchanged.
    gap: 12,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    // 20 -> 12, 2026-12-21 (follow-up): her explicit ask for more breathing
    // room between the row text and its own border - the gap above the
    // Continue button shrinks a bit as a result (no longer exactly the
    // earlier 60px), which she's OK with in exchange for this.
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.violet300,
  },
  stepRowActive: {
    backgroundColor: 'rgba(139,124,246,0.23)',
  },
  // Default/upcoming state, per the kit's own .pstep-row.is-inactive /
  // .pstep-title.is-inactive rules ("возьми из кита", 2026-08-09 review) -
  // soft border-soft outline + dimmed tertiary text, not the violet300/white
  // treatment active and done rows use.
  stepRowPending: {
    borderColor: colors.borderSoft,
  },
  // 10 -> 8 (2026-08-09: "текст так лепится... не 10 а 8").
  stepLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
    minWidth: 0,
  },
  stepBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139,124,246,0.5)',
    flexShrink: 0,
  },
  stepBadgeFilled: {
    backgroundColor: colors.violet400,
  },
  stepBadgeLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 18,
    // Not 18 - her iPhone screenshot (2026-10-11) showed the number still
    // off-center after an includeFontPadding fix, which is Android-only and
    // so couldn't have done anything on that device. The real iOS cause:
    // with lineHeight pinned tight to fontSize, a Text positions its glyph
    // by the font's own ascent/descent metrics inside that box, not
    // necessarily centered in it. Matching lineHeight to the badge's own
    // height (38) instead makes the single line fill the whole circle, so
    // centering comes from the font's line-box math over that full height
    // rather than a tight box - the standard RN way to center single-line
    // text that's more reliable than fighting lineHeight==fontSize. Kept
    // includeFontPadding:false too - harmless here, still helps Android.
    lineHeight: 38,
    color: colors.bg0,
    includeFontPadding: false,
  },
  stepText: {
    flexShrink: 1,
    minWidth: 0,
    justifyContent: 'center',
    gap: 4,
  },
  // Ring/checkmark box - 38x38 to match the number badge exactly (2026-08-09
  // review: "прогресс бар... должен быть такого же размера как кружок с
  // цифрой"), explicitly sized so the SVG participates correctly in the
  // row's flex layout.
  stepRing: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  // 18 -> 16, fixed (not auto-fit) - see the comment above where this is
  // used. 16 comfortably fits "Настраиваем пространство" on one line at
  // this row's available width without needing to shrink further.
  // lineHeight bumped from an exact 1.0 ratio - same iOS top-clipping fix
  // as ProfileStartScreen's title, same date (2026-09-29, her screenshot
  // showed it on this screen's own step subtitles specifically).
  stepTitle: {
    // One step heavier than semiBold, but still Nunito Sans, not the
    // `fontFamily.bold` token (that's Onest, reserved for screen headlines -
    // this is a step-row title, not one) - literal 'NunitoSans_700Bold',
    // same reasoning as RadioChoiceCard's title (her call, 2026-10-11).
    fontFamily: 'NunitoSans_700Bold',
    fontSize: 16,
    lineHeight: 16 * 1.15,
    color: colors.textPrimary,
  },
  stepSubtitle: {
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 16 * 1.15,
    color: colors.textPrimary,
  },
  stepTextPending: {
    color: colors.textTertiary,
  },
  // No marginTop:'auto' needed anymore - `topScroll`'s flex:1 already
  // claims everything this doesn't need, so this just sits right after it.
  // 2026-12-21 correction: a paddingTop here briefly seemed like the fix for
  // a too-tight gap above the Continue button, but `bottom` isn't flexed -
  // its own height is fixed content+padding, so topScroll's flex:1 box
  // shrinks by exactly however much paddingTop grows here, and the two
  // effects cancel out exactly (verified: adding it changed nothing
  // visible). The real lever is the scrollable content's own height above
  // it - see `top.paddingBottom`/`steps` below, where the actual 60px came
  // from instead.
  bottom: {
    paddingHorizontal: spacing.screenPadding,
  },
  caption: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    lineHeight: 16 * 1.15,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  // Literal Figma spec for this button (60/20/28px padding) - taller and
  // more rounded than the app-wide 54/16 primary-button recipe used
  // elsewhere in onboarding, kept as its own spec rather than forced to match.
  button: {
    height: 60,
    borderRadius: 20,
    paddingHorizontal: 28,
    backgroundColor: colors.violet400,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 0px ${glow.btnSoft.blur}px ${glow.btnSoft.color}`,
  },
  buttonPressed: {
    backgroundColor: colors.violet300,
    boxShadow: `0px 0px 15px ${colors.violet300}`,
    transform: [{ scale: 0.97 }],
  },
  buttonLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 20,
    lineHeight: 20 * 1.1,
    color: colors.bg0,
  },
});
