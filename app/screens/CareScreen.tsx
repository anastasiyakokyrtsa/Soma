import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors, fontFamily, glow } from '../theme';
import { ResourceRing } from '../components/ResourceRing';
import { MiniRitualTile } from '../components/MiniRitualTile';
import { NavChip } from '../components/NavChip';
import { ArticleLinkRow } from '../components/ArticleLinkRow';
import { StarsBackground } from '../components/StarsBackground';
import { TeaIllustrationSway } from '../components/TeaIllustrationSway';
import { GradientHeading } from '../components/GradientHeading';
import { BAR_VIEWBOX_W, BAR_VIEWBOX_H } from '../components/BottomBar';
import { useT } from '../i18n/useT';
import { getOnboardingSleep, getOnboardingCycle, subscribeOnboardingProfile } from '../lib/onboardingProfile';
import { computeEnergy, getCyclePhase, type CyclePhase } from '../lib/energy';
import { FEATURE_CARE_PRACTICES, FEATURE_FAVORITES, FEATURE_AMBIENT_SOUNDS, FEATURE_BREATHING_PRACTICES } from '../lib/featureFlags';

// WF "Care" (Figma node 488:438, "How to do better") - 1:1 from get_design_context
// + the kit's already-finished components (Resource Meter, Mini Ritual Tile,
// Navigation Chip, Article Link Row - all reused as-is, not redesigned).
// Originally mis-filed as HomeScreen.tsx (2026-08-17: she'd linked the wrong
// Figma node) - the real Home screen is HomeScreen.tsx, node 579:510.
//
// Side margin is a literal 16px here, not spacing.screenPadding (20) - nearly
// every node on this frame sits at x=16/17 from the frame edge, a real,
// deliberate difference from the onboarding flow's own margin, not an
// oversight (2026-08-17 review).
const SIDE_MARGIN = 16;
// Gap between the 3 Mini Ritual Tiles - her explicit spec, 2026-08-20.
const TILE_GAP = 12;

// Section-to-section gaps read directly off the Figma frame's own y deltas,
// with one adjustment: the raw gap between "Что поможет сейчас" and the chip
// row measured 108px, but that includes clearance for the Bottom Bar's own
// fixed/floating position in the flattened mockup (it's a real position:fixed
// overlay in the app, not scroll-flow content - see BottomBar.tsx) - using the
// screen's own established 60px rhythm there instead of the inflated raw
// number, consistent with condition->ring and ring->whathelpsnow (also 60).
const GAP = {
  conditionToRing: 60,
  ringToWhatHelps: 60,
  whatHelpsToChips: 60,
  // 60, not the raw Figma-frame delta (132) - her explicit ask, 2026-08-20:
  // "до блока Чай как ритуал должно быть 60. И вообще между всеми
  // дальнейшими блоками" - a uniform 60 between every block transition on
  // this screen now, not a per-pair literal number.
  chipsToTea: 60,
  teaTitleToImage: 20,
  imageToCaption: 20,
  captionToButton: 32,
  buttonToArticlesHeader: 60,
  articlesHeaderToList: 20,
};

// specs/001 section 2.5 (2026-12-18) - cycle phase is shown next to the
// indicator as a separate, non-numeric context element, never joined into
// the indicator's own source line (which is now always just "По сну" -
// there's only ever one real source, so there's no list to join any more).
function cyclePhaseLabelKey(phase: CyclePhase): string {
  return phase === 'menstrual'
    ? 'care.cyclePhaseMenstrual'
    : phase === 'follicular'
      ? 'care.cyclePhaseFollicular'
      : phase === 'ovulation'
        ? 'care.cyclePhaseOvulation'
        : 'care.cyclePhaseLuteal';
}

