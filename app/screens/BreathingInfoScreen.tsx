import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, radius, glow } from '../theme';
import { BreathingOrb, ORB_TOP_OFFSET } from '../components/BreathingOrb';
import { CloseIcon } from '../components/icons/CloseIcon';
import { BookmarkIcon } from '../components/icons/BookmarkIcon';
import { StarsBackground } from '../components/StarsBackground';
import { BREATHING_PRACTICES } from '../content/breathing';
import { isFavorite, toggleFavorite, makeFavoriteId, subscribeFavorites } from '../lib/favorites';
import { FEATURE_FAVORITES } from '../lib/featureFlags';
import { useT } from '../i18n/useT';
import { useLanguage } from '../i18n/LanguageContext';

// WF 25 "Breathing session - Info" - now one of 3 practices reached from
// BreathingListScreen's picker (was the "Дыхание" Mini Ritual Tile's sole,
// direct destination back when the app had only ever one practice - see
// content/breathing.ts's own history note). Navigates by `{ id }` now,
// same lookup-by-id shape as MeditationInfoScreen, not the old `{ title,
// durationLabel, description }` trio of route params. Orb is BreathingOrb's
// calm, non-running preview (level A, static title) - the same glowing
// component the active session uses, just at rest, so the two screens read
// as one continuous object rather than a flat placeholder swapping for a
// "real" one once the session starts.
export function BreathingInfoScreen({ navigation, route }: any) {
  const insets = useSafeAreaInsets();
  const { height: screenHeight, width: screenWidth } = useWindowDimensions();
  const t = useT();
  const { language } = useLanguage();
  const id = route?.params?.id;
  const practice = BREATHING_PRACTICES.find((p) => p.id === id) ?? BREATHING_PRACTICES[0];

  // ADR 002 section 8 / specs/001 section 9 ("Favorites") - the gap the ADR
  // flagged (breathing had no stable id at all) closed via content/
  // breathing.ts's per-practice ids. Same "also on the practice's own info
  // screen, not only in a list" rule as MeditationInfoScreen.
  const favId = makeFavoriteId('breathing', practice.id);
  const [, forceRerender] = useState(0);
  useEffect(() => subscribeFavorites(() => forceRerender((n) => n + 1)), []);
  const saved = isFavorite(favId);

  return (
    // Единый fade-in вход по всему приложению (2026-09-06: "на всех
    // экранах должен быть такой переход для единообразия") - см. HomeScreen.
    <Animated.View style={styles.container} entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}>
      <StarsBackground width={screenWidth} height={screenHeight} />
      <Pressable style={[styles.closeButton, { top: insets.top + 16 }]} onPress={() => navigation.goBack()} hitSlop={8}>
        <CloseIcon />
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

      {/* Fixed offset from the top, not centered in the leftover flex space
          above the card - centering made the orb sit higher here than on
          the Session screen (that screen has much less content below it,
          so "centered in what's left" landed at a different Y). A spacer
          below absorbs whatever room remains so the card still docks flush
          to the bottom regardless of screen height. */}
      <View style={[styles.orbWrap, { marginTop: insets.top + ORB_TOP_OFFSET }]}>
        <BreathingOrb practice={practice} running={false} wrapSize={300} />
      </View>
      <View style={{ flex: 1 }} />

      <View style={[styles.card, { paddingBottom: insets.bottom + 24 }]}>
        <Text style={styles.title}>{practice.title[language]}</Text>
        <Text style={styles.duration}>{practice.duration[language]}</Text>
        <Text style={styles.description}>{practice.description[language]}</Text>
        {practice.hasSafetyNote ? <Text style={styles.safetyNote}>{t('breathing.safetyNote')}</Text> : null}

        {/* Only the 2 newer practices have real, source-backed grounding -
            box breathing's info screen never had this box and keeps not
            having one (practice.whyItHelps is undefined for it). Same
            recipe/copy as MeditationInfoScreen's own whyBox. */}
        {practice.whyItHelps ? (
          <View style={styles.whyBox}>
            <Text style={styles.whyLabel}>{t('practices.whyItHelpsLabel')}</Text>
            <Text style={styles.whyText}>{practice.whyItHelps[language]}</Text>
          </View>
        ) : null}

        <Pressable
          style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
          onPress={() => navigation.navigate('BreathingSession', { id: practice.id })}
        >
          <Text style={styles.ctaLabel}>{t('breathing.startButton')}</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg0,
  },
  closeButton: {
    position: 'absolute',
    left: 16,
    zIndex: 1,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Same outline-button recipe as BreathingSessionScreen's own bookmark
  // control (её явный spec 2026-08-28).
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
  orbWrap: {
    alignItems: 'center',
  },
  // Rounded-top sheet, flush to the bottom edge - same card-fill family
  // used everywhere else in the app, just with only the top two corners
  // rounded (a bottom sheet, not a floating card).
  card: {
    backgroundColor: colors.cardFillFallback,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderBottomWidth: 0,
    paddingHorizontal: 24,
    paddingTop: 32,
    alignItems: 'center',
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: 24,
    lineHeight: 24 * 1.2,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  duration: {
    marginTop: 8,
    fontFamily: fontFamily.medium,
    fontSize: 16,
    color: colors.textSecondary,
  },
  description: {
    marginTop: 20,
    fontFamily: fontFamily.regular,
    fontSize: 18,
    lineHeight: 18 * 1.4,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
  },
  // One calm caveat line, not a clinical warning box — smaller/dimmer than
  // the main description, same textSecondary tone used for ghost/footnote
  // copy elsewhere (feedback_rn_app_ui_defaults' 2-tier secondary-text rule).
  safetyNote: {
    marginTop: 12,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 13 * 1.4,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  // Same recipe as MeditationInfoScreen's own whyBox.
  whyBox: {
    marginTop: 20,
    width: '100%',
    padding: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  whyLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 13,
    color: colors.violet300,
  },
  whyText: {
    marginTop: 6,
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 14 * 1.4,
    color: colors.textSecondary,
  },
  cta: {
    marginTop: 32,
    width: '100%',
    height: 60,
    borderRadius: radius.md,
    backgroundColor: colors.violet400,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 0px ${glow.btn.blur}px ${glow.btn.color}`,
  },
  // Standing rule for every primary CTA in this app (feedback_rn_app_ui_defaults) -
  // was missing here entirely, her explicit catch, 2026-08-27: "забыл кнопке
  // добавить состояние pressed".
  ctaPressed: {
    backgroundColor: colors.violet300,
    boxShadow: `0px 0px 15px ${colors.violet300}`,
    transform: [{ scale: 0.97 }],
  },
  ctaLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 18,
    color: colors.bg0,
  },
});
