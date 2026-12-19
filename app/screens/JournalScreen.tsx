import { useEffect, useState } from 'react';
import { View, Text, Pressable, Image, SectionList, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, glow, radius, spacing, type } from '../theme';
import { StarsBackground } from '../components/StarsBackground';
import { SearchIcon } from '../components/icons/SearchIcon';
import { CloseIcon } from '../components/icons/CloseIcon';
import { BookmarkIcon } from '../components/icons/BookmarkIcon';
import { TextField } from '../components/TextField';
import { useT } from '../i18n/useT';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getJournalEntries,
  getOnThisDayLastYearEntry,
  setJournalEntryFavorite,
  subscribeJournalEntries,
  type JournalEntry,
} from '../lib/journalEntries';
import { formatJournalGroupLabel, formatJournalTime, formatJournalFullDate } from '../lib/journalDateFormat';
import { FEATURE_JOURNAL_ENHANCEMENTS } from '../lib/featureFlags';

// Journal's main screen (spec 001 §9 screen 1 + spec 002 §2.3) - replaces
// MainTabs.tsx's old `PlaceholderScreen`. Two states: empty (first-run
// neutral invite, no search control at all - nothing to search yet) and
// list (grouped-by-day entries, search revealed by tapping the header's
// lupe icon, not shown as a full-size bar by default).
//
// Deliberately NOT showing a mood/tag/score next to any row (spec 001 §9
// screen 2: "без оценки/иконки настроения рядом" - that's what would make
// this read as a second, duplicate history of Analytics' structured data,
// which her ТЗ explicitly says Journal must not be).
function getEntryPreview(text: string): string {
  const firstNonEmptyLine = text.split('\n').map((line) => line.trim()).find((line) => line.length > 0);
  return firstNonEmptyLine ?? text.trim();
}

type Section = { title: string; data: JournalEntry[] };

