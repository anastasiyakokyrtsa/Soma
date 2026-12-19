import { useEffect, useState } from 'react';
import { View, Text, Image, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, radius, spacing } from '../theme';
import { StarsBackground } from '../components/StarsBackground';
import { BackIcon } from '../components/icons/BackIcon';
import { BookmarkIcon } from '../components/icons/BookmarkIcon';
import { useT } from '../i18n/useT';
import { useLanguage } from '../i18n/LanguageContext';
import {
  deleteJournalEntry,
  getJournalEntry,
  setJournalEntryFavorite,
  subscribeJournalEntries,
} from '../lib/journalEntries';
import { formatJournalFullDate } from '../lib/journalDateFormat';
import { FEATURE_JOURNAL_ENHANCEMENTS } from '../lib/featureFlags';

// Journal's read screen (spec 001 §9 screen 4) - opened from the list, and
// landed on directly after saving a new entry (replacing the editor in the
// stack, see JournalEntryEditorScreen.tsx). Plain reading view: text, a
// single "Создано"/"Изменено" line (never both dates as separate facts to
// track, per her ТЗ), an explicit "Править" action, and delete (confirmed
// in scope, spec 002 §2.1 - "история, редактирование, удаление").
export function JournalEntryViewScreen({ navigation, route }: any) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const t = useT();
  const { language } = useLanguage();
  const id: string = route?.params?.id;

  // Re-renders if the entry changes elsewhere (e.g. coming back from the
  // editor after "Сохранить") - same subscribe pattern as every other
  // screen reading from a write-through store in this app.
  const [, forceRerender] = useState(0);
  useEffect(() => subscribeJournalEntries(() => forceRerender((n) => n + 1)), []);

  const entry = getJournalEntry(id);

  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (!entry) {
    // Deleted from elsewhere, or a stale param - nothing to read. Leaves
    // quietly rather than rendering a broken screen.
    return (
      <Animated.View style={styles.container} entering={FadeIn.duration(300)}>
        <StarsBackground width={screenWidth} height={screenHeight} />
        <Pressable testID="journal-view-back" style={[styles.backButton, { top: insets.top + 16 }]} onPress={() => navigation.goBack()} hitSlop={8}>
          <BackIcon />
        </Pressable>
      </Animated.View>
    );
  }

  const metaLabel = entry.updatedAt
    ? t('journal.editedLabel', { date: formatJournalFullDate(entry.updatedAt, language) })
    : t('journal.createdLabel', { date: formatJournalFullDate(entry.createdAt, language) });

  const onConfirmDelete = () => {
    deleteJournalEntry(entry.id);
    navigation.goBack();
  };

  return (
    <Animated.View style={styles.container} entering={FadeIn.duration(400).easing(Easing.inOut(Easing.cubic))}>
      <StarsBackground width={screenWidth} height={screenHeight} />
      <Pressable testID="journal-view-back" style={[styles.backButton, { top: insets.top + 16 }]} onPress={() => navigation.goBack()} hitSlop={8}>
        <BackIcon />
      </Pressable>

      {FEATURE_JOURNAL_ENHANCEMENTS ? (
        <Pressable
          testID="journal-view-favorite-button"
          style={[styles.favoriteButton, { top: insets.top + 16 }, entry.favorite && styles.favoriteButtonActive]}
          onPress={() => setJournalEntryFavorite(entry.id, !entry.favorite)}
          hitSlop={8}
        >
          <BookmarkIcon size={18} color={entry.favorite ? colors.bg0 : colors.violet300} />
        </Pressable>
      ) : null}

      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 64, paddingHorizontal: spacing.screenPadding, paddingBottom: insets.bottom + 60 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.meta}>{metaLabel}</Text>
        {FEATURE_JOURNAL_ENHANCEMENTS && entry.photoUri ? (
          <Image source={{ uri: entry.photoUri }} style={styles.photo} />
        ) : null}
        <Text style={styles.body}>{entry.text}</Text>

        <Pressable
          style={({ pressed }) => [styles.editButton, pressed && styles.editButtonPressed]}
          onPress={() => navigation.navigate('JournalEntryEditor', { id: entry.id })}
        >
          <Text style={styles.editButtonLabel}>{t('journal.editAction')}</Text>
        </Pressable>

        {!confirmingDelete ? (
          <Pressable
            style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
            onPress={() => setConfirmingDelete(true)}
          >
            <Text style={styles.deleteButtonLabel}>{t('journal.deleteAction')}</Text>
          </Pressable>
        ) : (
          <View style={styles.confirmBlock}>
            <Text style={styles.confirmTitle}>{t('journal.deleteConfirmTitle')}</Text>
            <View style={styles.confirmRow}>
              <Pressable
                style={({ pressed }) => [styles.confirmCancelButton, pressed && styles.confirmCancelButtonPressed]}
                onPress={() => setConfirmingDelete(false)}
              >
                <Text style={styles.confirmCancelLabel}>{t('journal.deleteConfirmCancel')}</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.confirmConfirmButton, pressed && styles.confirmConfirmButtonPressed]}
                onPress={onConfirmDelete}
              >
                <Text style={styles.confirmConfirmLabel}>{t('journal.deleteConfirmConfirm')}</Text>
              </Pressable>
            </View>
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
  favoriteButton: {
    position: 'absolute',
    right: 16,
    zIndex: 1,
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteButtonActive: {
    backgroundColor: colors.violet400,
  },
  meta: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: colors.textTertiary,
  },
  photo: {
    marginTop: spacing.sp4,
    width: '100%',
    height: 220,
    borderRadius: radius.card,
  },
  body: {
    marginTop: spacing.sp4,
    fontFamily: fontFamily.regular,
    fontSize: 18,
    lineHeight: 18 * 1.5,
    color: colors.textPrimary,
  },
  editButton: {
    marginTop: spacing.sp8,
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.violet400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButtonPressed: {
    backgroundColor: colors.violet300,
    transform: [{ scale: 0.97 }],
  },
  editButtonLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    color: colors.bg0,
  },
  deleteButton: {
    marginTop: spacing.sp4,
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.red400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonPressed: {
    backgroundColor: 'rgba(240,132,127,0.12)',
  },
  deleteButtonLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    color: colors.red400,
  },
  confirmBlock: {
    marginTop: spacing.sp4,
    gap: spacing.sp4,
  },
  confirmTitle: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    lineHeight: 14 * 1.3,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  confirmRow: {
    flexDirection: 'row',
    gap: spacing.sp3,
  },
  confirmCancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmCancelButtonPressed: {
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  confirmCancelLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  confirmConfirmButton: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.red400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmConfirmButtonPressed: {
    opacity: 0.85,
  },
  confirmConfirmLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 15,
    color: colors.bg0,
  },
});
