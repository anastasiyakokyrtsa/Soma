import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, radius, type } from '../theme';
import { StarsBackground } from '../components/StarsBackground';
import { BackIcon } from '../components/icons/BackIcon';
import { BookmarkIcon } from '../components/icons/BookmarkIcon';
import { GradientIcon } from '../components/icons/GradientIcon';
import { getAmbientTracksByCategory, type AmbientCategory } from '../content/ambientSounds';
import { isFavorite, toggleFavorite, makeFavoriteId, subscribeFavorites } from '../lib/favorites';
import { FEATURE_FAVORITES } from '../lib/featureFlags';
import { useT } from '../i18n/useT';
import { useLanguage } from '../i18n/LanguageContext';

// Pushed from Care's "Звуки природы"/"Успокаивающая музыка" tile+chip
// (CareScreen.tsx) - one shared, parametrized screen for both categories
// (route param `category`), the same "one screen, a param picks the
// content" shape TeaCeremonyScreen already uses for its 4 categories,
// rather than 2 near-duplicate screen files for what's structurally one
// list. Same plain icon-ring card list as MeditationListScreen/
// StoriesListScreen.
//
// No tap-through Info screen (her explicit decision, 2026-12-19 - "Нет
// экран инфо не нужен"): a card here goes straight into the player, not a
// why-it-helps screen first - a plain ambient loop doesn't need the same
// justification step a guided practice does.
export function AmbientListScreen({ navigation, route }: any) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const t = useT();
  const { language } = useLanguage();
  const category: AmbientCategory = route?.params?.category === 'music' ? 'music' : 'nature';
  const tracks = getAmbientTracksByCategory(category);
  const titleKey = category === 'music' ? 'ambient.musicListTitle' : 'ambient.natureListTitle';
  const subtitleKey = category === 'music' ? 'ambient.musicListSubtitle' : 'ambient.natureListSubtitle';

  // ADR 002 section 8 / specs/001 section 9 ("Favorites") - same
  // subscribe-and-rerender need as MeditationListScreen/StoriesListScreen.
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
          <Text style={styles.title}>{t(titleKey)}</Text>
          <Text style={styles.subtitle}>{t(subtitleKey)}</Text>
        </View>

        <View style={styles.list}>
          {tracks.map((track) => {
            const favId = makeFavoriteId('ambient', track.id);
            const saved = isFavorite(favId);
            return (
              <Pressable
                key={track.id}
                style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
                onPress={() => navigation.navigate('AmbientPlayer', { id: track.id })}
              >
                <View style={styles.iconRing}>
                  <GradientIcon name={track.icon} size={28} />
                </View>
                <View style={styles.cardText}>
                  <Text style={styles.cardTitle}>{track.title[language]}</Text>
                  <Text style={styles.cardDuration}>{t('ambient.loopLabel')}</Text>
                </View>
                {/* Own tap area, separate from the rest of the card - same
                    "bookmark tap toggles, doesn't open the practice"
                    contract as the other practice lists. */}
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
});
