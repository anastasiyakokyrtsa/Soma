import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily } from '../theme';
import { StarsBackground } from '../components/StarsBackground';
import { ArticleLinkRow } from '../components/ArticleLinkRow';
import { useT } from '../i18n/useT';

// Plan-full-completion-2026-12-18 section B/H - Care's "Посмотреть все
// статьи" link (CareScreen.tsx) used to be a bare Pressable with no
// onPress, even though the visible underline promises a real destination.
// Only 3 articles exist today, so this is a deliberately minimal list
// screen (not a second content system) - same 3 ArticleLinkRow entries
// Care's own "О теле и ритмах" section already renders, same destinations,
// just all of them in one place for the "see everything" ask. Header
// mirrors BiorhythmsScreen's own back-link + title pattern (the simplest
// "pushed sub-screen" chrome already established in this app), not the
// swipeable ArticleReaderScreen chrome those 3 destinations use once
// opened.
export function ArticlesListScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const t = useT();

  return (
    <Animated.View style={styles.container} entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}>
      <StarsBackground width={screenWidth} height={screenHeight} />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 40 }} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={styles.backRow}>
            <Text style={styles.backLabel}>{t('articlesList.backLink')}</Text>
          </Pressable>

          <Text style={styles.title}>{t('articlesList.title')}</Text>
          <Text style={styles.subtitle}>{t('care.articlesSectionDesc')}</Text>

          <View style={styles.list}>
            <ArticleLinkRow
              icon="water"
              title={t('care.article1Title')}
              subtitle={t('care.article1Subtitle')}
              onPress={() => navigation.navigate('ArticleWater')}
            />
            <ArticleLinkRow
              icon="sun"
              title={t('care.article2Title')}
              subtitle={t('care.article2Subtitle')}
              onPress={() => navigation.navigate('ArticleLight')}
            />
            <ArticleLinkRow
              icon="clock"
              title={t('care.article3Title')}
              subtitle={t('care.article3Subtitle')}
              onPress={() => navigation.navigate('ArticlePauses')}
            />
          </View>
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
  content: {
    paddingHorizontal: 20,
  },
  backRow: {
    alignSelf: 'flex-start',
  },
  backLabel: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    color: colors.textSecondary,
  },
  title: {
    marginTop: 16,
    fontFamily: fontFamily.bold,
    fontSize: 28,
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: 8,
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 16 * 1.3,
    color: colors.textPrimary,
  },
  list: {
    marginTop: 24,
    gap: 12,
  },
});
