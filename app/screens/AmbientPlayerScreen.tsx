import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAudioPlayer } from 'expo-audio';
import Animated, {
  FadeIn,
  Easing,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { colors, fontFamily, glow } from '../theme';
import { BackIcon } from '../components/icons/BackIcon';
import { BookmarkIcon } from '../components/icons/BookmarkIcon';
import { GradientIcon } from '../components/icons/GradientIcon';
import { PauseIcon } from '../components/icons/PauseIcon';
import { PlayIcon } from '../components/icons/PlayIcon';
import { StarsBackground } from '../components/StarsBackground';
import { SelectChip } from '../components/SelectChip';
import { AMBIENT_TRACKS, getAmbientTrack } from '../content/ambientSounds';
import { isFavorite, toggleFavorite, makeFavoriteId, subscribeFavorites } from '../lib/favorites';
import { FEATURE_FAVORITES } from '../lib/featureFlags';
import { useT } from '../i18n/useT';
import { useLanguage } from '../i18n/LanguageContext';

const CIRCLE_SIZE = 220;
// Sleep-timer durations - her explicit ask, 2026-12-19 ("таймер сна
// наверное нужен"), no specific minute list on record, so this uses the
// category's own obvious round numbers (a short nap-length option up to a
// full-night option) rather than inventing something narrower or wider.
const SLEEP_TIMER_OPTIONS = [15, 30, 45, 60];

function formatMMSS(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

// Same "slow breathing pulse via a plain Reanimated transform loop, no
// Skia" recipe as MeditationSessionScreen's own local PulsingCircle (Skia
// confirmed broken in this Expo Go SDK - see
// memory/project_skia_reanimated_bridge.md) - duplicated locally rather
// than extracted, same as that screen's own choice, since this is the 2nd
// copy, not yet a 3rd-plus pattern worth promoting to a shared component.
function PulsingCircle({ icon }: { icon: Parameters<typeof GradientIcon>[0]['name'] }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(withSequence(withTiming(1.04, { duration: 2600 }), withTiming(1, { duration: 2600 })), -1, false);
  }, [scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[styles.circle, style]}>
      <View style={styles.halo} />
      <GradientIcon name={icon} size={88} />
    </Animated.View>
  );
}

