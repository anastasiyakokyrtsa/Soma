import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Path, Line, Text as SvgText, Defs, LinearGradient, Stop, Filter, FeGaussianBlur } from 'react-native-svg';
import { colors, fontFamily, glow } from '../theme';
import type { SleepSchedule } from '../lib/onboardingProfile';
import { useT } from '../i18n/useT';
import { getFontScale } from '../lib/fontScale';
import { GradientIcon } from './icons/GradientIcon';
import {
  DIP_OFFSET_HOURS,
  PEAK_OFFSET_HOURS,
  WINDOW_HOURS,
  alertnessAt,
  formatClockHour,
  getDipClockLabel,
  getPeakClockLabel,
  wakeHourFromSchedule,
} from '../lib/circadian';

// Replaces the two MoonSunCard instances that used to sit here
// (specs/001-personalizatsiya-home-care-analytics.md section 2.6) - Moon/Sun
// are Astrological-branch content (CLAUDE.md's own "don't mix branch
// content" rule), and the cards themselves had zero interactive elements
// behind them (recording-findings-2026-12-15-dataflow.md). "Циркадный ритм"
// is the Научная-branch replacement: the one real, well-documented circadian
// feature this app can show today without a new integration - the afternoon
// attention dip (~14:00-16:00 for a typical schedule), shifted by the
// person's own usual sleep schedule rather than shown as one fixed curve for
// everyone.
//
// Real, honest limitation worth stating here rather than quietly working
// around it: `SleepSchedule` (lib/onboardingProfile.ts) only ever stores a
// *duration* - `bedtimeMin`/`waketimeMin` are positions on SleepWheelPicker's
// own 12h loop, and every other consumer in this codebase (lib/energy.ts,
// lib/focusRecommendations.ts, ProfileScreen.tsx) only ever reads the
// difference between them, never an absolute clock hour. There is no stored
// field anywhere in the app for "what time do you actually wake up."
//
// This card still needs *some* real wake hour to shift by, so
// `wakeHourFromSchedule` below reads `waketimeMin` directly as
// minutes-after-midnight (0 = the dial's "12" mark = 00:00, so the
// reconstructed hour always lands in the 00:00-12:00 window). That's a
// reconstruction, not a stored fact - but it's internally consistent with
// this component's own default (waketimeMin=510 -> 08:30, an ordinary wake
// time), and the overwhelming majority of real wake times fall in that same
// 00:00-12:00 window regardless of what the dial's "12" mark was ever
// literally meant to anchor to. Flagging this plainly for a future real
// "wake time" field if this ever needs to be exact - the card's own
// on-screen copy already says "approximate," never "measured," specifically
// because of this.
//
// What's actually personalized: the curve's own *shape* (peak ~4h after
// waking, dip ~8h after waking) is a generic, documented circadian sketch,
// identical in shape for every person - specs/001 section 2.6 is explicit
// that Soma has no grounds to claim a lab-measured personal curve. What
// genuinely changes per person is the real clock-time window the dip
// label states, computed from their own reconstructed wake hour, not a
// static string.
//
// `wakeHourFromSchedule`/`formatClockHour`/`alertnessAt`/the offset
// constants used to live here; extracted to `lib/circadian.ts` (2026-12-19)
// so AnalyticsScreen's compact "Циркадный ритм" tile reads the exact same
// computation instead of a second parallel one - see that file for the
// shared definitions.

const CARD_W = 336;
const CURVE_SAMPLES = 48;
const CHART_H = 96;
// 14 -> 20, her ask ("чуть крупнее") - also easier to center precisely on
// the curve at this size than it was to judge at 14.
const PEAK_ICON_SIZE = 20;

function curvePoints(chartW: number): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i <= CURVE_SAMPLES; i++) {
    const frac = i / CURVE_SAMPLES;
    const h = frac * WINDOW_HOURS;
    points.push({ x: frac * chartW, y: CHART_H - (alertnessAt(h) / 100) * CHART_H });
  }
  return points;
}

