import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Platform, useWindowDimensions, type TextLayoutEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Text as SvgText, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, gradients } from '../theme';
import { BiorhythmChart } from '../components/BiorhythmChart';
import { CircadianCard } from '../components/CircadianCard';
import { FocusCard } from '../components/FocusCard';
import { QuoteCard } from '../components/QuoteCard';
import { ProfileIcon } from '../components/icons/ProfileIcon';
import { InfoIcon } from '../components/icons/InfoIcon';
import { StarsBackground } from '../components/StarsBackground';
import { InfoSheet } from '../components/InfoSheet';
import { MoodCheckIn } from '../components/MoodCheckIn';
import { BAR_VIEWBOX_W, BAR_VIEWBOX_H } from '../components/BottomBar';
import { BIORHYTHM_INFO_TITLE, BIORHYTHM_INFO_PARAGRAPHS } from '../content/biorhythmInfo';
import { pickDayParagraphTemplate } from '../content/biorhythmInsight';
import { useT } from '../i18n/useT';
import { useLanguage } from '../i18n/LanguageContext';
import { formatJournalQuoteSeed } from '../lib/journalPrompts';
import { dayParagraphs } from '../i18n/dictionaries/home';
import { getOnboardingBirthDate, getOnboardingName, getOnboardingSleep, subscribeOnboardingProfile } from '../lib/onboardingProfile';
import { addDays, getBiorhythmValues } from '../lib/biorhythm';
import { pickFocusCards } from '../lib/focusRecommendations';
import { pickDailyQuoteBucket, pickDailyQuoteVariant, QUOTE_KEY_SUFFIX } from '../lib/dailyQuote';
import { getFontScale } from '../lib/fontScale';
import { getGreetingKey } from '../lib/greeting';

// WF "Home v2" (Figma node 579:510) - 1:1 from get_design_context + the kit's
// already-finished components (Biorhythm Chart, Moon and Sun Activity, Quote
// Card - reused verbatim, not redesigned - 2026-08-17: "бери оттуда, чтобы в
// точности такое же было"). The screen previously filed here was actually
// the Care screen (wrong Figma link) - see CareScreen.tsx.
const SIDE_MARGIN = 16;

const GAP = {
  // Mood check-in (audit findings #6/#11, built 2026-09-14) sits between
  // the greeting and Биоритмы - it needs to happen before the day's
  // interpretation text is read, not after, so it can't go lower on the
  // screen than this. 32 to greeting (matches the old direct
  // greeting->Биоритмы gap this replaced), 60 down to Биоритмы (the
  // established between-blocks rhythm used everywhere else on this screen).
  greetingToMood: 32,
  moodToBiorhythmTitle: 60,
  titleToChart: 20,
  chartToParagraph: 20,
  // block-to-block gaps: tried unifying to 32 (matching the old direct
  // greetingToBiorhythmTitle gap, since renamed/split above)
  // 2026-08-20, then reverted the same day ("ты наверное прав, давай между
  // блоками вернем 60 пикселей") - back to a uniform 60 for every block
  // transition (not the original non-uniform literal Figma deltas 60/67/110).
  // Renamed from paragraphToMoonsun/moonsunToFocusTitle (2026-12-21): the
  // card now has its own title above it, same shape as every other section
  // on this screen, instead of a title baked inside the card itself.
  paragraphToCircadianTitle: 60,
  circadianTitleToCard: 20,
  circadianToFocusTitle: 60,
  focusTitleToCards: 20,
  cardsToQuote: 60,
};


