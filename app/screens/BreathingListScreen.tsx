import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, radius, type } from '../theme';
import { StarsBackground } from '../components/StarsBackground';
import { BackIcon } from '../components/icons/BackIcon';
import { BookmarkIcon } from '../components/icons/BookmarkIcon';
import { GradientIcon } from '../components/icons/GradientIcon';
import { BREATHING_PRACTICES } from '../content/breathing';
import { isFavorite, toggleFavorite, makeFavoriteId, subscribeFavorites } from '../lib/favorites';
import { FEATURE_FAVORITES } from '../lib/featureFlags';
import { useT } from '../i18n/useT';
import { useLanguage } from '../i18n/LanguageContext';

// Picker for Care's "Дыхание" Mini Ritual Tile/chip - content/breathing.ts
// going from a single hardcoded practice to a real array (owner-approved,
// 2026-12-19) means there's finally something to pick from. Same card-list
// recipe as MeditationListScreen (icon ring left, title/duration/
// description right, bookmark top-right with its own tap area) rather than
// a new layout - this is the same kind of "plain list of a few practices"
// screen, just for breathing.
export function BreathingListScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const t = useT();
  const { language } = useLanguage();

  // Same re-render-on-change need as MeditationListScreen's own effect - a
  // bookmark toggle here, or on the info/session screen for the same
  // practice, must show up immediately on this list too.
  const [, forceRerender] = useState(0);
  useEffect(() => subscribeFavorites(() => forceRerender((n) => n + 1)), []);

  return (
    <Animated.View style={styles.container} entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}>
      <StarsBackground width={screenWidth} height={screenHeight} />
      <Pressable style={[styles.backButton, { top: insets.top + 16 }]} onPress={() => navigation.goBack()} hitSlop={8}>
        <BackIcon />
      </Pressable>

      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 64, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{t('breathing.listTitle')}</Text>
          <Text style={styles.subtitle}>{t('breathing.listSubtitle')}</Text>
        </View>

        <View style={styles.list}>
          {BREATHING_PRACTICES.map((p) => {
            const favId = makeFavoriteId('breathing', p.id);
            const saved = isFavorite(favId);
            return (
              <Pressable
                key={p.id}
                style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
                onPress={() => navigation.navigate('BreathingInfo', { id: p.id })}
              >
                <View style={styles.iconRing}>
                  <GradientIcon name={p.icon} size={28} />
                </View>
                <View style={styles.cardText}>
                  <Text style={styles.cardTitle}>{p.title[language]}</Text>
                  <Text style={styles.cardDuration}>{p.duration[language]}</Text>
                  <Text style={styles.cardDescription}>{p.description[language]}</Text>
                </View>
                {/* Own tap area, separate from the rest of the card -
                    specs/001 section 9: "тап по закладке переключает
                    избранное и не открывает практику." */}
                {FEATURE_FAVORITES ? (
                  <Pressable style={styles.bookmarkButton} onPress={() => toggleFavorite(favId)} hitSlop={8}>
                    <BookmarkIcon size={18} color={saved ? colors.violet300 : colors.textSecondary} />
                  </Pressable>
                ) : null}
              </Pressable>
            );
          })}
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
  backButton: {
    position: 'absolute',
    left: 16,
    zIndex: 1,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    paddingHorizontal: 20,
  },
  title: {
    fontFamily: type.listTitle.fontFamily,
    fontSize: type.listTitle.fontSize,
    lineHeight: type.listTitle.lineHeight,
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: 8,
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 16 * 1.4,
    color: 'rgba(255,255,255,0.75)',
  },
  list: {
    marginTop: 32,
    paddingHorizontal: 20,
    gap: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    padding: 20,
    paddingRight: 56,
    borderRadius: radius.card,
    backgroundColor: colors.cardFillFallback,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  bookmarkButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardPressed: {
    borderColor: colors.violet300,
    transform: [{ scale: 0.98 }],
  },
  iconRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.violet300,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  cardDuration: {
    marginTop: 2,
    fontFamily: fontFamily.medium,
    fontSize: 13,
    color: colors.violet300,
  },
  cardDescription: {
    marginTop: 8,
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 14 * 1.4,
    color: colors.textSecondary,
  },
});
