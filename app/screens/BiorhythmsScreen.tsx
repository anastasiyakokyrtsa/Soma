import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, type } from '../theme';
import { StarsBackground } from '../components/StarsBackground';
import { BiorhythmChart } from '../components/BiorhythmChart';
import { GradientIcon } from '../components/icons/GradientIcon';
import { CareHandIcon } from '../components/icons/CareHandIcon';
import { DoIcon } from '../components/icons/DoIcon';
import { DontIcon } from '../components/icons/DontIcon';
import { InfoIcon } from '../components/icons/InfoIcon';
import { InfoSheet } from '../components/InfoSheet';
import { BIORHYTHM_INFO_TITLE, BIORHYTHM_INFO_PARAGRAPHS } from '../content/biorhythmInfo';
import { formatBirthDate, getBiorhythmValues, type BiorhythmValues } from '../lib/biorhythm';
import { getOnboardingBirthDate, subscribeOnboardingProfile } from '../lib/onboardingProfile';
import { useT } from '../i18n/useT';
import { useLanguage, type Language } from '../i18n/LanguageContext';

type Level = {
  titleKey: string;
  icon: 'pulse' | 'brain';
  useCareIcon?: boolean;
  textKey: string;
  cycleId: keyof BiorhythmValues;
  ringCaptionKey: string;
  doKeys: string[];
  dontKeys: string[];
};

// WF38 "Analytics - Biorhythm". Copy ported from the wireframe as closely as
// possible - two obvious wireframe typos corrected ("Перерузки" ->
// "Перегрузки", "Дневника" -> "Дневник", matching the nominative single-word
// style of every other bullet in the same lists), nothing else reworded.
// День/Неделя/Месяц tabs are static (WF only ever shows one real dataset) -
// "День" is the only one wired to anything.
// `ringValue` removed (plan-full-completion-2026-12-18 section I) - these
// used to be 3 hand-authored demo numbers, including a physically
// impossible -96.3% for "Эмоции". `cycleId` instead picks which real
// computed cycle this row's ring reads, same lib/biorhythm.ts formula the
// chart above it already uses.
const LEVELS: Level[] = [
  {
    titleKey: 'biorhythms.physicalTitle',
    icon: 'pulse',
    cycleId: 'physical',
    ringCaptionKey: 'biorhythms.ringPhysical',
    textKey: 'biorhythms.physicalText',
    doKeys: ['biorhythms.physicalDo1', 'biorhythms.physicalDo2', 'biorhythms.physicalDo3'],
    dontKeys: ['biorhythms.physicalDont1', 'biorhythms.physicalDont2', 'biorhythms.physicalDont3'],
  },
  {
    titleKey: 'biorhythms.emotionalTitle',
    icon: 'pulse',
    useCareIcon: true,
    cycleId: 'emotional',
    ringCaptionKey: 'biorhythms.ringEmotional',
    textKey: 'biorhythms.emotionalText',
    doKeys: ['biorhythms.emotionalDo1', 'biorhythms.emotionalDo2', 'biorhythms.emotionalDo3'],
    dontKeys: ['biorhythms.emotionalDont1', 'biorhythms.emotionalDont2', 'biorhythms.emotionalDont3'],
  },
  {
    titleKey: 'biorhythms.intellectTitle',
    icon: 'brain',
    cycleId: 'intellect',
    ringCaptionKey: 'biorhythms.ringIntellect',
    textKey: 'biorhythms.intellectText',
    doKeys: ['biorhythms.intellectDo1', 'biorhythms.intellectDo2', 'biorhythms.intellectDo3', 'biorhythms.intellectDo4'],
    dontKeys: ['biorhythms.intellectDont1', 'biorhythms.intellectDont2', 'biorhythms.intellectDont3'],
  },
];

// Values are real now (0-100, same scale as BiorhythmChart's own
// formatPct), always non-negative by construction - the comma-for-decimal
// locale swap is still needed, so this stays, just fed a real number
// instead of a hand-typed string.
function formatRingValue(value: number, language: Language) {
  const fixed = value.toFixed(1);
  return `${language === 'ru' ? fixed.replace('.', ',') : fixed}%`;
}

