import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet, KeyboardAvoidingView, Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, spacing } from '../theme';
import { StarsBackground } from '../components/StarsBackground';
import { BackIcon } from '../components/icons/BackIcon';
import { ConfirmModal } from '../components/ConfirmModal';
import { useT } from '../i18n/useT';
import { useLanguage } from '../i18n/LanguageContext';
import { addJournalEntry, getJournalEntry, updateJournalEntry } from '../lib/journalEntries';
import { pickJournalPlaceholder, getJournalPlaceholderText } from '../lib/journalPrompts';

// Journal's create/edit screen (spec 001 §9 screens 3 + 5) - one component
// for both, per her own framing of screen 5 ("Тот же текстовый ввод, что
// при создании, предзаполненный сохранённым текстом"): edit mode is just
// create mode with `route.params.id` set and the field pre-filled, not a
// second implementation of the same input.
//
// No title/tag/mood field here at all, on purpose (spec 001 §9 screen 3 +
// spec 002 §2.3/§2.4's hard limits) - a single free-text input, nothing
// else to fill in.
export function JournalEntryEditorScreen({ navigation, route }: any) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const t = useT();
  const { language } = useLanguage();

  const id: string | undefined = route?.params?.id;
  const existing = id ? getJournalEntry(id) : undefined;
  const isEditMode = !!id;

  const [text, setText] = useState(existing?.text ?? '');
  const originalTextRef = useRef(existing?.text ?? '');

  // Picked once per screen instance, not on every keystroke - spec 002
  // §2.2's rotation is "one prompt per time you open the editor," not a
  // placeholder that changes while you're still looking at it.
  const [placeholder] = useState(() => pickJournalPlaceholder());
  const placeholderText = getJournalPlaceholderText(placeholder, language);

  const isDirty = isEditMode ? text !== originalTextRef.current : text.trim().length > 0;
  const canSave = text.trim().length > 0 && (!isEditMode || text !== originalTextRef.current);

  // Set right before any save-driven navigation call, so the
  // `beforeRemove` listener below (which exists purely to catch an
  // *unsaved* exit) lets a just-saved exit through without re-asking
  // "Не сохранять запись?" on a screen that already has nothing left to
  // lose - her exact unsaved-entry dialog is about protecting typed text
  // from an accidental back-tap/swipe, not about blocking every exit.
  const savedRef = useRef(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const pendingActionRef = useRef<any>(null);

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e: any) => {
      if (savedRef.current || !isDirty) return;
      e.preventDefault();
      pendingActionRef.current = e.data.action;
      setConfirmVisible(true);
    });
    return unsubscribe;
  }, [navigation, isDirty]);

  const onKeepWriting = () => {
    pendingActionRef.current = null;
    setConfirmVisible(false);
  };

  const onDiscard = () => {
    setConfirmVisible(false);
    const action = pendingActionRef.current;
    pendingActionRef.current = null;
    savedRef.current = true; // leaving on purpose, nothing left to protect
    if (action) navigation.dispatch(action);
  };

  const onDone = () => {
    if (!canSave) {
      savedRef.current = true;
      navigation.goBack();
      return;
    }
    savedRef.current = true;
    if (isEditMode && id) {
      updateJournalEntry(id, text);
      navigation.goBack();
    } else {
      const entry = addJournalEntry(text);
      // Spec 001 §9's state graph: a freshly-saved entry opens straight into
      // the view screen, not back onto the list - `replace`, not `navigate`,
      // so the editor itself doesn't linger in the back-stack behind it.
      navigation.replace('JournalEntryView', { id: entry.id });
    }
  };

  return (
    <Animated.View style={styles.container} entering={FadeIn.duration(400).easing(Easing.inOut(Easing.cubic))}>
      <StarsBackground width={screenWidth} height={screenHeight} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <Pressable style={styles.headerButton} onPress={() => navigation.goBack()} hitSlop={8}>
            <BackIcon />
          </Pressable>
          <Pressable style={styles.headerButton} onPress={onDone} hitSlop={8} disabled={!canSave}>
            <Text style={[styles.doneLabel, !canSave && styles.doneLabelDisabled]}>{t('common.save')}</Text>
          </Pressable>
        </View>

        <TextInput
          style={[styles.input, { paddingBottom: insets.bottom + 24 }]}
          value={text}
          onChangeText={setText}
          placeholder={placeholderText}
          placeholderTextColor={colors.textTertiary}
          multiline
          autoFocus
          textAlignVertical="top"
        />
      </KeyboardAvoidingView>

      <ConfirmModal
        visible={confirmVisible}
        title={t('journal.discardTitle')}
        body={t('journal.discardBody')}
        primaryLabel={t('journal.discardKeepWriting')}
        onPrimary={onKeepWriting}
        secondaryLabel={t('journal.discardConfirm')}
        onSecondary={onDiscard}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg0,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: 8,
  },
  headerButton: {
    minWidth: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    color: colors.violet300,
    textAlign: 'right',
  },
  doneLabelDisabled: {
    color: colors.textDisabled,
  },
  input: {
    flex: 1,
    paddingHorizontal: spacing.screenPadding,
    paddingTop: 8,
    fontFamily: fontFamily.regular,
    fontSize: 18,
    lineHeight: 18 * 1.5,
    color: colors.textPrimary,
  },
});
