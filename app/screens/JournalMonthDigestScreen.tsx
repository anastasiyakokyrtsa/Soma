import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, radius, spacing, type } from '../theme';
import { StarsBackground } from '../components/StarsBackground';
import { BackIcon } from '../components/icons/BackIcon';
import { useT } from '../i18n/useT';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getJournalEntriesForMonth,
  getJournalMonthKeys,
  subscribeJournalEntries,
  type JournalMonthKey,
} from '../lib/journalEntries';
import { formatJournalEntryCount, formatJournalMonthLabel, formatJournalTime } from '../lib/journalDateFormat';

// "Подборка за месяц" (owner-approved 2026-12-19, research doc
// journal-redesign-2026-12-19.md §2.6) - deliberately a plain, factual
// archive view, not a new complex screen: a list of months that have
// entries, and tapping one shows how many entries + the entries themselves
// for that month. No AI/semantic summary of what was written (spec 002
// §2.4 forbids analyzing entry content) - this is mechanical date grouping
// over data the Journal already has, nothing more.
export function JournalMonthDigestScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const t = useT();
  const { language } = useLanguage();

  const [, forceRerender] = useState(0);
  useEffect(() => subscribeJournalEntries(() => forceRerender((n) => n + 1)), []);

  const [selected, setSelected] = useState<JournalMonthKey | null>(null);

  const monthKeys = getJournalMonthKeys();

  const onBack = () => {
    if (selected) setSelected(null);
    else navigation.goBack();
  };

  const monthEntries = selected ? getJournalEntriesForMonth(selected.year, selected.month) : [];

  return (
    <Animated.View style={styles.container} entering={FadeIn.duration(400).easing(Easing.inOut(Easing.cubic))}>
      <StarsBackground width={screenWidth} height={screenHeight} />
      <Pressable testID="journal-digest-back" style={[styles.backButton, { top: insets.top + 16 }]} onPress={onBack} hitSlop={8}>
        <BackIcon />
      </Pressable>

      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 64,
          paddingHorizontal: spacing.screenPadding,
          paddingBottom: insets.bottom + 60,
        }}
        showsVerticalScrollIndicator={false}
      >
        {!selected ? (
          <>
            <Text style={styles.title}>{t('journal.monthDigestTitle')}</Text>
            {monthKeys.length === 0 ? (
              <Text style={styles.empty}>{t('journal.monthDigestEmpty')}</Text>
            ) : (
              <View style={styles.list}>
                {monthKeys.map((key) => {
                  const count = getJournalEntriesForMonth(key.year, key.month).length;
                  return (
                    <Pressable
                      key={`${key.year}-${key.month}`}
                      style={({ pressed }) => [styles.monthRow, pressed && styles.monthRowPressed]}
                      onPress={() => setSelected(key)}
                    >
                      <Text style={styles.monthLabel}>{formatJournalMonthLabel(key.year, key.month, language)}</Text>
                      <Text style={styles.monthCount}>{formatJournalEntryCount(count, language)}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </>
        ) : (
          <>
            <Text style={styles.title}>{formatJournalMonthLabel(selected.year, selected.month, language)}</Text>
            <Text style={styles.subtitle}>{formatJournalEntryCount(monthEntries.length, language)}</Text>
            <View style={styles.list}>
              {monthEntries.map((entry) => (
                <Pressable
                  key={entry.id}
                  style={({ pressed }) => [styles.entryCard, pressed && styles.monthRowPressed]}
                  onPress={() => navigation.navigate('JournalEntryView', { id: entry.id })}
                >
                  <Text style={styles.entryTime}>{formatJournalTime(entry.createdAt)}</Text>
                  <Text style={styles.entryText} numberOfLines={4}>
                    {entry.text}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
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
  title: {
    fontFamily: type.h3.fontFamily,
    fontSize: type.h3.fontSize,
    lineHeight: type.h3.fontSize * 1.25,
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: spacing.sp1,
    fontFamily: fontFamily.regular,
    fontSize: 14,
    color: colors.textSecondary,
  },
  empty: {
    marginTop: spacing.sp6,
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 15 * 1.4,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  list: {
    marginTop: spacing.sp5,
    gap: spacing.sp2,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.sp4,
    borderRadius: radius.card,
    backgroundColor: colors.cardFillFallback,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  monthRowPressed: {
    borderColor: colors.violet300,
    transform: [{ scale: 0.99 }],
  },
  monthLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  monthCount: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: colors.textTertiary,
  },
  entryCard: {
    padding: spacing.sp4,
    borderRadius: radius.card,
    backgroundColor: colors.cardFillFallback,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  entryTime: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: colors.textTertiary,
  },
  entryText: {
    marginTop: spacing.sp2,
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 15 * 1.4,
    color: colors.textPrimary,
  },
});