export function BiorhythmsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const [selectedOffset, setSelectedOffset] = useState(0);
  const [infoVisible, setInfoVisible] = useState(false);
  const chartWidth = Math.min(screenWidth - 40, 380);
  const t = useT();
  const { language } = useLanguage();
  // Same re-render need as Home/Care/Analytics (brief 002's FAB-over-
  // mounted-screen problem) - a birth date added while this screen is
  // mounted needs to replace the ghost state live.
  const [, forceRerender] = useState(0);
  useEffect(() => subscribeOnboardingProfile(() => forceRerender((n) => n + 1)), []);
  const birthDate = getOnboardingBirthDate();
  const today = new Date();
  // specs/001 section 3 ("Пусто") / plan-full-completion section I - this
  // screen used to always compute from MOCK_BIRTH_DATE regardless of
  // profile. `null` here drives the same ghost pattern
  // BiorhythmChart/ResourceRing already use elsewhere (contour/"—" instead
  // of a fabricated number), not a second, differently-shaped empty state.
  const values = birthDate ? getBiorhythmValues(birthDate, today) : null;
  // Finding #17's other half (audit-qa/owner, 2026-09-18): shows the real
  // entered date back here so a plausible-but-wrong one is self-correctable
  // - only meaningful once there's a real date to show; Home's own copy of
  // this InfoSheet never added this note at all, same reasoning applies
  // when there's nothing to show yet.
  const birthDateNote = birthDate ? t('biorhythms.birthDateNote', { date: formatBirthDate(birthDate) }) : null;

  return (
    <Animated.View style={styles.container} entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}>
      <StarsBackground width={screenWidth} height={screenHeight} />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 40 }} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={styles.backRow}>
            <Text style={styles.backLabel}>{t('biorhythms.backLink')}</Text>
          </Pressable>

          <View style={styles.titleRow}>
            <Text style={styles.title}>{t('biorhythms.title')}</Text>
            <Pressable
              onPress={() => setInfoVisible(true)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t('biorhythms.a11y')}
            >
              <InfoIcon size={22} color={colors.textPrimary} />
            </Pressable>
          </View>

          <BiorhythmChart width={chartWidth} birthDate={birthDate} selectedOffset={selectedOffset} onSelectOffset={setSelectedOffset} today={today} />

          <View style={styles.tabsRow}>
            <Text style={[styles.tab, styles.tabActive]}>{t('biorhythms.tabDay')}</Text>
            <Text style={styles.tab}>{t('biorhythms.tabWeek')}</Text>
            <Text style={styles.tab}>{t('biorhythms.tabMonth')}</Text>
          </View>

          {values ? (
            <>
              <View style={styles.ringsRow}>
                {LEVELS.map((l) => (
                  <View key={l.titleKey} style={styles.ring}>
                    <Text style={styles.ringValue}>{formatRingValue(values[l.cycleId], language)}</Text>
                    <Text style={styles.ringCaption}>{t(l.ringCaptionKey)}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.summary}>{t('biorhythms.summary')}</Text>

              {LEVELS.map((l) => (
                <View key={l.titleKey} style={styles.section}>
                  <View style={styles.sectionHeader}>
                    {l.useCareIcon ? <CareHandIcon size={26} /> : <GradientIcon name={l.icon} size={26} />}
                    <Text style={styles.sectionTitle}>{t(l.titleKey)}</Text>
                  </View>
                  <Text style={styles.sectionText}>{t(l.textKey)}</Text>
                  <View style={styles.columns}>
                    <View style={styles.column}>
                      {l.doKeys.map((k) => (
                        <View key={k} style={styles.bulletRow}>
                          <DoIcon size={18} />
                          <Text style={styles.bulletText}>{t(k)}</Text>
                        </View>
                      ))}
                    </View>
                    <View style={styles.column}>
                      {l.dontKeys.map((k) => (
                        <View key={k} style={styles.bulletRow}>
                          <DontIcon size={18} />
                          <Text style={styles.bulletText}>{t(k)}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              ))}
            </>
          ) : (
            // Ghost state (plan-full-completion section I) - same full-
            // replacement pattern HomeScreen's own "no birth date" case
            // already uses (text + a real link to the one screen that
            // unblocks this), not a half-ghosted page that still shows the
            // long narrative summary/per-cycle text for data that doesn't
            // exist yet.
            <View style={styles.noBirthDate}>
              <Text style={styles.noBirthDateText}>{t('biorhythms.noBirthDateText')}</Text>
              <Pressable onPress={() => navigation.navigate('ProfileDateOfBirth', { returnTo: 'Biorhythms' })} hitSlop={6}>
                <Text style={styles.noBirthDateLink}>{t('biorhythms.noBirthDateLink')}</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
      <InfoSheet
        visible={infoVisible}
        onClose={() => setInfoVisible(false)}
        title={BIORHYTHM_INFO_TITLE[language]}
        paragraphs={birthDateNote ? [...BIORHYTHM_INFO_PARAGRAPHS[language], birthDateNote] : BIORHYTHM_INFO_PARAGRAPHS[language]}
      />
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
  titleRow: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: type.listTitle.fontFamily,
    fontSize: type.listTitle.fontSize,
    lineHeight: type.listTitle.lineHeight,
    color: colors.textPrimary,
  },
  tabsRow: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  tab: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    color: colors.textSecondary,
  },
  tabActive: {
    color: colors.textPrimary,
    textDecorationLine: 'underline',
  },
  // Same shape as HomeScreen's own "no birth date" invite - plain text +
  // a real link, not a new ghost treatment invented for this screen.
  noBirthDate: {
    marginTop: 32,
  },
  noBirthDateText: {
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 16 * 1.3,
    color: colors.textPrimary,
  },
  noBirthDateLink: {
    marginTop: 8,
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 16 * 1.5,
    color: colors.violet300,
    textDecorationLine: 'underline',
  },
  ringsRow: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ring: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1.5,
    borderColor: colors.violet300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringValue: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  ringCaption: {
    marginTop: 2,
    fontFamily: fontFamily.regular,
    fontSize: 12,
    color: colors.textSecondary,
  },
  summary: {
    marginTop: 24,
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 16 * 1.4,
    color: colors.textPrimary,
  },
  section: {
    marginTop: 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: 20,
    color: colors.textPrimary,
  },
  sectionText: {
    marginTop: 12,
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 15 * 1.45,
    // White at 75%, not textSecondary - this is a continuation of the
    // section title's content (an explanation), not a UI chrome label
    // (her secondary-color rule, 2026-10-12).
    color: 'rgba(255,255,255,0.75)',
  },
  columns: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 16,
  },
  column: {
    flex: 1,
    gap: 10,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bulletText: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 14 * 1.3,
    color: colors.textPrimary,
  },
});
