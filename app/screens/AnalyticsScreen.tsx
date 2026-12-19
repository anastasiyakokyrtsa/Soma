import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { colors, fontFamily, radius } from '../theme';
import { StarsBackground } from '../components/StarsBackground';
import { GradientIcon, type GradientIconName } from '../components/icons/GradientIcon';
import { GradientHeading } from '../components/GradientHeading';
import { BAR_VIEWBOX_W, BAR_VIEWBOX_H } from '../components/BottomBar';
import { useT } from '../i18n/useT';
import { getOnboardingBirthDate, subscribeOnboardingProfile } from '../lib/onboardingProfile';
import { getBiorhythmValues } from '../lib/biorhythm';

type Stat = {
  titleKey: string;
  valueKey: string;
  icon: GradientIconName;
  available: boolean;
};

// Her own drawn "Analytics screen.png" - 2x3 grid of stat cards. Only
// "Биоритмы" has a real detail screen behind it (BiorhythmsScreen.tsx, from
// WF38) - the other 5 are shown (matching her mockup) but marked "Скоро" and
// not tappable, same treatment as TeaCategoriesScreen's own 4 unbuilt
// categories, per the scenario audit's standing rule on visible-vs-silent
// dead taps (docs/state/findings.md #1).
//
// `valueKey` dropped for the one real card (plan-full-completion-2026-12-18
// section I) - "Биоритмы" used to always read a static i18n string
// ('68% сегодня') regardless of whether a real profile had even entered a
// birth date yet. The other 5 "Скоро" cards keep a fixed valueKey since
// they're honestly decorative placeholders, not a number this app
// calculates.
const STATS: { titleKey: string; valueKey?: string; icon: GradientIconName; available: boolean }[] = [
  { titleKey: 'analytics.biorhythmsTitle', icon: 'pulse', available: true },
  { titleKey: 'analytics.sleepTitle', valueKey: 'analytics.sleepValue', icon: 'sleep', available: false },
  { titleKey: 'analytics.statesTitle', valueKey: 'analytics.statesValue', icon: 'battery', available: false },
  { titleKey: 'analytics.moonTitle', valueKey: 'analytics.moonValue', icon: 'moonSymbol', available: false },
  { titleKey: 'analytics.sunTitle', valueKey: 'analytics.sunValue', icon: 'sun', available: false },
  { titleKey: 'analytics.patternsTitle', valueKey: 'analytics.patternsValue', icon: 'network', available: false },
];