// 2026-08-19: "тексты ты не сделал разные на каждую дату... на каждую дату
// сделай подходящее описание" - a rule-based generator (pick whichever
// cycle is most extreme) collapsed several different days onto the same
// wording, since only 3 cycles x 2 directions = 6 real templates exist for
// 9 days. Replaced with one hand-written line per day, each read off that
// day's own actual physical/emotional/intellect pattern (see
// BiorhythmChart.tsx's getDayValues for the numbers each of these is
// describing):
// Values below are on the app's current 0-100 scale (no negatives - see
// BiorhythmChart.tsx's yToPct, simplified same-day from an earlier signed
// -100..100 one). The qualitative reads ("X is the low/high point of the
// day") didn't need rewriting when the scale changed, since they're about
// which cycle stands out *relative to the other two on that day*, not about
// hitting a specific absolute number:
// 10: physical 25 emotional 61 intellect 19 - emotional's the outlier (up), body/mind flat-to-low
// 11: physical 47 emotional 43 intellect 8 - intellect notably down, rest steady
// 12: physical 70 emotional 25 intellect 2 - focus almost gone, body strong
// 13: physical 88 emotional 11 intellect 0 - body way up, mind/focus both down
// 14: physical 99 emotional 3 intellect 3 - body very high, mind AND mood both low (not just mood)
// 15: physical 99 emotional 0 intellect 11 - mood at its lowest point of the week, body still strong
// 16: physical 88 emotional 5 intellect 22 - mood still deeply down, body holding
// 17: physical 70 emotional 15 intellect 37 - mood recovering upward, mind holding steady
// 18: physical 47 emotional 30 intellect 52 - intellect's the highlight now, everything else settling
// All 9 used to open with "Сегодня..." - varied the openings so they don't
// all read as the same template with swapped nouns (2026-08-19: "мне не
// нравится что все они одинаково начинаются... как то разнообразь"). Also
// reworked the same day to read less machine-written - the em dash showing
// up in most of them was the specific tell she flagged ("тире часто
// встречается"), swapped for plain commas/periods/colons and less uniform
// sentence rhythm between the 9.
//
// Rewritten again 2026-09-05 per audit findings #3 (wellbeing-safety) and #9
// (claims-reviewer), owner+mentor confirmed: the previous wording stated the
// day's mood/energy as flat fact ("настроение заметно просело") - risks
// reading as a diagnosis and as a self-fulfilling prophecy, and classical
// biorhythm theory has no scientific backing to assert from in the first
// place. Every line now attributes the read to the biorhythm graph itself
// ("биоритм сегодня...", "судя по кривой...") rather than to the person's
// actual state, and softens the graph-to-feeling connection ("может быть
// просто фаза", "причина может быть здесь") instead of asserting it. Same
// underlying per-day pattern and practical suggestion as before (see values
// above) - only the factual/hedged framing changed, not the substance.
// English translation (2026-11-21) keeps this exact hedging - moved to
// i18n/dictionaries/home.ts (dayParagraphs) now that it is bilingual.
//
// 2026-11-22 (brief 001, real-data reactivity): these 9 texts themselves are
// unchanged, but which one shows is no longer "look up calendar day
// `selectedDay`" - there's no calendar day 10-18 any more, the chart below
// now plots real offsets around today's real date. Instead,
// content/biorhythmInsight.ts's pickDayParagraphTemplate matches today's
// actual computed (physical, emotional, intellect) values against whichever
// of these 9 templates' own original pattern is numerically closest, and
// that's the one shown - see that function's own comment for why reusing
// these 9 as a pattern library (rather than writing new copy per possible
// reading) satisfies this brief's success criterion without over-building.

// "Доброе утро, {имя}" needs real dynamic line-wrapping (the name's length
// varies) with a gradient fill - unlike the fixed 2-line headings elsewhere,
// which use a hardcoded 2-line SvgText split. RN has no gradient-fill Text,
// so this measures the real wrapped lines with an invisible plain Text first
// (onTextLayout gives each line's real text + position), then renders each
// line through SvgText with the gradient - same "measure for real, don't
// guess" principle as MoodScale's label-width twins.
// 28 - two rounds of "уменьшим шрифт" (2026-08-19): Figma's literal 36, then
// 34, now 28.
const GREETING_FONT_SIZE = 28;

