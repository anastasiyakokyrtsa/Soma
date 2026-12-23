import { useEffect, useId, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors, fontFamily, glow, radius, spacing, type } from '../theme';
import { StarsBackground } from '../components/StarsBackground';
import { BackIcon } from '../components/icons/BackIcon';
import { ProfileIcon } from '../components/icons/ProfileIcon';
import { TextField } from '../components/TextField';
import { GradientHeading } from '../components/GradientHeading';
import { useT } from '../i18n/useT';
import { useLanguage, type Language } from '../i18n/LanguageContext';
import { formatBirthDate } from '../lib/biorhythm';
import {
  getOnboardingName,
  setOnboardingName,
  getOnboardingEmail,
  setOnboardingEmail,
  getOnboardingBirthDate,
  getOnboardingSleep,
  getOnboardingCycle,
  includesCycleStep,
  subscribeOnboardingProfile,
  resetOnboardingProfile,
} from '../lib/onboardingProfile';
import { clearJournalEntries } from '../lib/journalEntries';
import { clearFavorites } from '../lib/favorites';

// Full "Профиль" screen (ADR 002/persistence brief, 2026-12-18) - reached
// from Home's own header avatar (HomeScreen.tsx's ProfileIcon, previously
// not wired to anything). A top-level Stack.Screen in RootNavigator, not a
// 5th tab - Figma's bottom bar genuinely has no Profile tab (see
// MainTabs.tsx's own comment), this doesn't reopen that question.
//
// Redesigned 2026-12-23 (её ask: "слишком стандартно... подумайте над UX и
// UI") - researched with Codex against Co-Star/Headspace/Stoic/Oura/Calm,
// explored 10 structural directions, she picked "identity first" (gradient
// monogram + name heading up top, "О тебе"/"Настройки" sections clearly
// split below). Real product decisions made along the way, not just visual:
// - Sleep/Cycle rows stay here even though BottomBar's "+" FAB can also
//   open them (QuickLogSheet) - confirmed in code this is two entry points
//   into the exact same editor (same setters, same SleepWheelPicker/
//   CalendarRangePicker), not duplicated logic, and Profile is the
//   deliberate "see everything about yourself in one place" destination -
//   keeping them is discoverability, not redundancy.
// - Dropped a "Твоя практика" section (Journal/Favorites shortcuts) she'd
//   approved in an earlier pass - Journal is already one of the 4 main
//   bottom tabs (always one tap away regardless), and Favorites being more
//   buried is a reason to fix Favorites' own discoverability, not a reason
//   to turn Profile into a second nav menu.
// - The "Научный подход" subtitle under the name is real copy but NOT a
//   stored/switchable field - confirmed in ChooseApproachScreen.tsx that
//   only the Научный branch is actually built (her 2026-11-23 decision);
//   there's nothing to switch to yet. She explicitly asked to keep the
//   label anyway ("мне нравится что там это стоит"). See docs/state/
//   backlog.md for how a real switch should eventually work once
//   Астрологический ships (Codex consult, 2026-12-23).
// - Language switch is new, real functionality (LanguageContext.setLanguage
//   already existed and persisted correctly, just had no UI anywhere to
//   call it) - applies immediately, no separate save step, same as it
//   already did via the web `?lang=` URL param.
//
// Deliberately NOT a from-scratch editor for every field: date of birth/
// sleep schedule/menstrual cycle already have real, working edit screens
// (ProfileDateOfBirthScreen.tsx et al., extended here with a `returnTo:
// 'Profile'` param, same mechanism Home/Care's own ghost-state invites
// already use) - this screen reads their current value and links out to
// them rather than re-implementing a date wheel/sleep dial/calendar a
// second time. Name/email never had a dedicated edit screen at all (they
// were onboarding-only, one-shot fields before this brief), so those two
// are edited directly inline here.
export function ProfileScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const t = useT();
  const { language, setLanguage } = useLanguage();

  // Same re-render-on-change need as Home/Care (see those screens' own
  // comment) - editing birth date/sleep/cycle from their own screens and
  // navigating back here should show the fresh value immediately, not a
  // stale one from before the round trip.
  const [, forceRerender] = useState(0);
  useEffect(() => subscribeOnboardingProfile(() => forceRerender((n) => n + 1)), []);

  const [name, setName] = useState(getOnboardingName() ?? '');
  const [email, setEmail] = useState(getOnboardingEmail() ?? '');
  // Re-sync the two text fields if the profile changed from elsewhere
  // (reset, or a hydration that lands after this screen already mounted) -
  // without this, a stale local draft could silently overwrite a fresher
  // stored value the moment "Сохранить" is pressed.
  useEffect(() => {
    return subscribeOnboardingProfile(() => {
      setName(getOnboardingName() ?? '');
      setEmail(getOnboardingEmail() ?? '');
    });
  }, []);

  // Save only becomes live once something actually changed (her ask,
  // 2026-12-23) - same `canSave`-gated pattern JournalEntryEditorScreen.tsx
  // already uses, not a new convention invented here.
  const isDirty = name.trim() !== (getOnboardingName() ?? '') || email.trim() !== (getOnboardingEmail() ?? '');
  const [savedPulse, setSavedPulse] = useState(false);
  const onSaveNameEmail = () => {
    if (!isDirty) return;
    setOnboardingName(name.trim());
    setOnboardingEmail(email.trim());
    setSavedPulse(true);
    setTimeout(() => setSavedPulse(false), 1500);
  };

  const birthDate = getOnboardingBirthDate();
  const sleep = getOnboardingSleep();
  const cycle = getOnboardingCycle();
  const showCycleRow = includesCycleStep();

  const sleepValue = (() => {
    if (!sleep) return t('profile.sleepEmpty');
    // Same 12h-loop duration convention as SleepWheelPicker.tsx/lib/energy.ts
    // (sleepDurationMinutes) - not re-deriving a second formula, just the
    // display string, which neither of those two files currently produces.
    const LOOP_MIN = 720;
    const minutes = ((sleep.waketimeMin - sleep.bedtimeMin + LOOP_MIN) % LOOP_MIN) || LOOP_MIN;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m === 0 ? t('profile.sleepDurationHours', { h }) : t('profile.sleepDurationHoursMinutes', { h, m });
  })();

  const cycleValue = cycle.notApplicable
    ? t('profile.cycleNotApplicable')
    : cycle.range
      ? t('profile.cycleRange', { start: formatBirthDate(cycle.range.start), end: formatBirthDate(cycle.range.end) })
      : t('profile.cycleEmpty');

  const [confirmingReset, setConfirmingReset] = useState(false);
  const onConfirmReset = async () => {
    await resetOnboardingProfile();
    // ADR 002 section 8's key list for this action (profile,
    // dailyObservations, journalEntries - minus language): a demo reset
    // that left someone else's journal entries behind while the rest of
    // the profile came back empty would be the same inconsistent
    // half-reset the ADR argues against. resetOnboardingProfile() itself
    // is untouched - Journal is a separate store with its own key.
    await clearJournalEntries();
    // Same key-list update, ADR 002 section 8 ("и favorites") - Favorites
    // is a separate store with its own key too; a reset that left someone
    // else's saved practices behind would be the same inconsistent
    // half-reset on a third key.
    await clearFavorites();
    // Clears the whole stack, not just a `navigate` on top of it - Home/
    // Profile/whatever else was pushed must not still be reachable via back
    // after a reset (ADR 002 section 5: a demo reset has to actually land
    // back at onboarding's real start, not leave a half-torn-down stack
    // behind it).
    navigation.reset({ index: 0, routes: [{ name: 'AboutApp1' }] });
  };

  return (
    <Animated.View style={styles.container} entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}>
      <StarsBackground width={screenWidth} height={screenHeight} />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 24, paddingHorizontal: spacing.screenPadding, paddingBottom: insets.bottom + 60 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => navigation.goBack()} hitSlop={8}>
            <BackIcon />
          </Pressable>
          <Text style={styles.title}>{t('profile.title')}</Text>
          <View style={styles.backButton} />
        </View>

        <ProfileAvatar name={name} />
        <View style={{ marginTop: spacing.sp4 }}>
          <GradientHeading text={name || t('home.defaultGreetingName')} fontSize={22} fontFamily={fontFamily.bold} width="100%" gradientId="profileNameGrad" />
        </View>
        <Text style={styles.approachLabel}>{t('profile.approachLabel')}</Text>

        <Text style={styles.sectionTitle}>{t('profile.aboutYouSection')}</Text>
        <View style={styles.card}>
          <TextField label={t('profile.namePlaceholder')} value={name} onChangeText={setName} returnKeyType="next" />
          <TextField
            label={t('profile.emailPlaceholder')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.fieldGap}
          />
          <Pressable
            style={({ pressed }) => [styles.saveButton, pressed && isDirty && styles.saveButtonPressed, !isDirty && styles.saveButtonDisabled]}
            onPress={onSaveNameEmail}
            disabled={!isDirty}
          >
            <Text style={[styles.saveButtonLabel, !isDirty && styles.saveButtonLabelDisabled]}>{savedPulse ? '✓' : t('common.save')}</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <ProfileRow
            label={t('profile.birthDateLabel')}
            value={birthDate ? formatBirthDate(birthDate) : t('profile.birthDateEmpty')}
            editLabel={t('profile.editAction')}
            onPress={() => navigation.navigate('ProfileDateOfBirth', { returnTo: 'Profile' })}
          />
          <View style={styles.rowDivider} />
          <ProfileRow
            label={t('profile.sleepLabel')}
            value={sleepValue}
            editLabel={t('profile.editAction')}
            onPress={() => navigation.navigate('ProfileSleepSchedule', { returnTo: 'Profile' })}
          />
          {showCycleRow ? (
            <>
              <View style={styles.rowDivider} />
              <ProfileRow
                label={t('profile.cycleLabel')}
                value={cycleValue}
                editLabel={t('profile.editAction')}
                onPress={() => navigation.navigate('ProfileMenstrualCycle', { returnTo: 'Profile' })}
              />
            </>
          ) : null}
        </View>

        <Text style={styles.sectionTitle}>{t('profile.settingsSection')}</Text>
        <View style={styles.card}>
          <Text style={styles.languageLabel}>{t('profile.languageLabel')}</Text>
          <LanguageSwitch language={language} onChange={setLanguage} />
        </View>

        <View style={styles.card}>
          <Text style={styles.dangerTitle}>{t('profile.dangerZoneTitle')}</Text>
          <Text style={styles.dangerDescription}>{t('profile.dangerZoneDescription')}</Text>

          {!confirmingReset ? (
            <Pressable
              style={({ pressed }) => [styles.resetButton, pressed && styles.resetButtonPressed]}
              onPress={() => setConfirmingReset(true)}
            >
              <Text style={styles.resetButtonLabel}>{t('profile.resetButton')}</Text>
            </Pressable>
          ) : (
            <View style={styles.confirmBlock}>
              <Text style={styles.confirmTitle}>{t('profile.resetConfirmTitle')}</Text>
              <View style={styles.confirmRow}>
                <Pressable
                  style={({ pressed }) => [styles.confirmCancelButton, pressed && styles.confirmCancelButtonPressed]}
                  onPress={() => setConfirmingReset(false)}
                >
                  <Text style={styles.confirmCancelLabel}>{t('profile.resetConfirmCancel')}</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.confirmConfirmButton, pressed && styles.confirmConfirmButtonPressed]}
                  onPress={onConfirmReset}
                >
                  <Text style={styles.confirmConfirmLabel}>{t('profile.resetConfirmConfirm')}</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const AVATAR_SIZE = 64;