function buildPath(points: { x: number; y: number }[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

// ui-designer consult 2026-12-21 (recommendation #1): closes the stroke
// path back down to the baseline so it can be filled, giving the curve
// visual mass instead of a bare line. Same points as the stroke above -
// not a second curve to keep in sync.
function buildAreaPath(points: { x: number; y: number }[], chartW: number): string {
  return `${buildPath(points)} L${chartW.toFixed(1)},${CHART_H} L0,${CHART_H} Z`;
}

function yAt(points: { x: number; y: number }[], x: number): number {
  // Nearest sample - CURVE_SAMPLES (48) over a 16h window is already finer
  // than this marker needs to be pixel-exact.
  let closest = points[0];
  for (const p of points) if (Math.abs(p.x - x) < Math.abs(closest.x - x)) closest = p;
  return closest.y;
}

export function CircadianCard({
  width = CARD_W,
  sleep,
  onPressAddSleep,
}: {
  width?: number;
  // null = no sleep schedule entered this session - same hard gate the
  // "Отражение сна" indicator uses now (specs/001 section 2.5), not date of
  // birth. Renders the same track-only/CTA ghost language as
  // ResourceRing/BiorhythmChart instead of a demo curve.
  sleep: SleepSchedule | null;
  onPressAddSleep: () => void;
}) {
  const t = useT();
  // 2026-12-21, her catch: `scale` used to saturate at 1 once `width`
  // reached CARD_W (336) - a leftover from when this card's own CARD_W was
  // the narrower horizontal-scroll card width it used to render at. Now
  // that Home always passes the full content width (often wider than 336
  // on a real phone - 16px side margins, not this card's own old 336 cap),
  // capping `chartW` there left real empty gutter on both sides instead of
  // the chart actually reaching those same 16px margins like every other
  // block on the screen. Uncapped now - scale (and therefore the chart)
  // grows with the real available width instead of maxing out early.
  const scale = width / CARD_W;
  const chartW = width;
  // Separate from `scale` above (card-width scaling, unrelated) - this is
  // the OS "larger text" multiplier SvgText can't read on its own, see
  // lib/fontScale.ts. Lower severity than the SvgText titles this same fix
  // touches elsewhere (this is a small chart caption, not a screen
  // headline), but the same root cause, so caught here too.
  const fontScale = getFontScale();
  const ghost = sleep === null;
  const chartH = CHART_H * scale;
  const points = ghost ? [] : curvePoints(chartW);
  const dipX = ghost ? 0 : (DIP_OFFSET_HOURS / WINDOW_HOURS) * chartW;
  const peakX = ghost ? 0 : (PEAK_OFFSET_HOURS / WINDOW_HOURS) * chartW;
  const peakY = ghost ? 0 : (yAt(points, peakX) / CHART_H) * chartH;
  const dipClockLabel = ghost || !sleep ? '' : getDipClockLabel(sleep);
  const peakClockLabel = ghost || !sleep ? '' : getPeakClockLabel(sleep);
  // ui-designer consult 2026-12-21 (recommendation #2): a real hour axis
  // under the chart - wake / peak / dip / end of the plotted window, each a
  // real clock time computed the same way the dip label already was, not
  // invented tick marks.
  const wakeClockLabel = ghost || !sleep ? '' : formatClockHour(wakeHourFromSchedule(sleep));
  const endClockLabel = ghost || !sleep ? '' : formatClockHour(wakeHourFromSchedule(sleep) + WINDOW_HOURS);

  return (
    <View style={{ width }}>
      {/* 2026-12-21, ui-designer consult (recommendation #5a): dropped this
          card's own background/border - BiorhythmChart, the sibling section
          this card now matches in width/placement, has no card chrome
          either and gets its "designed" read entirely from content density
          (axis, gridlines, rings). Keeping a small-card wash here on a
          full-width hero section was the mismatch driving most of the
          "too simple" read, more than any one missing visual ingredient. */}
      <View style={{ width: chartW, height: chartH, alignSelf: 'center' }}>
        <Svg width={chartW} height={chartH} viewBox={`0 0 ${chartW} ${CHART_H}`}>
          <Defs>
            <Filter id="circadianGlow" x="-50%" y="-50%" width="200%" height="200%">
              <FeGaussianBlur stdDeviation={glow.chartViolet.blur} />
            </Filter>
            <LinearGradient id="circadianAreaFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.violet300} stopOpacity={0.3} />
              <Stop offset="1" stopColor={colors.violet300} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          {ghost ? (
            // Same muted dashed-contour language BiorhythmChart's own
            // ghost mode uses - a flat line, not a demo curve and not
            // empty.
            <Line x1={0} y1={CHART_H / 2} x2={chartW} y2={CHART_H / 2} stroke={colors.textDisabled} strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="6 8" />
          ) : (
            <>
              <Path d={buildAreaPath(points, chartW)} fill="url(#circadianAreaFill)" />
              <Path d={buildPath(points)} fill="none" stroke={glow.chartViolet.color} strokeWidth={2} filter="url(#circadianGlow)" />
              <Path d={buildPath(points)} fill="none" stroke={colors.violet300} strokeWidth={2} />
              <Line x1={dipX} y1={0} x2={dipX} y2={CHART_H} stroke={colors.textSecondary} strokeOpacity={0.4} strokeWidth={1} strokeDasharray="3 5" />
              <SvgText x={dipX} y={14 * fontScale} fontSize={11 * fontScale} fontFamily={fontFamily.medium} fill={colors.textSecondary} textAnchor="middle">
                {t('home.circadianDipLabel', { time: dipClockLabel })}
              </SvgText>
            </>
          )}
        </Svg>
        {/* Sun marker at the peak (ui-designer recommendation #3) - a real
            RN view overlaid on the chart, not nested SVG markup, since
            GradientIcon is its own standalone <Svg> with its own viewBox. */}
        {!ghost ? (
          <View
            style={[styles.peakIcon, { left: peakX - PEAK_ICON_SIZE / 2, top: peakY - PEAK_ICON_SIZE / 2 }]}
            accessibilityLabel={t('home.circadianPeakA11y', { time: peakClockLabel })}
          >
            <GradientIcon name="sun" size={PEAK_ICON_SIZE} />
          </View>
        ) : null}
      </View>

      {!ghost ? (
        // Absolutely positioned at each label's real x-fraction of chartW
        // (0 / PEAK_OFFSET/WINDOW / DIP_OFFSET/WINDOW / 1) - flexbox
        // space-between would distribute 4 labels evenly instead, which
        // doesn't match where the peak/dip actually sit on the curve above
        // (4h and 8h into a 16h window land at 25%/50%, not the 33%/66% an
        // even 4-way split would put them).
        <View style={[styles.axisRow, { width: chartW, alignSelf: 'center' }]}>
          <Text style={[styles.axisLabel, { left: 0 }]}>{wakeClockLabel}</Text>
          {/* -14 is a rough half-width for a short "HH:MM" label at this
              font size - not pixel-exact centering (no good RN-Web-safe way
              to center on an unmeasured string), but close enough to read
              as "under the point" instead of visibly offset from it. */}
          <Text style={[styles.axisLabel, { left: peakX - 14 }]}>{peakClockLabel}</Text>
          <Text style={[styles.axisLabel, { left: dipX - 14 }]}>{dipClockLabel}</Text>
          <Text style={[styles.axisLabel, styles.axisLabelEnd]}>{endClockLabel}</Text>
        </View>
      ) : null}

      {ghost ? (
        <>
          <Text style={styles.ghostCaption}>{t('home.circadianGhostText')}</Text>
          <Pressable onPress={onPressAddSleep} hitSlop={6} style={{ marginTop: 8 }}>
            <Text style={styles.ghostLink}>{t('home.circadianGhostCta')}</Text>
          </Pressable>
        </>
      ) : (
        <Text style={[styles.caption, { marginTop: 12 * scale }]}>{t('home.circadianApproxNote')}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  peakIcon: {
    position: 'absolute',
  },
  // Non-interactive reference labels, not BiorhythmChart's selectable axis -
  // textTertiary (muted) rather than textPrimary/bold, so it reads as quiet
  // context, not another control to tap. `height` fixed (not flex-sized by
  // content) since every label inside is `position:'absolute'`.
  axisRow: {
    height: 14,
    marginTop: 4,
  },
  axisLabel: {
    position: 'absolute',
    fontFamily: fontFamily.medium,
    fontSize: 11,
    color: colors.textTertiary,
  },
  axisLabelEnd: {
    right: 0,
  },
  // 2026-12-21, her ask: left-align, matching every other body text block
  // on Home (e.g. the biorhythm paragraph, which has no textAlign override
  // at all - plain left is this screen's own default, not a new choice).
  caption: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 13 * 1.35,
    color: colors.textSecondary,
  },
  ghostCaption: {
    marginTop: 16,
    fontFamily: fontFamily.regular,
    fontSize: 14,
    color: colors.textDisabled,
  },
  ghostLink: {
    fontFamily: fontFamily.medium,
    fontSize: 15,
    color: colors.violet300,
    textDecorationLine: 'underline',
  },
});