function GreetingHeading({ text }: { text: string }) {
  const [lines, setLines] = useState<{ text: string; y: number }[] | null>(null);
  // react-native-svg's Text can't read the OS "larger text" setting at all
  // (see lib/fontScale.ts) - scaled by hand here, and `allowFontScaling`
  // turned off on the invisible measuring Text below so its own layout
  // exactly matches what this multiplier draws, rather than relying on RN's
  // own (separate, native-only) auto-scaling to happen to land on the same
  // number (audit finding, 2026-12-19).
  const fontScale = getFontScale();
  const scaledFontSize = GREETING_FONT_SIZE * fontScale;

  const onTextLayout = (e: TextLayoutEvent) => {
    setLines(e.nativeEvent.lines.map((l) => ({ text: l.text, y: l.y + l.height * 0.8 })));
  };

  const height = lines ? Math.max(...lines.map((l) => l.y)) + 12 : 80 * fontScale;

  // Web: react-native-web's Text never calls onTextLayout with per-line data,
  // so `lines` stayed null and the greeting simply didn't render on the web
  // link (her 2026-09-24 screenshot: "нет заголовка"). A browser can do the
  // gradient-filled text natively, so no line measuring is needed there.
  if (Platform.OS === 'web') {
    const [c0, c1, c2] = gradients.headingText.colors;
    const [l0, l1, l2] = gradients.headingText.locations;
    const webGradient = {
      backgroundImage: `linear-gradient(135deg, ${c0} ${l0 * 100}%, ${c1} ${l1 * 100}%, ${c2} ${l2 * 100}%)`,
      backgroundClip: 'text',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      color: 'transparent',
    } as object;
    return (
      <View style={styles.greetingTextWrap} accessible accessibilityRole="header" accessibilityLabel={text}>
        <Text style={[styles.greetingMeasure, { opacity: 1 }, webGradient]}>{text}</Text>
      </View>
    );
  }

  return (
    // accessible+accessibilityLabel on the wrapper collapses the whole
    // subtree into one screen-reader element that reads `text` - without
    // this, VoiceOver/TalkBack have no guaranteed way to read a heading
    // that's drawn as SvgText (for the gradient fill) rather than plain
    // RN Text (audit finding #16, 2026-09-16). Same fix applied to
    // CareScreen's own gradient title.
    <View style={styles.greetingTextWrap} accessible accessibilityRole="header" accessibilityLabel={text}>
      <Text
        style={[styles.greetingMeasure, { fontSize: scaledFontSize, lineHeight: scaledFontSize * 1.1 }]}
        allowFontScaling={false}
        onTextLayout={onTextLayout}
      >
        {text}
      </Text>
      {lines ? (
        <Svg width={270} height={height} style={StyleSheet.absoluteFill}>
          <Defs>
            <SvgLinearGradient id="greetingGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset={gradients.headingText.locations[0]} stopColor={gradients.headingText.colors[0]} />
              <Stop offset={gradients.headingText.locations[1]} stopColor={gradients.headingText.colors[1]} />
              <Stop offset={gradients.headingText.locations[2]} stopColor={gradients.headingText.colors[2]} />
            </SvgLinearGradient>
          </Defs>
          {lines.map((l, i) => (
            <SvgText key={i} x={0} y={l.y} fontSize={scaledFontSize} fontFamily={fontFamily.bold} fill="url(#greetingGrad)">
              {l.text}
            </SvgText>
          ))}
        </Svg>
      ) : null}
    </View>
  );
}

