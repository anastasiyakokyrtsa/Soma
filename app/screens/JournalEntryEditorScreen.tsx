import { useEffect, useRef, useState } from 'react';
import { View, Text, Image, Pressable, TextInput, StyleSheet, KeyboardAvoidingView, Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, radius, spacing } from '../theme';
import { StarsBackground } from '../components/StarsBackground';
import { BackIcon } from '../components/icons/BackIcon';
import { CloseIcon } from '../components/icons/CloseIcon';
import { ImageIcon } from '../components/icons/ImageIcon';
import { ConfirmModal } from '../components/ConfirmModal';
import { useT } from '../i18n/useT';
import { useLanguage } from '../i18n/LanguageContext';
import { addJournalEntry, getJournalEntry, updateJournalEntry } from '../lib/journalEntries';
import { pickJournalPlaceholder, getJournalPlaceholderText } from '../lib/journalPrompts';
import { pickJournalPhoto, deleteJournalPhotoFile } from '../lib/journalPhotoStorage';
import { FEATURE_JOURNAL_ENHANCEMENTS } from '../lib/featureFlags';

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

  // Home's "Откликается?" link under the daily quote (owner-approved
  // 2026-12-22) - only applies to a fresh entry, never an edit (editing an
  // existing entry always restores its own real saved text, a seed param
  // would never apply there anyway since `id` would be set).
  const seedText: string | undefined = !isEditMode ? route?.params?.seedText : undefined;

  const [text, setText] = useState(existing?.text ?? seedText ?? '');
  const originalTextRef = useRef(existing?.text ?? '');

  // Photo attachment (owner-approved 2026-12-19). `photoUri` is this
  // screen's own local "what the entry's photo should be once saved" state
  // - `originalPhotoUriRef` is what it actually is on disk right now, so a
  // pick/remove that never gets saved can tell "did I just create an
  // orphaned file nothing will reference" apart from "I'm about to replace
  // the entry's real, already-saved photo" (only the latter's old file gets
  // deleted, and only once the save that supersedes it actually commits -
  // see onDone/onDiscard below).
  const [photoUri, setPhotoUri] = useState<string | null>(existing?.photoUri ?? null);
  const originalPhotoUriRef = useRef<string | null>(existing?.photoUri ?? null);

  // Picked once per screen instance, not on every keystroke - spec 002
  // §2.2's rotation is "one prompt per time you open the editor," not a
  // placeholder that changes while you're still looking at it.
  const [placeholder] = useState(() => pickJournalPlaceholder());
  const placeholderText = getJournalPlaceholderText(placeholder, language);

  const photoChanged = photoUri !== originalPhotoUriRef.current;
  const isDirty = isEditMode
    ? text !== originalTextRef.current || photoChanged
    : text.trim().length > 0 || photoUri !== null;
  const canSave = text.trim().length > 0 && (!isEditMode || text !== originalTextRef.current || photoChanged);

  // Replaces or clears the local photo state. Only deletes a file here when
  // it's a pick made *this session* that's being superseded/discarded by
  // another pick - the entry's real saved photo (if any) is left alone
  // until a save actually commits without it (onDone) or the whole editor
  // is discarded (onDiscard), so an unsaved in-progress edit can never lose
  // the entry's existing photo.
  const onPickPhoto = async () => {
    const uri = await pickJournalPhoto();
    if (!uri) return; // cancelled, or permission denied - nothing changes
    if (photoUri && photoUri !== originalPhotoUriRef.current) deleteJournalPhotoFile(photoUri);
    setPhotoUri(uri);
  };

  const onRemovePhoto = () => {
    if (photoUri && photoUri !== originalPhotoUriRef.current) deleteJournalPhotoFile(photoUri);
    setPhotoUri(null);
  };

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
    // A photo picked this session is about to stop being reachable from
    // anywhere (this screen is closing, nothing was saved) - clean it up
    // now. The entry's own already-saved photo, if any, is untouched.
    if (photoUri && photoUri !== originalPhotoUriRef.current) deleteJournalPhotoFile(photoUri);
    if (action) navigation.dispatch(action);
  };

  const onDone = () => {
    if (!canSave) {
      if (photoUri && photoUri !== originalPhotoUriRef.current) deleteJournalPhotoFile(photoUri);
      savedRef.current = true;
      navigation.goBack();
      return;
    }
    savedRef.current = true;
    // The photo being replaced/removed is only safe to delete once this
    // save actually commits - deleting it earlier (e.g. right when the
    // person tapped "Убрать фото") would destroy the entry's real photo
    // before they'd actually confirmed the change.
    if (originalPhotoUriRef.current && originalPhotoUriRef.current !== photoUri) {
      deleteJournalPhotoFile(originalPhotoUriRef.current);
    }
    if (isEditMode && id) {
      updateJournalEntry(id, text, photoUri);
      navigation.goBack();
    } else {
      const entry = addJournalEntry(text, photoUri);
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
          <Pressable testID="journal-editor-back" style={styles.headerButton} onPress={() => navigation.goBack()} hitSlop={8}>
            <BackIcon />
          </Pressable>
          <Pressable style={styles.headerButton} onPress={onDone} hitSlop={8} disabled={!canSave}>
            <Text style={[styles.doneLabel, !canSave && styles.doneLabelDisabled]}>{t('common.save')}</Text>
          </Pressable>
        </View>

        {FEATURE_JOURNAL_ENHANCEMENTS ? (
          <View style={styles.photoRow}>
            {photoUri ? (
              <View style={styles.photoThumbWrap}>
                <Image source={{ uri: photoUri }} style={styles.photoThumb} />
                <Pressable
                  testID="journal-editor-remove-photo"
                  style={styles.photoRemoveButton}
                  onPress={onRemovePhoto}
                  hitSlop={8}
                  accessibilityLabel={t('journal.removePhoto')}
                >
                  <CloseIcon size={14} color={colors.textPrimary} />
                </Pressable>
              </View>
            ) : (
              <Pressable style={({ pressed }) => [styles.addPhotoButton, pressed && styles.addPhotoButtonPressed]} onPress={onPickPhoto}>
                <ImageIcon size={16} color={colors.violet300} />
                <Text style={styles.addPhotoLabel}>{t('journal.addPhoto')}</Text>
              </Pressable>
            )}
          </View>
        ) : null}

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
  photoRow: {
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.sp2,
  },
  photoThumbWrap: {
    alignSelf: 'flex-start',
  },
  photoThumb: {
    width: 72,
    height: 72,
    borderRadius: radius.sm,
  },
  photoRemoveButton: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.bg0,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.sp2,
    height: 36,
    paddingHorizontal: spacing.sp4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  addPhotoButtonPressed: {
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  addPhotoLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 13,
    color: colors.violet300,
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