// Shared by both render paths below (normal list + search results) - one
// row implementation, not two copies of the same favorite-toggle/thumbnail
// logic drifting apart over time.
function JournalRow({
  entry,
  timeLabel,
  onPress,
}: {
  entry: JournalEntry;
  timeLabel: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.rowPressed]} onPress={onPress}>
      {FEATURE_JOURNAL_ENHANCEMENTS && entry.photoUri ? (
        <Image source={{ uri: entry.photoUri }} style={styles.rowThumbnail} />
      ) : null}
      <View style={styles.rowTextBlock}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {getEntryPreview(entry.text)}
        </Text>
        <Text style={styles.rowTime}>{timeLabel}</Text>
      </View>
      {/* Own tap area, same convention as MeditationListScreen's bookmark
          button - toggles favorite, doesn't open the entry. */}
      {FEATURE_JOURNAL_ENHANCEMENTS ? (
        <Pressable
          testID={`journal-row-favorite-${entry.id}`}
          style={styles.rowFavoriteButton}
          onPress={() => setJournalEntryFavorite(entry.id, !entry.favorite)}
          hitSlop={8}
        >
          <BookmarkIcon size={16} color={entry.favorite ? colors.violet300 : colors.textTertiary} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

// Entries already come out of getJournalEntries() newest-first, so same-day
// entries are always contiguous - grouping is a single linear pass, no
// map/sort needed on top of what the store already guarantees.
function groupByDay(entries: JournalEntry[], language: 'ru' | 'en', todayLabel: string, yesterdayLabel: string): Section[] {
  const sections: Section[] = [];
  for (const entry of entries) {
    const label = formatJournalGroupLabel(entry.createdAt, language, todayLabel, yesterdayLabel);
    const last = sections[sections.length - 1];
    if (last && last.title === label) last.data.push(entry);
    else sections.push({ title: label, data: [entry] });
  }
  return sections;
}

export function JournalScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const t = useT();
  const { language } = useLanguage();

  const [, forceRerender] = useState(0);
  useEffect(() => subscribeJournalEntries(() => forceRerender((n) => n + 1)), []);

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  // "Избранное" filter (owner-approved 2026-12-19) - independent of search,
  // not a replacement for it (brief: "alongside the existing full-text
  // search, not replacing it"); applied first, so a search while filtered
  // searches only within the favorited subset.
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const allEntries = getJournalEntries();
  const entries =
    FEATURE_JOURNAL_ENHANCEMENTS && favoritesOnly ? allEntries.filter((entry) => entry.favorite) : allEntries;
  const trimmedQuery = query.trim().toLowerCase();
  const isSearching = searchOpen && trimmedQuery.length > 0;
  const searchResults = isSearching ? entries.filter((entry) => entry.text.toLowerCase().includes(trimmedQuery)) : [];

  // Pure calendar-date match on the full, unfiltered set - a quiet bonus
  // card, not part of the favorites/search views (hidden there so it never
  // reads as "part of" a filtered result set it isn't).
  const onThisDayEntry =
    FEATURE_JOURNAL_ENHANCEMENTS && !isSearching && !favoritesOnly ? getOnThisDayLastYearEntry() : null;

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery('');
  };

  const openEntry = (id: string) => navigation.navigate('JournalEntryView', { id });

  if (allEntries.length === 0) {
    return (
      <Animated.View style={styles.container} entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}>
        <StarsBackground width={screenWidth} height={screenHeight} />
        <View style={[styles.emptyWrap, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
          <Text style={styles.emptyTitle}>{t('journal.emptyTitle')}</Text>
          <Text style={styles.emptySubtitle}>{t('journal.emptySubtitle')}</Text>
          <Pressable
            style={({ pressed }) => [styles.writeButton, pressed && styles.writeButtonPressed]}
            onPress={() => navigation.navigate('JournalEntryEditor')}
          >
            <Text style={styles.writeButtonLabel}>{t('journal.writeButton')}</Text>
          </Pressable>
        </View>
      </Animated.View>
    );
  }

  const headerBlock = (
    <View style={styles.headerBlock}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{t('journal.title')}</Text>
        <View style={styles.headerIcons}>
          {FEATURE_JOURNAL_ENHANCEMENTS && !searchOpen ? (
            <Pressable
              testID="journal-favorites-filter"
              style={[styles.iconButton, favoritesOnly && styles.iconButtonActive]}
              onPress={() => setFavoritesOnly((v) => !v)}
              hitSlop={8}
            >
              <BookmarkIcon size={18} color={favoritesOnly ? colors.bg0 : colors.textPrimary} />
            </Pressable>
          ) : null}
          {!searchOpen ? (
            <Pressable style={styles.iconButton} onPress={() => setSearchOpen(true)} hitSlop={8}>
              <SearchIcon size={20} color={colors.textPrimary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {searchOpen ? (
        <View style={styles.searchRow}>
          <TextField
            label={t('journal.searchPlaceholder')}
            value={query}
            onChangeText={setQuery}
            autoFocus
            style={styles.searchField}
          />
          <Pressable style={styles.iconButton} onPress={closeSearch} hitSlop={8}>
            <CloseIcon size={18} color={colors.textPrimary} />
          </Pressable>
        </View>
      ) : (
        <View style={styles.writeRow}>
          {FEATURE_JOURNAL_ENHANCEMENTS ? (
            <Pressable onPress={() => navigation.navigate('JournalMonthDigest')} hitSlop={8}>
              <Text style={styles.monthDigestLink}>{t('journal.monthDigestLink')}</Text>
            </Pressable>
          ) : (
            <View />
          )}
          <Pressable
            style={({ pressed }) => [styles.writeButtonSmall, pressed && styles.writeButtonPressed]}
            onPress={() => navigation.navigate('JournalEntryEditor')}
          >
            <Text style={styles.writeButtonLabel}>{t('journal.writeButton')}</Text>
          </Pressable>
        </View>
      )}

      {onThisDayEntry ? (
        <Pressable
          style={({ pressed }) => [styles.onThisDayCard, pressed && styles.rowPressed]}
          onPress={() => openEntry(onThisDayEntry.id)}
        >
          <Text style={styles.onThisDayTitle}>{t('journal.onThisDayTitle')}</Text>
          <Text style={styles.onThisDayPreview} numberOfLines={2}>
            {getEntryPreview(onThisDayEntry.text)}
          </Text>
          <Text style={styles.onThisDayOpen}>{t('journal.onThisDayOpen')}</Text>
        </Pressable>
      ) : null}
    </View>
  );

  if (isSearching) {
    return (
      <Animated.View style={styles.container} entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}>
        <StarsBackground width={screenWidth} height={screenHeight} />
        <SectionList
          sections={searchResults.length > 0 ? [{ title: '', data: searchResults }] : []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <JournalRow
              entry={item}
              timeLabel={formatJournalFullDate(item.createdAt, language)}
              onPress={() => openEntry(item.id)}
            />
          )}
          ListHeaderComponent={headerBlock}
          ListEmptyComponent={
            <View style={styles.searchEmptyWrap}>
              <Text style={styles.emptyTitleSmall}>{t('journal.searchEmptyTitle')}</Text>
              <Text style={styles.emptySubtitleSmall}>{t('journal.searchEmptySubtitle')}</Text>
            </View>
          }
          contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 100 }}
          showsVerticalScrollIndicator={false}
        />
      </Animated.View>
    );
  }

  const sections = groupByDay(entries, language, t('journal.today'), t('journal.yesterday'));

  return (
    <Animated.View style={styles.container} entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}>
      <StarsBackground width={screenWidth} height={screenHeight} />
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => <Text style={styles.sectionHeader}>{section.title}</Text>}
        renderItem={({ item }) => (
          <JournalRow entry={item} timeLabel={formatJournalTime(item.createdAt)} onPress={() => openEntry(item.id)} />
        )}
        ListHeaderComponent={headerBlock}
        ListEmptyComponent={
          favoritesOnly
            ? () => (
                <View style={styles.searchEmptyWrap}>
                  <Text style={styles.emptyTitleSmall}>{t('journal.favoritesEmptyTitle')}</Text>
                  <Text style={styles.emptySubtitleSmall}>{t('journal.favoritesEmptySubtitle')}</Text>
                </View>
              )
            : undefined
        }
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg0,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.screenPadding + 8,
  },
  emptyTitle: {
    fontFamily: type.h3.fontFamily,
    fontSize: type.h3.fontSize,
    lineHeight: type.h3.fontSize * 1.25,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    marginTop: spacing.sp3,
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 16 * 1.4,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  writeButton: {
    marginTop: spacing.sp7,
    height: 54,
    paddingHorizontal: spacing.sp7,
    borderRadius: 16,
    backgroundColor: colors.violet400,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 0px ${glow.btnSoft.blur}px ${glow.btnSoft.color}`,
  },
  writeButtonPressed: {
    backgroundColor: colors.violet300,
    transform: [{ scale: 0.97 }],
  },
  writeButtonLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    color: colors.bg0,
  },
  headerBlock: {
    paddingHorizontal: spacing.screenPadding,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: type.listTitle.fontFamily,
    fontSize: type.listTitle.fontSize,
    lineHeight: type.listTitle.lineHeight,
    color: colors.textPrimary,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sp1,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonActive: {
    backgroundColor: colors.violet400,
  },
  writeRow: {
    marginTop: spacing.sp5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthDigestLink: {
    fontFamily: fontFamily.semiBold,
    fontSize: 14,
    color: colors.textSecondary,
  },
  writeButtonSmall: {
    height: 44,
    paddingHorizontal: spacing.sp6,
    borderRadius: 14,
    backgroundColor: colors.violet400,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 0px ${glow.btnSoft.blur}px ${glow.btnSoft.color}`,
  },
  onThisDayCard: {
    marginTop: spacing.sp5,
    padding: spacing.sp4,
    borderRadius: radius.card,
    backgroundColor: colors.cardFillFallback,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  onThisDayTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: 13,
    color: colors.violet300,
  },
  onThisDayPreview: {
    marginTop: spacing.sp2,
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 15 * 1.4,
    color: colors.textPrimary,
  },
  onThisDayOpen: {
    marginTop: spacing.sp2,
    fontFamily: fontFamily.semiBold,
    fontSize: 13,
    color: colors.textSecondary,
  },
  searchRow: {
    marginTop: spacing.sp5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sp2,
  },
  searchField: {
    flex: 1,
    height: 54,
  },
  sectionHeader: {
    marginTop: spacing.sp6,
    marginBottom: spacing.sp2,
    paddingHorizontal: spacing.screenPadding,
    fontFamily: fontFamily.semiBold,
    fontSize: 13,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 13 * 0.04,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.screenPadding,
    marginBottom: spacing.sp2,
    padding: spacing.sp4,
    borderRadius: radius.card,
    backgroundColor: colors.cardFillFallback,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  rowPressed: {
    borderColor: colors.violet300,
    transform: [{ scale: 0.99 }],
  },
  rowThumbnail: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    marginRight: spacing.sp3,
  },
  rowTextBlock: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  rowTime: {
    marginTop: 4,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: colors.textTertiary,
  },
  rowFavoriteButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sp2,
  },
  searchEmptyWrap: {
    marginTop: spacing.sp9,
    paddingHorizontal: spacing.screenPadding,
    alignItems: 'center',
  },
  emptyTitleSmall: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitleSmall: {
    marginTop: spacing.sp2,
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 14 * 1.4,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