export function CareScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const t = useT();
  // Brief 002 (FAB quick-log) - same re-render need as HomeScreen's own copy
  // of this effect, see that screen's comment for why plain module-state
  // getters alone no longer cover this screen's cases.
  const [, forceRerender] = useState(0);
  useEffect(() => subscribeOnboardingProfile(() => forceRerender((n) => n + 1)), []);
  const today = new Date();
  const sleep = getOnboardingSleep();
  const cycle = getOnboardingCycle();
  // specs/001 section 2.5 (2026-12-18 decision) - sleep alone, no biorhythm,
  // no cycle in the formula. `null` means no sleep entered at all (the
  // indicator's own hard gate now, not date of birth).
  const energy = computeEnergy({ sleep, today });
  const energyCaption = !energy
    ? t('care.sleepGhostCaption')
    : energy.value < 40
      ? t('care.lowEnergy')
      : energy.value < 70
        ? t('care.mediumEnergy')
        : t('care.highEnergy');
  // Always "По сну" once there's a number to show - the indicator no longer
  // branches on "with/without cycle" (section 2.5: cycle never feeds this
  // number), so there's nothing left to conditionally reveal here any more.
  const energySourcesLine = energy ? `${t('care.energySourcesPrefix')} ${t('care.energySourceSleep')}` : null;
  // Cycle phase - a separate, non-numeric context element next to the
  // indicator (section 2.5, "Вариант C"), shown whenever a real cycle range
  // is on file, independently of whether the indicator itself has a number
  // yet. Not shown for "doesn't apply to me" or "hasn't answered that step"
  // - there's no phase to name in either case.
  const cyclePhaseContext = cycle.range && !cycle.notApplicable ? t('care.cyclePhaseContext', { phase: t(cyclePhaseLabelKey(getCyclePhase(cycle.range, today))) }) : null;
  // 3 tiles + 2×12px gaps + 2×16px side margins, derived from the real
  // screen width instead of MiniRitualTile's own literal 116 - that only
  // held on the Figma reference width, overflowed on a narrower real
  // device ("Медитация" wrapped, the 3rd tile ran off-screen, 2026-08-20:
  // "они у тебя не помещаются на экране... надо чтобы между ними было по
  // 12 пикселей, и как обычно паддинг слева и справа по 16").
  const tileWidth = (screenWidth - SIDE_MARGIN * 2 - TILE_GAP * 2) / 3;
  // Same fix as HomeScreen (2026-10-01) - a flat 160 can't track BottomBar's
  // own height, which grows with insets.bottom rather than just shifting
  // position, so it left almost no visible gap above the bar on an iPhone's
  // bigger bottom inset. See HomeScreen.tsx's own comment for the full story.
  const bottomBarHeight = BAR_VIEWBOX_H * (Math.min(screenWidth, BAR_VIEWBOX_W) / BAR_VIEWBOX_W);
  const scrollBottomPadding = bottomBarHeight + insets.bottom + 60;
  return (
    // Единый fade-in вход по всему приложению (2026-09-06: "на всех
    // экранах должен быть такой переход для единообразия") - см. HomeScreen.
    <Animated.View style={styles.container} entering={FadeIn.duration(550).easing(Easing.inOut(Easing.cubic))}>
      {/* Fixed backdrop, same change as HomeScreen (2026-09-05) - sized to
          the viewport and a sibling of the ScrollView, not part of the
          scrollable column, so it stays put while content scrolls over it. */}
      <StarsBackground width={screenWidth} height={screenHeight} />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 40, paddingBottom: scrollBottomPadding }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.condition}>
          {/* Settings matched to HomeScreen's own "Доброе утро" heading
              (GreetingHeading: fontSize 28, fontFamily.bold) - was 36/
              semiBold, her explicit ask 2026-08-20 ("заголовок сделай по
              настройкам такой же как и на главном").
              2026-12-19 (audit finding - SvgText ignores the OS "larger
              text" setting entirely, see GradientHeading.tsx): this used to
              be its own fixed 2-line SvgText split (`care.headingLine1`/
              `headingLine2`, two separate i18n strings, since renamed/
              merged into one `headingTitle` string) on the theory that a
              known fixed string doesn't need HomeScreen's real-measured-
              wrap technique - true at the normal font scale, but a Chromium
              screenshot at a simulated larger fontScale showed the 2nd line
              clipped clean off the right edge once its literal fontSize
              grew without re-wrapping. Now shares GreetingHeading's own
              technique (via the extracted GradientHeading component) so it
              reflows into however many lines it actually needs at any font
              scale instead of a hardcoded 2. */}
          <GradientHeading
            text={t('care.headingTitle')}
            fontSize={28}
            fontFamily={fontFamily.bold}
            width="100%"
            gradientId="conditionGrad"
          />
          <Text style={styles.subtitle}>{t('care.subtitle')}</Text>
        </View>

        <View style={{ marginTop: GAP.conditionToRing }}>
          {/* specs/001 section 2.5 - the indicator's own name, shown in both
              states (not only once it has a real number), same way
              BiorhythmChart's ring labels stay visible (just dimmed) in its
              own ghost mode. */}
          <Text style={styles.indicatorTitle}>{t('care.indicatorTitle')}</Text>
          <ResourceRing value={energy?.value ?? 0} caption={energyCaption} ghost={!energy} />
          {energySourcesLine ? <Text style={styles.energySourcesLine}>{energySourcesLine}</Text> : null}
          {!energy ? (
            <View style={styles.missingDataChips}>
              <NavChip
                icon="sleep"
                label={t('care.sleepGhostCta')}
                onPress={() => navigation.navigate('ProfileSleepSchedule', { returnTo: 'Care' })}
              />
            </View>
          ) : null}
          {/* Cycle phase - a separate, non-numeric context element, visually
              set apart from the ring's own number/source line (section 2.5
              "Вариант C"): never joined into `energySourcesLine`, doesn't
              change when sleep is missing or present. */}
          {cyclePhaseContext ? <Text style={styles.cyclePhaseContext}>{cyclePhaseContext}</Text> : null}
        </View>

        <View style={[styles.whatHelps, { marginTop: GAP.ringToWhatHelps }]}>
          <Text style={styles.sectionTitle}>{t('care.whatHelpsTitle')}</Text>
          <View style={styles.tilesRow}>
            {/* Used to open straight into the app's one box-breathing
                practice (WF 25-28, 2026-08-27) - now routes through
                BreathingListScreen's picker since content/breathing.ts has
                3 practices (owner-approved, 2026-12-19). `time` is still
                box breathing's own real length (6 reps x 16s = 96s, rounded
                to "2 мин" as of 2026-08-28 - see content/breathing.ts) since
                this tile shows one specific practice, not the whole list -
                FEATURE_BREATHING_PRACTICES off falls back to the old direct
                single-practice route. */}
            <MiniRitualTile
              width={tileWidth}
              icon="breathingCircle"
              title={t('care.tileBreathing')}
              time={t('care.timeMinutes', { n: 2 })}
              onPress={() => navigation.navigate(FEATURE_BREATHING_PRACTICES ? 'BreathingList' : 'BreathingInfo')}
            />
            {/* explicit break, not left to auto-wrap. iconMarginBottom
                restored (31, not the default 44) to compensate for this
                title's real 2nd line - the fixed-title-height trick that
                made this override unnecessary was tried and reverted the
                same day (left a dead gap under 1-line titles - see
                MiniRitualTile.tsx). 31 = 44 - 12*1.1 (one line's worth of
                the 12px title size, after 2026-10-01's 13->12 drop for
                "Медитация").
                Brief: Care's 2 remaining disabled tiles (2026-12-19) - real
                destination now (AmbientListScreen, category "nature"), same
                live-wiring pattern as the Meditation tile below, behind
                FEATURE_AMBIENT_SOUNDS. `time` no longer applies (it's a
                loop, not a fixed-length session) - replaced with the same
                loop label the list screen itself shows on each track card,
                not a fabricated duration. */}
            <MiniRitualTile
              width={tileWidth}
              icon="seaWaves"
              title={t('care.tileNature')}
              time={t('ambient.tileLoopLabel')}
              iconMarginBottom={31}
              onPress={FEATURE_AMBIENT_SOUNDS ? () => navigation.navigate('AmbientList', { category: 'nature' }) : undefined}
              available={FEATURE_AMBIENT_SOUNDS}
              soonLabel={t('tea.soonBadge')}
            />
            {/* Plan section B - was rendered with no onPress even though the
                route already existed and works from the chip row below
                (FEATURE_CARE_PRACTICES); same destination, now from both
                places, same as Breathing already does. */}
            <MiniRitualTile
              width={tileWidth}
              icon="lotus"
              title={t('care.tileMeditation')}
              time={t('care.timeMinutes', { n: 10 })}
              onPress={FEATURE_CARE_PRACTICES ? () => navigation.navigate('MeditationList') : undefined}
              available={FEATURE_CARE_PRACTICES}
              soonLabel={t('tea.soonBadge')}
            />
          </View>
        </View>

        <View style={[styles.chipsRow, { marginTop: GAP.whatHelpsToChips }]}>
          {/* windyWeather, not breathingCircle - her reference screenshot
              shows a cloud+wind glyph for "Дыхание" here, not the
              concentric-circles icon Mini Ritual Tile uses for the same
              word - different context, different kit icon (2026-08-20:
              "иконки такие же к словам, бери из кита"). Brief 003 - this
              chip was the dead tap findings.md #1 called out even though
              the practice itself already existed (the Mini Ritual Tile
              above already leads to it) - same destination, now from both
              places. */}
          <NavChip
            icon="windyWeather"
            label={t('care.chipBreathing')}
            onPress={() => navigation.navigate(FEATURE_BREATHING_PRACTICES ? 'BreathingList' : 'BreathingInfo')}
          />
          {/* Brief: Care's 2 remaining disabled tiles (2026-12-19) - real
              destination now (AmbientListScreen, category "nature"), same
              destination as the Mini Ritual Tile above, behind
              FEATURE_AMBIENT_SOUNDS. */}
          <NavChip
            icon="largeTree"
            label={t('care.chipNature')}
            onPress={FEATURE_AMBIENT_SOUNDS ? () => navigation.navigate('AmbientList', { category: 'nature' }) : undefined}
            available={FEATURE_AMBIENT_SOUNDS}
            soonLabel={t('tea.soonBadge')}
          />
          <NavChip
            icon="meditationFigure"
            label={t('care.chipMeditations')}
            onPress={FEATURE_CARE_PRACTICES ? () => navigation.navigate('MeditationList') : undefined}
            available={FEATURE_CARE_PRACTICES}
            soonLabel={t('tea.soonBadge')}
          />
          <NavChip
            icon="pegasus"
            label={t('care.chipStories')}
            onPress={FEATURE_CARE_PRACTICES ? () => navigation.navigate('StoriesList') : undefined}
            available={FEATURE_CARE_PRACTICES}
            soonLabel={t('tea.soonBadge')}
          />
          {/* Brief: Care's 2 remaining disabled tiles (2026-12-19) - real
              destination now (AmbientListScreen, category "music"), behind
              FEATURE_AMBIENT_SOUNDS. No Mini Ritual Tile counterpart for
              this one (the original WF only ever had a chip for Music, not
              a tile - CareScreen's tiles row has always been Дыхание/Звуки
              природы/Медитация, 3 slots, not 4). */}
          <NavChip
            icon="cello"
            label={t('care.chipMusic')}
            onPress={FEATURE_AMBIENT_SOUNDS ? () => navigation.navigate('AmbientList', { category: 'music' }) : undefined}
            available={FEATURE_AMBIENT_SOUNDS}
            soonLabel={t('tea.soonBadge')}
          />
          {/* ADR 002 section 8 / specs/001 section 9 ("Favorites") - "ещё
              один NavChip в уже существующем ряду чипов... разместить его
              последним в ряду, после «Музыка», не первым: это личное,
              растущее со временем место, а не категория практик сама по
              себе." Not gated by FEATURE_CARE_PRACTICES - Favorites is its
              own flag/workstream, independent of the meditation/story
              content flows. */}
          {FEATURE_FAVORITES ? (
            <NavChip icon="bookmark" label={t('favorites.chipLabel')} onPress={() => navigation.navigate('Favorites')} />
          ) : null}
        </View>

        <View style={[styles.section, { marginTop: GAP.chipsToTea }]}>
          <Text style={styles.sectionTitle}>{t('care.teaSectionTitle')}</Text>
          {/* No glow behind the artwork anymore - several attempts never
              confirmed working and the last one produced a visible ghost-
              layer bug during the sway animation. See
              TeaIllustrationSway.tsx (renamed from ...Glow.tsx) for the
              full history and the sway's own two-band technique. */}
          <View style={{ alignSelf: 'center', marginTop: GAP.teaTitleToImage }}>
            <TeaIllustrationSway />
          </View>
          <Text style={[styles.teaCaption, { marginTop: GAP.imageToCaption }]}>
            {t('care.teaCaptionLine1')}
            {'\n'}
            {t('care.teaCaptionLine2')}
          </Text>
          <Pressable
            style={({ pressed }) => [styles.teaButton, { marginTop: GAP.captionToButton }, pressed && styles.teaButtonPressed]}
            onPress={() => navigation.navigate('TeaCategories')}
          >
            <Text style={styles.teaButtonLabel}>{t('care.teaButton')}</Text>
          </Pressable>
        </View>

        <View style={[styles.section, { marginTop: GAP.buttonToArticlesHeader }]}>
          <Text style={styles.sectionTitle}>{t('care.articlesSectionTitle')}</Text>
          <Text style={styles.sectionDesc}>{t('care.articlesSectionDesc')}</Text>
          <View style={[styles.articlesList, { marginTop: GAP.articlesHeaderToList }]}>
            <ArticleLinkRow
              icon="water"
              title={t('care.article1Title')}
              subtitle={t('care.article1Subtitle')}
              onPress={() => navigation.navigate('ArticleWater')}
            />
            {/* Both rows below were rendered with a no-op Pressable and a
                placeholder icon (moonSymbol/battery - unrelated to either
                article's real topic) since neither screen existed yet.
                Brief 003 builds the screens; icons swapped to match each
                article's actual topic (sun = light, clock = pauses/rest -
                same icons used as ArticleReaderScreen's own fallback cover
                glyph for each, see content/articleLight.ts/
                articlePauses.ts) instead of keeping the old placeholders. */}
            <ArticleLinkRow
              icon="sun"
              title={t('care.article2Title')}
              subtitle={t('care.article2Subtitle')}
              onPress={() => navigation.navigate('ArticleLight')}
            />
            <ArticleLinkRow
              icon="clock"
              title={t('care.article3Title')}
              subtitle={t('care.article3Subtitle')}
              onPress={() => navigation.navigate('ArticlePauses')}
            />
            {/* Plan section B/H - was a Pressable with no onPress, despite
                the underline promising a real destination. Only 3 articles
                exist, so this is a deliberately tiny list screen
                (ArticlesListScreen.tsx), not a second content system. */}
            <Pressable onPress={() => navigation.navigate('ArticlesList')}>
              <Text style={styles.allArticles}>{t('care.allArticles')}</Text>
            </Pressable>
          </View>
        </View>
        </View>
      </ScrollView>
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
  condition: {
    gap: 12,
  },
  subtitle: {
    fontFamily: fontFamily.medium,
    fontSize: 18,
    lineHeight: 18 * 1.1,
    color: colors.textPrimary,
  },
  // Small, quiet, under the ring's own caption - decisions.md 2026-11-21/22
  // #2's "без выделения виноватого источника" means this reads as a plain
  // fact, not a warning, so it gets the same muted weight as a caption, not
  // alert styling.
  energySourcesLine: {
    marginTop: 4,
    textAlign: 'center',
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: colors.textSecondary,
  },
  missingDataChips: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  // specs/001 section 2.5 - the indicator's own name, a plain small label
  // above the ring (not inside it, not the ring's own caption below the
  // number), shown regardless of whether the ring has a real value yet.
  indicatorTitle: {
    marginBottom: 8,
    textAlign: 'center',
    fontFamily: fontFamily.medium,
    fontSize: 14,
    color: colors.textSecondary,
  },
  // Deliberately a distinct style from `energySourcesLine` (not reusing it
  // verbatim) - section 2.5 is explicit that this context element must read
  // as visually separate, never merged into the ring's own number/source
  // line.
  cyclePhaseContext: {
    marginTop: 12,
    textAlign: 'center',
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 13 * 1.35,
    color: colors.textSecondary,
  },
  whatHelps: {},
  // All 3 section titles ("Что поможет сейчас"/"Чай как ритуал"/"О теле и
  // ритмах") now share this one style - was 26px ExtraBold, with "Что
  // поможет сейчас" already overridden to 24px SemiBold; her explicit ask,
  // 2026-08-20: "заголовки сделай консистентно, такие же как Что поможет
  // сейчас" - made that the shared baseline instead of a one-off override.
  sectionTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: 24,
    lineHeight: 24 * 1.1,
    color: colors.textPrimary,
  },
  sectionDesc: {
    marginTop: 8,
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 16 * 1.1,
    color: colors.textPrimary,
  },
  tilesRow: {
    marginTop: 20,
    flexDirection: 'row',
    gap: TILE_GAP,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 11,
  },
  section: {},
  teaCaption: {
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 16 * 1.1,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  teaButton: {
    height: 60,
    borderRadius: 16,
    backgroundColor: colors.violet400,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 0px ${glow.btn.blur}px ${glow.btn.color}`,
  },
  // Standing rule for every primary CTA in this app (feedback_rn_app_ui_defaults) -
  // was missing here since this button was never actually wired up before.
  teaButtonPressed: {
    backgroundColor: colors.violet300,
    boxShadow: `0px 0px 15px ${colors.violet300}`,
    transform: [{ scale: 0.97 }],
  },
  teaButtonLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 18,
    color: colors.bg0,
  },
  articlesList: {
    gap: 12,
  },
  allArticles: {
    marginTop: 8,
    fontFamily: fontFamily.regular,
    fontSize: 16,
    color: '#E0DBFF',
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