// One-off, not extracted to components/ yet - this is the only avatar in
// the app so far. Falls back to the same generic person-silhouette glyph
// Home's own header avatar uses (ProfileIcon) when there's no name to take
// an initial from, rather than showing a blank circle or a placeholder "?".
function ProfileAvatar({ name }: { name: string }) {
  const uid = useId();
  const gradId = `profileAvatarGrad-${uid}`;
  const initial = name.trim().charAt(0).toUpperCase();
  return (
    <View style={styles.avatar}>
      <Svg width={AVATAR_SIZE} height={AVATAR_SIZE} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset={0.25} stopColor={colors.pink300} />
            <Stop offset={0.7} stopColor={colors.violet300} />
            <Stop offset={1} stopColor={colors.violet400} />
          </LinearGradient>
        </Defs>
        <Circle cx={AVATAR_SIZE / 2} cy={AVATAR_SIZE / 2} r={AVATAR_SIZE / 2} fill={`url(#${gradId})`} />
      </Svg>
      {/* A plain (non-`position:absolute`) sibling paints BELOW an
          `absoluteFill`'d one regardless of which comes later in JSX - real
          CSS stacking rule (positioned elements always paint above static
          ones in the same context), not a z-index/order thing. Without this
          wrapper also being absolutely positioned, the initial/fallback
          icon rendered in the DOM but was fully hidden under the gradient
          circle (found live, 2026-12-23 - the circle looked blank). */}
      <View style={StyleSheet.absoluteFill}>
        <View style={styles.avatarContent}>
          {initial ? <Text style={styles.avatarInitial}>{initial}</Text> : <ProfileIcon size={28} />}
        </View>
      </View>
    </View>
  );
}