export function AnalyticsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const t = useT();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  // Same re-render need as Home/Care (brief 002's own FAB-over-mounted-
  // screen problem) - a birth date added while this screen is mounted
  // (e.g. via the FAB, or Profile) needs to replace the ghost "—" live, not
  // wait for an unrelated re-render.
  const [, forceRerender] = useState(0);
  useEffect(() => subscribeOnboardingProfile(() => forceRerender((n) => n + 1)), []);
  const birthDate = getOnboardingBirthDate();
  // Same plain mean lib/energy.ts's old biorhythm-only helper used - one
  // representative number for the card, not a new metric. `null` (no birth
  // date yet) reads as the same honest "—" ghost BiorhythmChart/ResourceRing
  // already use elsewhere, not a fabricated 0% or demo value.
  const biorhythmValue = (() => {
    if (!birthDate) return null;
    const values = getBiorhythmValues(birthDate, new Date());
    return Math.round((values.physical + values.emotional + values.intellect) / 3);
  })();
  const cardWidth = (screenWidth - 20 * 2 - 16) / 2;
  // Icon/text/gap sizes below (iconRing 70, its own 20/24 gaps, titles 20px,
  // value 16px) are her literal spec from a 184px reference card (2026-10-01)
  // - but the card itself is screen-width-derived, not a fixed 184, and on
  // most real phones that comes out smaller (168-187px range). Kept as
  // literal numbers, the content didn't shrink with the card and started
  // overflowing it (her catch, 2026-10-09, against her own reference PNG) -
  // same class of bug as FocusCard/MoonSunCard/QuoteCard earlier in this
  // project, same fix: scale everything inside off the card's real size
  // relative to that 184px reference, same pattern those components use.
  const cardScale = cardWidth / 184;
  // Same fix as Home/Care (2026-10-01): a fixed, non-scrolling layout here
  // left whatever empty space the device's actual height happened to leave
  // below the grid, growing or shrinking with the screen instead of landing
  // at a consistent, intentional distance from the bar - wrapping in a
  // ScrollView with the same bar-height-aware bottom padding those two
  // screens use keeps that gap the same everywhere, this screen included.
  const bottomBarHeight = BAR_VIEWBOX_H * (Math.min(screenWidth, BAR_VIEWBOX_W) / BAR_VIEWBOX_W);
  const scrollBottomPadding = bottomBarHeight + insets.bottom + 60;

  return (
    <Animated.View style={styles.container} entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}>
      <StarsBackground width={screenWidth} height={screenHeight} />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 40, paddingHorizontal: 20, paddingBottom: scrollBottomPadding }}
        showsVerticalScrollIndicator={false}
      >
        {/* 2026-12-19 (audit finding - SvgText ignores the OS "larger text"
            setting entirely, see GradientHeading.tsx): this used to be a
            single-line, fixed-size SvgText, centered with x="50%" +
            textAnchor="middle" regardless of how wide the text actually
            was. "Аналитика" fits comfortably at the normal font scale, but
            a Chromium screenshot at a strongly simulated larger fontScale
            (2.3x, an accessibility-range size) showed it clipped on *both*
            edges once the literal fontSize grew without the container
            ever re-checking whether it still fit. Shares Home's/Care's own
            measure-and-wrap technique now via GradientHeading, so it wraps
            to 2 lines rather than overflowing if a translation or a very
            large font scale ever makes it too wide for one. */}
        <GradientHeading
          text={t('analytics.title')}
          fontSize={32}
          fontFamily={fontFamily.bold}
          align="center"
          width="100%"
          gradientId="analyticsTitleGrad"
          gradientDirection="horizontal"
        />

        <View style={styles.grid}>
          {STATS.map((s) => (
            <Pressable
              key={s.titleKey}
              disabled={!s.available}
              onPress={() => navigation.navigate('Biorhythms')}
              style={({ pressed }) => [
                styles.card,
                { width: cardWidth, height: cardWidth },
                !s.available && styles.cardUnavailable,
                // Same press feedback as Care's own vertical cards
                // (MiniRitualTile: violet border + slight scale-down), not
                // a background tint - her ask, 2026-10-09.
                s.available && pressed && styles.cardPressed,
              ]}
            >
              {/* Real --card-fill-sm port (same recipe MiniRitualTile/
                  MoonSunCard already use), not the flat cardFillSmFallback
                  color - her catch, 2026-10-09: "сделай карточку визуально
                  как в ките, а то сейчас она плоская". */}
              <Svg width={cardWidth} height={cardWidth} style={StyleSheet.absoluteFill}>
                <Defs>
                  <RadialGradient id={`analyticsFill-${s.titleKey}`} cx="50%" cy="50%" r="70.7%">
                    <Stop offset="0" stopColor="#000000" stopOpacity={0.1} />
                    <Stop offset="0.212" stopColor="#000000" stopOpacity={0.1} />
                    <Stop offset="1" stopColor={colors.violet300} stopOpacity={0.2} />
                  </RadialGradient>
                </Defs>
                <Rect x={0} y={0} width={cardWidth} height={cardWidth} fill={`url(#analyticsFill-${s.titleKey})`} />
              </Svg>
              <View style={styles.whiteWash} pointerEvents="none" />

              {/* Icon pinned 24px from the card's top, text block pinned
                  24px from its bottom (her spec, 2026-10-09: "от иконки до
                  верха... и от текста до низа тоже 24") - `space-between`
                  across exactly these 2 groups (not 3 separate children)
                  keeps the icon-to-title (20px) and title-to-value (6px)
                  gaps fixed while only the slack between the two groups
                  flexes, instead of `space-between` spreading all 3 apart. */}
              <View style={[styles.cardInner, { paddingTop: 24 * cardScale, paddingBottom: 24 * cardScale }]}>
                <View
                  style={[
                    styles.iconRing,
                    { width: 70 * cardScale, height: 70 * cardScale, borderRadius: 35 * cardScale },
                  ]}
                >
                  <GradientIcon name={s.icon} size={32 * cardScale} />
                </View>
                <View style={styles.cardTextBlock}>
                  <Text style={[styles.cardTitle, { fontSize: 20 * cardScale }]}>{t(s.titleKey)}</Text>
                  {/* "Биоритмы" (the one real card) reads the actual profile
                      instead of `s.valueKey`'s static string - плана секция
                      I. No birth date yet -> the same honest "—" ghost
                      BiorhythmChart/ResourceRing already use elsewhere, not
                      a fabricated percentage. The other 5 "Скоро" cards keep
                      their fixed decorative valueKey text unchanged. */}
                  <Text
                    style={[
                      styles.cardValue,
                      { fontSize: 16 * cardScale, marginTop: 6 * cardScale },
                      s.titleKey === 'analytics.biorhythmsTitle' && biorhythmValue === null && styles.cardValueGhost,
                    ]}
                  >
                    {s.titleKey === 'analytics.biorhythmsTitle'
                      ? biorhythmValue === null
                        ? '—'
                        : t('analytics.biorhythmsValue', { value: biorhythmValue })
                      : t(s.valueKey!)}
                  </Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg0,
  },
  grid: {
    marginTop: 32,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  // No backgroundColor/padding here any more - the real gradient fill
  // (Svg+whiteWash, see call site) are absolute-fill direct children that
  // need to span the card's *full* bounds uncropped by padding; the actual
  // content padding lives on `cardInner` below. `overflow: 'hidden'` clips
  // the gradient Svg's own sharp corners to the card's rounded ones.
  card: {
    borderRadius: radius.card,
    overflow: 'hidden',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  // Same press idiom as Care's own vertical cards (MiniRitualTile) - her
  // ask, 2026-10-09: violet border + slight scale-down, not a white tint.
  cardPressed: {
    borderColor: colors.borderVioletFlat,
    transform: [{ scale: 0.98 }],
  },
  whiteWash: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  // Top-anchored icon / bottom-anchored text block, not centered - her
  // literal spec, 2026-10-01/10-09: "от круга до верха 24 пикселя... от
  // текста до низа тоже 24" (the 24s themselves are applied via
  // `cardScale` at the call site). `space-between` across exactly these 2
  // children keeps the 20px icon-to-title and 6px title-to-value gaps
  // fixed (both live on cardTextBlock/cardValue below) while only the
  // slack between the two groups flexes.
  cardInner: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardUnavailable: {
    opacity: 0.55,
  },
  iconRing: {
    borderWidth: 1,
    borderColor: colors.violet300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextBlock: {
    alignItems: 'center',
  },
  cardTitle: {
    fontFamily: fontFamily.semiBold,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  cardValue: {
    fontFamily: fontFamily.regular,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
  },
  // Same ghost dimming ResourceRing/BiorhythmChart already use for "no real
  // number yet" - distinct from `cardUnavailable` (opacity on the whole
  // card), since this card itself stays tappable even with no birth date
  // yet (tapping it is exactly how you'd reach the screen that explains
  // why it's empty and invites you to add one).
  cardValueGhost: {
    color: colors.textDisabled,
  },
});
