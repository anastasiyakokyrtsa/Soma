import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, glow, radius, spacing, type } from '../theme';
import { StarsBackground } from '../components/StarsBackground';
import { BackIcon } from '../components/icons/BackIcon';
import { TextField } from '../components/TextField';
import { useT } from '../i18n/useT';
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

  const [savedPulse, setSavedPulse] = useState(false);
  const onSaveNameEmail = () => {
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

        <View style={styles.card}>
          <TextField
            label={t('profile.namePlaceholder')}
            value={name}
            onChangeText={setName}
            returnKeyType="next"
          />
          <TextField
            label={t('profile.emailPlaceholder')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.fieldGap}
          />
          <Pressable style={({ pressed }) => [styles.saveButton, pressed && styles.saveButtonPressed]} onPress={onSaveNameEmail}>
            <Text style={styles.saveButtonLabel}>{savedPulse ? '✓' : t('common.save')}</Text>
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
  card: {
    marginTop: spacing.sp6,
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
  saveButtonLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 18,
    color: colors.bg0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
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