// Flat `colors.violet400`, not a gradient (её catch, 2026-12-23: "у нас
// такого в ките нет" - every other selected/active toggle state in this app
// - RadioChoiceCard, OptionRow - is a plain fill, not a gradient).
function LanguageSwitch({ language, onChange }: { language: Language; onChange: (lang: Language) => void }) {
  return (
    <View style={styles.segmented}>
      <Pressable style={[styles.segmentOption, language === 'ru' && styles.segmentOptionActive]} onPress={() => onChange('ru')}>
        <Text style={[styles.segmentLabel, language === 'ru' && styles.segmentLabelActive]}>RU</Text>
      </Pressable>
      <Pressable style={[styles.segmentOption, language === 'en' && styles.segmentOptionActive]} onPress={() => onChange('en')}>
        <Text style={[styles.segmentLabel, language === 'en' && styles.segmentLabelActive]}>EN</Text>
      </Pressable>
    </View>
  );
}

function ProfileRow({
  label,
  value,
  editLabel,
  onPress,
}: {
  label: string;
  value: string;
  editLabel: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.rowPressed]} onPress={onPress}>
      <View style={styles.rowTextBlock}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
      <Text style={styles.rowEdit}>{editLabel}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -12,
  },
  title: {
    fontFamily: type.h3.fontFamily,
    fontSize: type.h3.fontSize,
    lineHeight: type.h3.fontSize * 1.15,
    color: colors.textPrimary,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    marginTop: spacing.sp6,
    overflow: 'hidden',
  },
  avatarContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontFamily: fontFamily.bold,
    fontSize: 24,
    color: colors.bg0,
  },
  approachLabel: {
    marginTop: spacing.sp1,
    fontFamily: fontFamily.regular,
    fontSize: type.bodyM.fontSize,
    color: colors.textSecondary,
  },
  sectionTitle: {
    marginTop: spacing.sp6,
    marginBottom: spacing.sp2,
    fontFamily: fontFamily.semiBold,
    fontSize: 11,
    letterSpacing: 11 * 0.08,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  card: {
    marginTop: spacing.sp4,
    backgroundColor: colors.cardFillFallback,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: spacing.sp5,
  },
  fieldGap: {
    marginTop: spacing.sp4,
  },
  saveButton: {
    marginTop: spacing.sp5,
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.violet400,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 0px ${glow.btnSoft.blur}px ${glow.btnSoft.color}`,
  },
  saveButtonPressed: {
    backgroundColor: colors.violet300,
    boxShadow: `0px 0px 15px ${colors.violet300}`,
    transform: [{ scale: 0.97 }],
  },
  // Same disabled recipe as ProfileStepLayout.tsx's primary button
  // (outlined/transparent, not a dimmed fill) - её Save-button-states ask,
  // 2026-12-23, ported from the one real existing convention rather than
  // inventing a second "disabled button" look.
  saveButtonDisabled: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.borderSoft,
    boxShadow: 'none',
  },
  saveButtonLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 18,
    color: colors.bg0,
  },
  saveButtonLabelDisabled: {
    color: colors.textDisabled,
  },
  languageLabel: {
    marginBottom: spacing.sp3,
    fontFamily: fontFamily.regular,
    fontSize: type.bodyM.fontSize,
    color: colors.textSecondary,
  },
  segmented: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderVioletFlat,
    overflow: 'hidden',
  },
  segmentOption: {
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  segmentOptionActive: {
    backgroundColor: colors.violet400,
  },
  segmentLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 14,
    color: colors.textSecondary,
  },
  segmentLabelActive: {
    color: colors.bg0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingVertical: spacing.sp3,
  },
  rowPressed: {
    opacity: 0.7,
  },
  rowTextBlock: {
    gap: 4,
  },
  rowLabel: {
    fontFamily: fontFamily.regular,
    fontSize: type.bodyM.fontSize,
    color: colors.textSecondary,
  },
  rowValue: {
    fontFamily: fontFamily.medium,
    fontSize: 16,
    color: colors.textPrimary,
  },
  rowEdit: {
    fontFamily: fontFamily.semiBold,
    fontSize: 14,
    color: colors.violet300,
  },
  rowDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSoft,
  },
  dangerTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  dangerDescription: {
    marginTop: spacing.sp2,
    fontFamily: type.bodyM.fontFamily,
    fontSize: type.bodyM.fontSize,
    lineHeight: type.bodyM.fontSize * 1.3,
    color: colors.textSecondary,
  },
  resetButton: {
    marginTop: spacing.sp5,
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.red400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetButtonPressed: {
    backgroundColor: 'rgba(240,132,127,0.12)',
  },
  resetButtonLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    color: colors.red400,
  },
  confirmBlock: {
    marginTop: spacing.sp5,
    gap: spacing.sp4,
  },
  confirmTitle: {
    fontFamily: fontFamily.medium,
    fontSize: type.bodyM.fontSize,
    lineHeight: type.bodyM.fontSize * 1.3,
    color: colors.textPrimary,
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
