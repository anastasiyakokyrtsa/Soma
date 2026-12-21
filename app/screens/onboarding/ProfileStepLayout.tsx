import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, glow, fontFamily, spacing } from '../../theme';
import { BackIcon } from '../../components/icons/BackIcon';
import { InfoIcon } from '../../components/icons/InfoIcon';
import { useT } from '../../i18n/useT';
import type { ReactNode } from 'react';

// Shared layout for the post-Personalization profile-data mini-flow (WF
// 17-20: Date of birth / Sleep schedule / Menstrual cycle / Mood — a
// distinct 4-step flow with its own header style, not a continuation of
// OnboardingStepLayout's Name/Email/Gender/Support flow). No finished Figma
// frame exists for these (screen-source reality, see
// memory/project_app_development.md) — built from the wireframes
// (`Вайрфреймы/17-20 WF Profile - *.png`) plus the kit's existing
// vocabulary, not transcribed from an exact spec.
//
// The one real visual difference from OnboardingStepLayout: the wireframe
// header is a literal centered "Шаг X/4" text counter, not the dot/segment
// StepProgressBar used by the earlier Name/Email/Gender/Support flow -
// respected as a real distinction, not force-fit onto the existing bar.
export function ProfileStepLayout({
  step,
  totalSteps = 4,
  title,
  description,
  children,
  buttonLabel,
  buttonDisabled = false,
  secondaryOption,
  onPressNext,
  onPressBack,
  onPressSkip,
}: {
  step: number;
  totalSteps?: number;
  title: string;
  description?: string;
  children: ReactNode;
  buttonLabel?: string;
  buttonDisabled?: boolean;
  // 2026-12-21, her follow-up to the overlap fix above: ProfileMenstrualCycleScreen's
  // "no regular cycle" answer moved out of the scrollable calendar area and
  // down here, as a real second button equal in size to Continue (not a
  // small secondary link - Brief 001's "equal visual weight" rule still
  // applies, just satisfied a different way now: same height/radius as the
  // primary button, filled vs outlined is the only visual difference, same
  // family as OptionRow's own selected/unselected colors).
  secondaryOption?: { label: string; selected: boolean; onPress: () => void };
  onPressNext: () => void;
  onPressBack: () => void;
  onPressSkip: () => void;
}) {
  const insets = useSafeAreaInsets();
  const t = useT();
  const resolvedButtonLabel = buttonLabel ?? t('common.continueButton');

  return (
    <Animated.View
      style={styles.container}
      entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}
    >
      {/* 2026-12-21, her catch: a 6-week-month calendar + a full-weight
          "no regular cycle" OptionRow (ProfileMenstrualCycleScreen) could
          need more height than this flex box actually has, with nothing to
          scroll - the content just painted past its own box, straight into
          the Continue button below. Same bug class PersonalizationScreen
          hit (content taller than its flex-allocated space) and fixed the
          same way: `top` becomes the ScrollView itself (natural-height
          content inside, not flex-stretched), `bottom` stays a fixed
          sibling outside it so the CTA is never scrolled out of reach.
          Confirmed safe for all 4 screens sharing this wrapper - none of
          them relied on `content`'s old flex:1 height for their own layout
          (each already positions its picker with a plain top-aligned
          marginTop, not vertical centering). */}
      <ScrollView
        style={styles.top}
        contentContainerStyle={[styles.topContent, { paddingTop: insets.top + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={onPressBack} hitSlop={8}>
            <BackIcon />
          </Pressable>
          <Text style={styles.stepCounter}>{t('onboarding.stepCounter', { step, total: totalSteps })}</Text>
          {/* Invisible spacer, same footprint as the back button, so the
              counter text is truly centered on the row instead of centered
              between the back button and the screen's right edge. */}
          <View style={styles.backButton} />
        </View>

        <View style={styles.textBlock}>
          <Text style={styles.title}>{title}</Text>
          {description ? <Text style={styles.description}>{description}</Text> : null}
        </View>

        <View style={styles.content}>{children}</View>
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 32 }]}>
        {secondaryOption ? (
          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              secondaryOption.selected && styles.secondaryButtonSelected,
              pressed && styles.secondaryButtonPressed,
            ]}
            onPress={secondaryOption.onPress}
          >
            <Text style={styles.secondaryButtonLabel} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.85}>
              {secondaryOption.label}
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          style={({ pressed }) => [styles.button, pressed && !buttonDisabled && styles.buttonPressed, buttonDisabled && styles.buttonDisabled]}
          disabled={buttonDisabled}
          onPress={onPressNext}
        >
          <Text style={[styles.buttonLabel, buttonDisabled && styles.buttonLabelDisabled]}>{resolvedButtonLabel}</Text>
        </Pressable>

        <View style={styles.skipRow}>
          <Pressable style={styles.skipTap} onPress={onPressSkip} hitSlop={6}>
            <Text style={styles.skipText}>{t('onboarding.fillInLater')}</Text>
          </Pressable>
          <InfoIcon size={18} color={colors.violet300} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg0,
  },
  top: {
    flex: 1,
  },
  topContent: {
    paddingHorizontal: spacing.screenPadding,
    // Breathing room for whatever's at the very end of `content` on the
    // (now real, if rare) occasions this actually scrolls - with nothing to
    // scroll, this is just empty space the flex box already had anyway.
    paddingBottom: 24,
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
  stepCounter: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    lineHeight: 16 * 1.15,
    color: colors.textSecondary,
  },
  // 20px, matching the arrow-row -> title gap in OnboardingStepLayout.tsx
  // (SupportScreen etc.) — same header shape, same spacing.
  textBlock: {
    gap: 8,
    marginTop: 20,
  },
  // Same iOS top-clipping fix as ProfileStartScreen's identical title
  // recipe (2026-09-29) - was an exact 1.0 lineHeight ratio.
  title: {
    fontFamily: fontFamily.extraBold,
    fontSize: 26,
    lineHeight: 26 * 1.15,
    color: colors.textPrimary,
  },
  description: {
    fontFamily: fontFamily.medium,
    fontSize: 18,
    lineHeight: 18 * 1.1,
    color: 'rgba(255,255,255,0.75)',
  },
  // 16px, matching OnboardingStepLayout.tsx's header->content gap (already
  // tuned down from 24 there for the same "too tall" reason). No longer
  // flex:1 (see the ScrollView comment above) - natural height, same as
  // every screen using this wrapper already assumed in its own layout.
  content: {
    marginTop: 16,
  },
  bottom: {
    paddingHorizontal: spacing.screenPadding,
  },
  button: {
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.violet400,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 0px ${glow.btnSoft.blur}px ${glow.btnSoft.color}`,
  },
  buttonPressed: {
    backgroundColor: colors.violet300,
    boxShadow: `0px 0px 15px ${colors.violet300}`,
    transform: [{ scale: 0.97 }],
  },
  buttonDisabled: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.borderSoft,
    boxShadow: 'none',
  },
  buttonLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 20,
    lineHeight: 20 * 1.1,
    color: colors.bg0,
  },
  buttonLabelDisabled: {
    color: colors.textDisabled,
  },
  // Same height/radius as the primary button (her explicit "одинакового
  // размера" ask) - outlined instead of filled is the only difference at
  // rest, same unselected/selected colors OptionRow already uses elsewhere
  // (components/OptionRow.tsx) so this reads as the same answer-toggle
  // family, not a new one.
  secondaryButton: {
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bg0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  secondaryButtonSelected: {
    borderColor: colors.borderVioletFlat,
    backgroundColor: 'rgba(139,124,246,0.12)',
  },
  secondaryButtonPressed: {
    transform: [{ scale: 0.97 }],
  },
  // 16, not the primary button's 20 - this label can run to 2 lines
  // ("У меня сейчас нет регулярного цикла"/"I don't have a regular cycle
  // right now") and needs to fit inside the same 54px height.
  secondaryButtonLabel: {
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 16 * 1.15,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  skipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
  },
  skipTap: {},
  skipText: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    color: colors.violet300,
  },
});
