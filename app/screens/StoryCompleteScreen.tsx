import { View, Text, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, radius, glow } from '../theme';
import { BackIcon } from '../components/icons/BackIcon';
import { MoonIcon } from '../components/icons/MoonIcon';
import { StarsBackground } from '../components/StarsBackground';
import { useT } from '../i18n/useT';

// Completion screen for a bedtime story - same structural recipe as
// BreathingCompleteScreen/MeditationCompleteScreen (halo + glyph + title +
// CTA, her own established "a practice just ended" shape), not a new
// pattern - StoryReaderScreen's own `finished` flag from useTimedReveal
// used to go nowhere once the last sentence revealed (plan-full-completion
// section E/K). Visually re-themed for "settling into sleep" rather than
// reusing the checkmark verbatim: a crescent moon glyph (MoonIcon, same
// "night" motif MoonSunCard already uses elsewhere in the app) instead of
// CheckmarkIcon, and a dimmer/cooler halo tint than the daytime
// Breathing/Meditation version. No gamification (no "you've read N
// stories" count) - her decision #8 still stands - just a calm close and a
// way back to the list.
export function StoryCompleteScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { height: screenHeight, width: screenWidth } = useWindowDimensions();
  const t = useT();

  return (
    <Animated.View style={styles.container} entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}>
      <StarsBackground width={screenWidth} height={screenHeight} />
      <Pressable style={[styles.backButton, { top: insets.top + 16 }]} onPress={() => navigation.goBack()} hitSlop={8}>
        <BackIcon />
      </Pressable>

      <View style={styles.center}>
        <View style={styles.circle}>
          <View style={styles.halo} />
          <MoonIcon size={56} color={colors.violet400} glow />
        </View>
        <Text style={styles.title}>{t('practices.storyCompleteTitle')}</Text>
      </View>

      <Pressable
        style={({ pressed }) => [styles.cta, { marginBottom: insets.bottom + 40 }, pressed && styles.ctaPressed]}
        onPress={() => navigation.navigate('StoriesList')}
      >
        <Text style={styles.ctaLabel}>{t('practices.storyCompleteButton')}</Text>
      </Pressable>
    </Animated.View>
  );
}

const CIRCLE_SIZE = 220;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg0,
  },
  backButton: {
    position: 'absolute',
    left: 16,
    zIndex: 1,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: 'rgba(139,124,246,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Dimmer than Breathing/Meditation's own halo (no pink highlight layer,
  // lower opacity on the violet glow) - a bedtime close reads as settling
  // down, not as the same bright "achievement" glow a daytime practice
  // gets.
  halo: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    boxShadow:
      '0px 0px 50px 12px rgba(139,124,246,0.12), inset 0px 0px 60px 22px rgba(139,124,246,0.14)',
  },
  title: {
    marginTop: 32,
    fontFamily: fontFamily.semiBold,
    fontSize: 22,
    lineHeight: 22 * 1.3,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  cta: {
    marginHorizontal: 16,
    height: 60,
    borderRadius: radius.md,
    backgroundColor: colors.violet400,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 0px ${glow.btn.blur}px ${glow.btn.color}`,
  },
  ctaPressed: {
    backgroundColor: colors.violet300,
    boxShadow: `0px 0px 15px ${colors.violet300}`,
    transform: [{ scale: 0.97 }],
  },
  ctaLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    color: colors.bg0,
  },
});