export function HomeScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const [infoVisible, setInfoVisible] = useState(false);
  // Brief 002 (FAB quick-log) - the FAB can edit sleep/cycle from a sheet
  // opened right on top of this already-mounted, already-focused screen, so
  // it needs to actually re-render the moment that happens, not wait for
  // some unrelated state change (see onboardingProfile.ts's own comment on
  // why plain module state alone isn't "reactive enough" any more). This
  // value is never read, only bumped, to force that re-render.
  const [, forceRerender] = useState(0);
  useEffect(() => subscribeOnboardingProfile(() => forceRerender((n) => n + 1)), []);
  const t = useT();
  const { language } = useLanguage();
  // Capped at 380 (the kit's own reference width) but shrinks on anything
  // narrower - was a hardcoded 380 that clipped the axis ("18" cut off) on
  // any phone under 412 logical px wide (2026-08-17 review).
  const chartWidth = Math.min(screenWidth - SIDE_MARGIN * 2, 380);
  // MoonSunCard/FocusCard: 336 is only correct on the Figma reference
  // width (412) - 16 (left margin) + 336 = 352, leaving exactly the 60px
  // trailing gap she measured in Figma before the next card peeks in. A
  // literal 336 on a narrower real device (hers isn't 412 logical px wide)
  // eats into that 60px, or overflows past it entirely - so derive the
  // width from the actual screen instead of hardcoding it (2026-08-20:
  // "если ширина экрана 412, а ширина карточки 336... край карточки
  // не видно, чтобы его увидеть надо скроллить").
  const cardWidth = Math.min(screenWidth - SIDE_MARGIN - 60, 336);
  // -4..4, 0 = today - see BiorhythmChart.tsx's own comment for why this
  // replaced the old fixed "day 10-18" demo selection.
  const [selectedOffset, setSelectedOffset] = useState(0);
  const birthDate = getOnboardingBirthDate();
  const sleep = getOnboardingSleep();
  const today = new Date();
  const todaysValues = birthDate ? getBiorhythmValues(birthDate, addDays(today, selectedOffset)) : null;
  const paragraph = todaysValues ? dayParagraphs[language][pickDayParagraphTemplate(todaysValues)] : null;
  // находка №18 follow-up (2026-11-23) - "Фокус дня" used to be the same 3
  // static cards for everyone; now picked per docs/content/правила-
  // рекомендаций.md's registry (mood/cycle/sleep/biorhythm/composite, in
  // that priority order) - see lib/focusRecommendations.ts for the actual
  // condition checks, not duplicated here.
  const focusCards = pickFocusCards({ birthDate, today });
  // Same signal set/priority as the row above (lib/dailyQuote.ts mirrors
  // focusRecommendations.ts's own P1-P8 split 1:1 now, not folded into fewer
  // buckets) - her catch (2026-12-22) that 4 buckets under-used the same
  // signals "Фокус дня" already splits into 7.
  const quoteBucket = pickDailyQuoteBucket({ birthDate, today });
  const quoteSuffix = QUOTE_KEY_SUFFIX[quoteBucket];
  // Picks between a bucket's real quote variants (currently 1 or 2, see
  // dailyQuote.ts's own QUOTE_VARIANT_COUNT) by calendar day - her ask
  // (2026-12-23) after noticing the same quote two days running.
  const quoteVariant = pickDailyQuoteVariant(quoteSuffix, today);
  const quoteTextKey = `home.quote${quoteSuffix}Text${quoteVariant}`;
  const quoteAuthorKey = `home.quote${quoteSuffix}Author${quoteVariant}`;
  // Real bar height + insets.bottom + a 60px clearance above it - was a flat
  // 160 (2026-08-26, matching Care's own flat number), but a flat value
  // can't track BottomBar's own height, which *grows* by insets.bottom
  // (home indicator / gesture-nav inset), not just shifts position. On an
  // iPhone with a ~34px bottom inset the bar's real total height already
  // eats nearly all of 160, leaving almost no visible gap above it (her
  // 2026-10-01 catch) - Android's smaller/zero inset left real room by
  // comparison, so this never showed up there. Restores the pre-160
  // inset-aware formula this screen used before (see its own prior history
  // in this comment block), which was replaced by the flat number for
  // being "good enough" without having been checked on a big-inset iPhone.
  const bottomBarHeight = BAR_VIEWBOX_H * (Math.min(screenWidth, BAR_VIEWBOX_W) / BAR_VIEWBOX_W);
  const scrollBottomPadding = bottomBarHeight + insets.bottom + 60;

  return (
    // Единый fade-in вход по всему приложению вместо native-stack transition
    // (`animation: 'none'` в RootNavigator) - её явный ask 2026-09-06: "на
    // всех экранах должен быть такой переход для единообразия".
    <Animated.View style={styles.container} entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}>
      {/* Fixed backdrop, not part of the scrollable column (2026-09-05:
          "звезды как бы на одном месте остаются" while content scrolls over
          them) - sized to the viewport, sibling of the ScrollView rather than
          its first child. */}
      <StarsBackground width={screenWidth} height={screenHeight} />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 40, paddingBottom: scrollBottomPadding }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.greetingRow}>
            <GreetingHeading text={t(getGreetingKey(), { name: getOnboardingName() || t('home.defaultGreetingName') })} />
            <Pressable
              onPress={() => navigation.navigate('Profile')}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t('profile.title')}
            >
              <ProfileIcon size={28} />
            </Pressable>
          </View>

        <View style={{ marginTop: GAP.greetingToMood }}>
          <MoodCheckIn />
        </View>

        <View style={[styles.biorhythmHeader, { marginTop: GAP.moodToBiorhythmTitle }]}>
          <View style={styles.biorhythmTitleRow}>
            <Text style={[styles.biorhythmTitle, { lineHeight: 24 * 1.1 }]}>{t('home.biorhythmsTitle')}</Text>
            <Pressable
              onPress={() => setInfoVisible(true)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t('home.biorhythmsA11y')}
            >
              <InfoIcon size={20} color={colors.textPrimary} />
            </Pressable>
          </View>
          <Pressable onPress={() => navigation.navigate('Biorhythms')} hitSlop={8}>
            <Text style={styles.moreLink}>{t('home.biorhythmsDetails')}</Text>
          </Pressable>
        </View>

        <View style={{ marginTop: GAP.titleToChart }}>
          <BiorhythmChart width={chartWidth} birthDate={birthDate} selectedOffset={selectedOffset} onSelectOffset={setSelectedOffset} today={today} />
        </View>

        {paragraph ? (
          <Text style={[styles.paragraph, { marginTop: GAP.chartToParagraph }]}>{paragraph}</Text>
        ) : (
          // No date of birth entered this session (decisions.md 2026-11-21/22
          // #2) - an inviting line + a real link to the one screen that
          // unblocks the chart, instead of the old demo paragraph.
          <View style={{ marginTop: GAP.chartToParagraph }}>
            <Text style={styles.paragraph}>{t('home.noBirthDateText')}</Text>
            <Pressable onPress={() => navigation.navigate('ProfileDateOfBirth', { returnTo: 'Home' })} hitSlop={6}>
              <Text style={styles.noBirthDateLink}>{t('home.noBirthDateLink')}</Text>
            </Pressable>
          </View>
        )}

        {/* specs/001 section 2.6 (decided 2026-12-15, scoped 2026-12-18) -
            replaces the two MoonSunCard instances (Moon/Sun activity, the
            Astrological branch's own content, not this - the Научная -
            branch's Home) at this same spot. 2026-12-21, her catch: this
            used to be the one card left in what was a horizontal scroll
            built for two - no longer needed with a single card, and it was
            narrower than every other block on this screen (`cardWidth`,
            sized for FocusCard's own horizontal-peek row below, not a
            full-width block). Now a plain title + full-width card, same
            shape as Биоритмы/"Что поможет сейчас" above and below it. */}
        <Text style={[styles.focusTitle, { marginTop: GAP.paragraphToCircadianTitle }]}>{t('home.circadianTitle')}</Text>
        <View style={{ marginTop: GAP.circadianTitleToCard }}>
          <CircadianCard
            width={chartWidth}
            sleep={sleep}
            onPressAddSleep={() => navigation.navigate('ProfileSleepSchedule', { returnTo: 'Home' })}
          />
        </View>

        <Text style={[styles.focusTitle, { marginTop: GAP.circadianToFocusTitle }]}>{t('home.focusTitle')}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: GAP.focusTitleToCards }}
          contentContainerStyle={styles.focusScroll}
        >
          {/* Text for the no-signal fallback (home.ts's focus1/2/3, now
              lib/focusRecommendations.ts's P8) was reworded 2026-08-27,
              take 3, specifically to all land on 6 wrapped lines at this
              card width (~34-char/line budget, calibrated off her actual
              screenshot) - "в первой карточке не хватает одной строки, а в
              последней целых две, некрасиво когда пустота". That tuning
              is P8-only; the other scenarios' text (находка №18 follow-up,
              2026-11-23) wasn't wrapped-line-matched against each other the
              same way since they're never shown side by side with each
              other by design (the algorithm picks at most 3 cards total,
              mixing scenarios only when several signals are each low). */}
          {focusCards.map((card, index) => (
            <FocusCard key={`${card.titleKey}-${index}`} width={cardWidth} icon={card.icon} title={t(card.titleKey)} text={t(card.textKey)} />
          ))}
        </ScrollView>

        <View style={{ marginTop: GAP.cardsToQuote }}>
          {/* reuses chartWidth - same min(screenWidth-32,380) cap the kit's
              own 380px reference needs on a narrower-than-380 real device
              (2026-08-20). */}
          <QuoteCard
            width={chartWidth}
            quote={t(quoteTextKey)}
            author={t(quoteAuthorKey)}
            onRespond={() =>
              navigation.navigate('JournalEntryEditor', {
                seedText: formatJournalQuoteSeed(t(quoteTextKey), t(quoteAuthorKey), language),
              })
            }
          />
        </View>
        </View>
      </ScrollView>
      <InfoSheet
        visible={infoVisible}
        onClose={() => setInfoVisible(false)}
        title={BIORHYTHM_INFO_TITLE[language]}
        paragraphs={BIORHYTHM_INFO_PARAGRAPHS[language]}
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
    paddingHorizontal: SIDE_MARGIN,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  greetingTextWrap: {
    width: 270,
  },
  greetingMeasure: {
    width: 270,
    opacity: 0,
    fontFamily: fontFamily.bold,
    fontSize: GREETING_FONT_SIZE,
    lineHeight: GREETING_FONT_SIZE * 1.1,
  },
  biorhythmHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  biorhythmTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  biorhythmTitle: {
    fontFamily: fontFamily.semiBold,
    // 24 - "Биоритмы... уменьшить на 4" (2026-08-19), Figma's literal was 28.
    fontSize: 24,
    lineHeight: 24 * 1.5,
    color: colors.textPrimary,
  },
  moreLink: {
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 16 * 1.5,
    color: colors.violet300,
    textDecorationLine: 'underline',
  },
  paragraph: {
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 16 * 1.2,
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
  // no paddingRight here: this ScrollView already lives inside `content`
  // (paddingHorizontal:SIDE_MARGIN), so its own viewport right edge is
  // already exactly SIDE_MARGIN from the screen edge - adding paddingRight
  // here too double-counted the margin, landing the last card 32px from
  // the edge instead of 16 when scrolled all the way (caught 2026-08-20).
  moonsunScroll: {
    gap: 12,
  },
  focusTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: 22,
    lineHeight: 22 * 1.5,
    color: colors.textPrimary,
  },
  // same double-margin issue as moonsunScroll above - fixed the same way.
  focusScroll: {
    gap: 12,
  },
});
