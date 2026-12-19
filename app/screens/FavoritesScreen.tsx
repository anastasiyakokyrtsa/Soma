import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, radius, type } from '../theme';
import { StarsBackground } from '../components/StarsBackground';
import { BackIcon } from '../components/icons/BackIcon';
import { BookmarkIcon } from '../components/icons/BookmarkIcon';
import { GradientIcon, type GradientIconName } from '../components/icons/GradientIcon';
import { MEDITATIONS } from '../content/meditations';
import { STORIES } from '../content/stories';
import { BREATHING_PRACTICES } from '../content/breathing';
import { AMBIENT_TRACKS } from '../content/ambientSounds';
import {
  getFavorites,
  subscribeFavorites,
  toggleFavorite,
  makeFavoriteId,
  type FavoriteId,
} from '../lib/favorites';
import { useT } from '../i18n/useT';
import { useLanguage } from '../i18n/LanguageContext';

type FavoriteRow = {
  id: FavoriteId;
  icon: GradientIconName;
  title: string;
  meta: string;
  onPress: () => void;
};

// ADR 002 section 8 / specs/001 section 9 ("Favorites") - Care's "Избранное"
// entry point (last chip in the practice-chip row, CareScreen.tsx). Same
// list-card shape MeditationListScreen/StoriesListScreen already use (icon
// ring left, title/duration/description right, bookmark top-right with its
// own tap area) - but one mixed list across practice types, new items first
// (favorites.ts unshifts on add, see its own comment), not grouped back
// into categories: "в этом весь смысл избранного - убрать категории,
// оставить только то, что человек сам выбрал."
export function FavoritesScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const t = useT();
  const { language } = useLanguage();

  // Same re-render-on-change need as every other screen that reads a
  // write-through module's getters directly (Home/Care/Profile) - adding/
  // removing a favorite from this screen's own bookmark buttons, or from a
  // practice screen reached from here and then backed out of, must show up
  // immediately, not after some unrelated re-render.
  const [, forceRerender] = useState(0);
  useEffect(() => subscribeFavorites(() => forceRerender((n) => n + 1)), []);

  const favoriteIds = getFavorites();

  const rows: FavoriteRow[] = favoriteIds
    .map((id): FavoriteRow | null => {
      const [kind, rest] = id.split(':') as [string, string];
      if (kind === 'meditation') {
        const m = MEDITATIONS.find((m) => m.id === rest);
        if (!m) return null;
        return {
          id,
          icon: m.icon,
          title: m.title[language],
          meta: m.duration[language],
          onPress: () => navigation.navigate('MeditationInfo', { id: m.id }),
        };
      }
      if (kind === 'story') {
        const s = STORIES.find((s) => s.id === rest);
        if (!s) return null;
        return {
          id,
          icon: s.icon,
          title: s.title[language],
          meta: s.readTime[language],
          onPress: () => navigation.navigate('StoryReader', { id: s.id }),
        };
      }
      if (kind === 'breathing') {
        const b = BREATHING_PRACTICES.find((b) => b.id === rest);
        if (!b) return null;
        return {
          id,
          icon: b.icon,
          title: b.title[language],
          meta: b.duration[language],
          onPress: () => navigation.navigate('BreathingInfo', { id: b.id }),
        };
      }
      if (kind === 'ambient') {
        const track = AMBIENT_TRACKS.find((track) => track.id === rest);
        if (!track) return null;
        return {
          id,
          icon: track.icon,
          title: track.title[language],
          meta: t('ambient.loopLabel'),
          onPress: () => navigation.navigate('AmbientPlayer', { id: track.id }),
        };
      }
      // Stale id (content removed since it was saved) - drop it from the
      // list rather than render a broken row; nothing to clean up in
      // storage for this, it's just filtered out of what's rendered.
      return null;
    })
    .filter((row): row is FavoriteRow => row !== null);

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
          <Text style={styles.title}>{t('favorites.listTitle')}</Text>
          <Text style={styles.subtitle}>{t('favorites.listSubtitle')}</Text>
        </View>

        {rows.length === 0 ? (
          // specs/001 section 9's explicit tone rule - a neutral invitation,
          // not a gap to feel bad about: "Без иконки с перечёркнутым сердцем
          // или виноватящего тона."
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>{t('favorites.emptyTitle')}</Text>
            <Text style={styles.emptySubtitle}>{t('favorites.emptySubtitle')}</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {rows.map((row) => (
              <Pressable key={row.id} style={({ pressed }) => [styles.card, pressed && styles.cardPressed]} onPress={row.onPress}>
                <View style={styles.iconRing}>
                  <GradientIcon name={row.icon} size={28} />
                </View>
                <View style={styles.cardText}>
                  <Text style={styles.cardTitle}>{row.title}</Text>
                  <Text style={styles.cardMeta}>{row.meta}</Text>
                </View>
                {/* Own tap area, separate from the rest of the card -
                    specs/001 section 9: "тап по закладке переключает
                    избранное и не открывает практику." */}
                <Pressable style={styles.bookmarkButton} onPress={() => toggleFavorite(row.id)} hitSlop={8}>
                  <BookmarkIcon size={18} color={colors.violet300} />
                </Pressable>
              </Pressable>
            ))}
          </View>
        )}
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
  cardMeta: {
    marginTop: 2,
    fontFamily: fontFamily.medium,
    fontSize: 13,
    color: colors.violet300,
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
  empty: {
    marginTop: 48,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: 18,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    marginTop: 8,
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 15 * 1.4,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