// Loop player for one nature-sound/calming-music track - pushed straight
// from AmbientListScreen (no Info screen first, her explicit decision
// 2026-12-19). Deliberately NOT a copy of MeditationSessionScreen/
// StoryReaderScreen's own session shape:
// - no timed-reveal text (there's no script to pace against - see
//   docs/state/research/analytics-care-content-gaps-2026-12-19.md section 2);
// - no fixed total/progress bar, no auto-advance, no Complete screen - this
//   is a loop with no designed end, not a timed practice with an arc. Stop
//   is just leaving the screen (back button) or pausing; there's nothing to
//   congratulate.
// - a sleep timer instead (pick a duration, auto-stops playback once it
//   elapses) - the one new control this category actually needs that
//   Meditation/Breathing don't.
export function AmbientPlayerScreen({ navigation, route }: any) {
  const insets = useSafeAreaInsets();
  const { height: screenHeight, width: screenWidth } = useWindowDimensions();
  const t = useT();
  const { language } = useLanguage();
  const id = route?.params?.id;
  const track = getAmbientTrack(id) ?? AMBIENT_TRACKS[0];

  const favId = makeFavoriteId('ambient', track.id);
  const [, forceRerender] = useState(0);
  useEffect(() => subscribeFavorites(() => forceRerender((n) => n + 1)), []);
  const saved = isFavorite(favId);

  const [paused, setPaused] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  // `null` = off. A number = minutes picked; counts down in
  // `sleepSecondsRemaining` while playing, independent of `elapsedSeconds`
  // (elapsed never resets/pauses the countdown's own clock, and vice versa).
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const [sleepSecondsRemaining, setSleepSecondsRemaining] = useState<number | null>(null);

  const player = useAudioPlayer(track.soundSource);
  useEffect(() => {
    if (!track.soundSource) return;
    player.loop = true;
  }, [player, track.soundSource]);
  useEffect(() => {
    if (!track.soundSource) return;
    if (!paused) player.play();
    else player.pause();
  }, [paused, player, track.soundSource]);

  // One shared 1s tick for both the elapsed readout and the sleep-timer
  // countdown, only while actually playing - pausing (manually, or once the
  // sleep timer itself fires) freezes both instead of letting either drift
  // on while the sound is silent.
  useEffect(() => {
    if (paused) return;
    const interval = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      setSleepSecondsRemaining((prev) => (prev === null ? null : Math.max(0, prev - 1)));
    }, 1000);
    return () => clearInterval(interval);
  }, [paused]);

  // Fires once the countdown reaches 0 - auto-stop, not auto-navigate (no
  // Complete screen exists for this category, see header comment): just
  // pause playback and clear the timer selection back to "off".
  useEffect(() => {
    if (sleepTimerMinutes === null || sleepSecondsRemaining !== 0) return;
    setPaused(true);
    setSleepTimerMinutes(null);
    setSleepSecondsRemaining(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sleepSecondsRemaining]);

  function selectSleepTimer(minutes: number | null) {
    setSleepTimerMinutes(minutes);
    setSleepSecondsRemaining(minutes === null ? null : minutes * 60);
  }

  return (
    <Animated.View style={styles.container} entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}>
      <StarsBackground width={screenWidth} height={screenHeight} />
      <Pressable style={[styles.backButton, { top: insets.top + 16 }]} onPress={() => navigation.goBack()} hitSlop={8}>
        <BackIcon />
      </Pressable>
      {FEATURE_FAVORITES ? (
        <Pressable
          style={[styles.bookmarkButton, { top: insets.top + 16 }, saved && styles.bookmarkButtonActive]}
          onPress={() => toggleFavorite(favId)}
          hitSlop={8}
        >
          <BookmarkIcon size={18} color={saved ? colors.bg0 : colors.violet400} />
        </Pressable>
      ) : null}

      <View style={[styles.circleWrap, { marginTop: insets.top + 96 }]}>
        <PulsingCircle icon={track.icon} />
      </View>
      <Text style={styles.trackTitle}>{track.title[language]}</Text>
      <Text style={styles.loopLabel}>{t('ambient.loopLabel')}</Text>

      <View style={{ flex: 1 }} />

      <View style={[styles.bottom, { marginBottom: insets.bottom + 24 }]}>
        <Text style={styles.timeLabel}>{formatMMSS(elapsedSeconds)}</Text>
        <Pressable style={styles.fab} onPress={() => setPaused((v) => !v)} hitSlop={8}>
          {paused ? <PlayIcon size={22} color={colors.bg0} /> : <PauseIcon size={22} color={colors.bg0} />}
        </Pressable>

        <View style={styles.sleepTimerBlock}>
          <Text style={styles.sleepTimerLabel}>{t('ambient.sleepTimerLabel')}</Text>
          <View style={styles.sleepTimerRow}>
            <SelectChip label={t('ambient.sleepTimerOff')} selected={sleepTimerMinutes === null} onPress={() => selectSleepTimer(null)} />
            {SLEEP_TIMER_OPTIONS.map((minutes) => (
              <SelectChip
                key={minutes}
                label={t('ambient.sleepTimerMinutes', { n: minutes })}
                selected={sleepTimerMinutes === minutes}
                onPress={() => selectSleepTimer(minutes)}
              />
            ))}
          </View>
          {sleepTimerMinutes !== null && sleepSecondsRemaining !== null ? (
            <Text style={styles.sleepTimerCaption}>
              {t('ambient.sleepTimerActiveCaption', { n: Math.ceil(sleepSecondsRemaining / 60) })}
            </Text>
          ) : null}
        </View>
      </View>
    </Animated.View>
  );
}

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
  // Same outline-button recipe as BreathingSessionScreen/MeditationInfoScreen's
  // own bookmark control.
  bookmarkButton: {
    position: 'absolute',
    right: 16,
    zIndex: 1,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.violet400,
    backgroundColor: colors.bg0,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 0px 12px rgba(139,124,246,0.5)',
  },
  bookmarkButtonActive: {
    backgroundColor: colors.violet400,
  },
  circleWrap: {
    alignItems: 'center',
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: 'rgba(139,124,246,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    boxShadow:
      '0px 0px 50px 12px rgba(139,124,246,0.16), 0px 0px 90px 26px rgba(255,198,241,0.07), inset 0px 0px 60px 22px rgba(139,124,246,0.18), inset 0px 0px 32px 8px rgba(255,198,241,0.12)',
  },
  trackTitle: {
    marginTop: 24,
    textAlign: 'center',
    fontFamily: fontFamily.bold,
    fontSize: 22,
    color: colors.textPrimary,
  },
  loopLabel: {
    marginTop: 6,
    textAlign: 'center',
    fontFamily: fontFamily.medium,
    fontSize: 14,
    color: colors.textSecondary,
  },
  bottom: {
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 16,
  },
  timeLabel: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    color: colors.textSecondary,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.violet400,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 0px ${glow.btn.blur}px ${glow.btn.color}`,
  },
  sleepTimerBlock: {
    marginTop: 8,
    width: '100%',
    alignItems: 'center',
  },
  sleepTimerLabel: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    color: colors.textSecondary,
  },
  sleepTimerRow: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  sleepTimerCaption: {
    marginTop: 10,
    textAlign: 'center',
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: colors.textSecondary,
  },
});
