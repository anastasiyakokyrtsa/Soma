import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Path, Line, Text as SvgText, Defs, RadialGradient, Stop, Rect, Filter, FeGaussianBlur } from 'react-native-svg';
import { colors, fontFamily, glow, radius } from '../theme';
import type { SleepSchedule } from '../lib/onboardingProfile';
import { useT } from '../i18n/useT';
import { getFontScale } from '../lib/fontScale';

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
function wakeHourFromSchedule(sleep: SleepSchedule): number {
  const LOOP_MIN = 720;
  return (((sleep.waketimeMin % LOOP_MIN) + LOOP_MIN) % LOOP_MIN) / 60;
}

function formatClockHour(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const h = Math.floor(normalized);
  const m = Math.round((normalized - h) * 60);
  const carry = m === 60 ? 1 : 0;
  const hh = String((h + carry) % 24).padStart(2, '0');
  const mm = String(carry ? 0 : m).padStart(2, '0');
  return `${hh}:${mm}`;
}

// A generic, documented circadian shape, not a per-person lab measurement:
// primary ~24h alertness rhythm (peaking a few hours after waking) with a
// subtracted Gaussian bump for the well-documented post-lunch dip - the
// standard simplified "two-process" sketch of this curve, not a novel
// model. Expressed purely in hours-since-waking, so the same shape plots
// for every person; only the clock-time label attached to it (see above)
// is person-specific.
const PEAK_OFFSET_HOURS = 4; // peak alertness ~4h after waking (specs' "10-12" window, for a typical ~7-8h waker)
const DIP_OFFSET_HOURS = 8; // post-lunch dip ~8h after waking (specs' "14-16" window)
const WINDOW_HOURS = 16; // a typical waking day's worth of curve to plot

function alertnessAt(hoursAfterWake: number): number {
  const base = 50 + 32 * Math.cos((2 * Math.PI * (hoursAfterWake - PEAK_OFFSET_HOURS)) / 24);
  const dip = 24 * Math.exp(-((hoursAfterWake - DIP_OFFSET_HOURS) ** 2) / (2 * 1.6 ** 2));
  return Math.max(6, Math.min(94, base - dip));
}

const CARD_W = 336;
const CURVE_SAMPLES = 48;
const CHART_H = 96;

function buildPath(chartW: number): string {
  const points: string[] = [];
  for (let i = 0; i <= CURVE_SAMPLES; i++) {
    const frac = i / CURVE_SAMPLES;
    const h = frac * WINDOW_HOURS;
    const x = frac * chartW;
    const y = CHART_H - (alertnessAt(h) / 100) * CHART_H;
    points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return points.join(' ');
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
  const scale = Math.min(width, CARD_W) / CARD_W;
  const chartW = 280 * scale;
  // Separate from `scale` above (card-width scaling, unrelated) - this is
  // the OS "larger text" multiplier SvgText can't read on its own, see
  // lib/fontScale.ts. Lower severity than the SvgText titles this same fix
  // touches elsewhere (this is a small chart caption, not a screen
  // headline), but the same root cause, so caught here too.
  const fontScale = getFontScale();
  const ghost = sleep === null;
  const wakeHour = sleep ? wakeHourFromSchedule(sleep) : 0;
  const dipX = ghost ? 0 : (DIP_OFFSET_HOURS / WINDOW_HOURS) * chartW;
  const dipClockLabel = ghost ? '' : formatClockHour(wakeHour + DIP_OFFSET_HOURS);

  return (
    <View style={[styles.card, { width }]}>
      {/* Same --card-fill recipe as MoonSunCard/NavChip/MiniRitualTile -
          reusing the one established card background, not inventing a new
          one for this new card. */}
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="circadianFill" cx="50%" cy="50%" r="70.7%">
            <Stop offset="0" stopColor="#000000" stopOpacity={0.1} />
            <Stop offset="0.318" stopColor="#000000" stopOpacity={0.1} />
            <Stop offset="1" stopColor={colors.violet300} stopOpacity={0.2} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#circadianFill)" />
      </Svg>
      <View style={styles.whiteWash} pointerEvents="none" />

      <View style={styles.inner}>
        <Text style={[styles.title, { fontSize: 22 * scale, lineHeight: 22 * 1.2 * scale }]}>{t('home.circadianTitle')}</Text>

        <View style={{ width: chartW, height: CHART_H * scale, marginTop: 16 * scale }}>
          <Svg width={chartW} height={CHART_H * scale} viewBox={`0 0 ${chartW} ${CHART_H}`}>
            <Defs>
              <Filter id="circadianGlow" x="-50%" y="-50%" width="200%" height="200%">
                <FeGaussianBlur stdDeviation={glow.chartViolet.blur} />
              </Filter>
            </Defs>
            {ghost ? (
              // Same muted dashed-contour language BiorhythmChart's own
              // ghost mode uses - a flat line, not a demo curve and not
              // empty.
              <Line x1={0} y1={CHART_H / 2} x2={chartW} y2={CHART_H / 2} stroke={colors.textDisabled} strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="6 8" />
            ) : (
              <>
                <Path d={buildPath(chartW)} fill="none" stroke={glow.chartViolet.color} strokeWidth={2} filter="url(#circadianGlow)" />
                <Path d={buildPath(chartW)} fill="none" stroke={colors.violet300} strokeWidth={2} />
                <Line x1={dipX} y1={0} x2={dipX} y2={CHART_H} stroke={colors.textSecondary} strokeOpacity={0.4} strokeWidth={1} strokeDasharray="3 5" />
                <SvgText x={dipX} y={14 * fontScale} fontSize={11 * fontScale} fontFamily={fontFamily.medium} fill={colors.textSecondary} textAnchor="middle">
                  {t('home.circadianDipLabel', { time: dipClockLabel })}
                </SvgText>
              </>
            )}
          </Svg>
        </View>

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
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  whiteWash: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  inner: {
    padding: 16,
    alignItems: 'center',
  },
  title: {
    alignSelf: 'flex-start',
    fontFamily: fontFamily.bold,
    color: colors.textPrimary,
  },
  caption: {
    textAlign: 'center',
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 13 * 1.35,
    color: colors.textSecondary,
  },
  ghostCaption: {
    marginTop: 16,
    textAlign: 'center',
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
