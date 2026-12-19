import { useState } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { ProfileStepLayout } from './ProfileStepLayout';
import { SleepWheelPicker } from '../../components/SleepWheelPicker';
import { spacing } from '../../theme';
import { getOnboardingSleep, includesCycleStep, profileStepTotal, setOnboardingSleep } from '../../lib/onboardingProfile';
import { useT } from '../../i18n/useT';

// `route.params.returnTo` ('Profile') - same mechanism as
// ProfileDateOfBirthScreen.tsx's own comment: edit mode from the Profile
// screen (ADR 002/persistence brief, 2026-12-18), not a run through the
// rest of the onboarding mini-flow. 'Home'/'Care' added 2026-12-18 (plan-
// full-completion section I/2.5) - sleep is now the indicator's own hard
// gate on Care, so its ghost-state CTA pushes this same screen the same way
// Home/Care's date-of-birth invite already pushes ProfileDateOfBirthScreen.
export function ProfileSleepScheduleScreen({ navigation, route }: any) {
  const returnTo: 'Home' | 'Care' | 'Profile' | undefined = route?.params?.returnTo;
  const existing = getOnboardingSleep();
  // The dial is one 12h loop (see SleepWheelPicker.tsx's 2026-08-16 note on
  // LOOP_MIN), not an absolute 24h clock - these are positions on that
  // loop, not literal times. 0 = the "12" mark, 510 = 8h30m clockwise from
  // it (between the "8" and "9" marks) - same default duration as before.
  // Editing an already-answered schedule (from Profile) starts the dial at
  // that real value instead of silently resetting it.
  const [bedtimeMin, setBedtimeMin] = useState(existing?.bedtimeMin ?? 0);
  const [waketimeMin, setWaketimeMin] = useState(existing?.waketimeMin ?? 510);
  const { width } = useWindowDimensions();
  // Responsive, capped at 340 (2026-08-16: "сделай его больше") - fixed
  // 340px could overflow a narrow phone's available width otherwise.
  const dialSize = Math.min(width - spacing.screenPadding * 2, 340);
  const t = useT();

  return (
    <ProfileStepLayout
      step={2}
      totalSteps={profileStepTotal()}
      title={t('onboarding.sleepScheduleTitle')}
      description={t('onboarding.sleepScheduleDescription')}
      onPressNext={() => {
        setOnboardingSleep({ bedtimeMin, waketimeMin });
        if (returnTo === 'Profile') {
          navigation.navigate('Profile');
        } else if (returnTo) {
          navigation.navigate('Main', { screen: returnTo });
        } else {
          navigation.navigate(includesCycleStep() ? 'ProfileMenstrualCycle' : 'ProfileMood');
        }
      }}
      onPressBack={() => navigation.goBack()}
      onPressSkip={() => navigation.replace('Main')}
    >
      <View style={styles.pickerWrap}>
        <SleepWheelPicker
          bedtimeMin={bedtimeMin}
          waketimeMin={waketimeMin}
          size={dialSize}
          onChange={(b, w) => {
            setBedtimeMin(b);
            setWaketimeMin(w);
          }}
        />
      </View>
    </ProfileStepLayout>
  );
}

const styles = StyleSheet.create({
  // Same fix as ProfileDateOfBirthScreen - flex:1/centered pushed the dial
  // down into the middle of the whole remaining screen height instead of
  // sitting a fixed, modest gap below the header text (2026-08-16 review).
  // 0px here, not 24 - SleepWheelPicker's own SVG box already has a ~25px
  // gap between its top edge and the ring's actual visible top, close
  // enough to the 24px-to-visible-content target that the date wheel uses
  // (see that screen's own note).
  pickerWrap: {
    marginTop: 0,
  },
});
