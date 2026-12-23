import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors, fontFamily } from '../theme';
import { useT } from '../i18n/useT';

// Replaces the old kit-sourced nightscape-background card (her mentor's
// "инородная" catch, 2026-12-22) - that version painted a literal scene,
// structurally different from every other Home section's abstract
// glow/line/gradient language. Settled after ~15 explored directions (A-Q,
// some with Codex's input) on: no card/background image at all, a short
// centered gradient-faded hairline, centered text, and a soft violet
// "neon" glow behind the quote itself (true hollow-letter outline isn't
// cross-platform in RN - this is a colored textShadow glow behind solid
// fill, the closest available approximation - see `text` style below).
// `onRespond` wires "Откликается?" to Home's own navigation (HomeScreen.tsx)
// - this component stays navigation-agnostic on purpose, same pattern as
// every other Home sub-card that takes an onPress rather than importing
// navigation itself.
export function QuoteCard({
  quote,
  author,
  width = 380,
  onRespond,
}: {
  quote: string;
  author: string;
  width?: number;
  onRespond?: () => void;
}) {
  const t = useT();
  const scale = Math.min(width, 380) / 380;
  const lineWidth = 110 * scale;
  return (
    <View style={{ width, alignItems: 'center' }}>
      <Svg width={lineWidth} height={2} style={{ marginBottom: 20 * scale }}>
        <Defs>
          <LinearGradient id="quoteLine" x1="0" y1="0" x2={lineWidth} y2="0" gradientUnits="userSpaceOnUse">
            <Stop offset={0} stopColor="rgba(168,156,248,0)" />
            <Stop offset={0.5} stopColor="rgba(168,156,248,0.95)" />
            <Stop offset={1} stopColor="rgba(168,156,248,0)" />
          </LinearGradient>
        </Defs>
        <Path d={`M0 1H${lineWidth}`} stroke="url(#quoteLine)" strokeWidth={1} />
      </Svg>
      <Text style={[styles.label, { marginBottom: 14 * scale }]}>{t('home.quoteLabel')}</Text>
      <Text style={[styles.text, { fontSize: 20 * scale, lineHeight: 20 * 1.45 * scale, marginBottom: 14 * scale }]}>{quote}</Text>
      <Text style={[styles.author, { fontSize: 14 * scale }]}>{author}</Text>
      {onRespond ? (
        <Pressable style={[styles.invite, { marginTop: 10 * scale }]} onPress={onRespond} hitSlop={8}>
          <Text style={styles.inviteText}>{t('home.quoteRespondCta')}</Text>
          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" style={{ marginLeft: 6 }}>
            <Path d="M9 6l6 6-6 6" stroke={colors.violet300} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fontFamily.semiBold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    textAlign: 'center',
    color: colors.textSecondary,
  },
  // True italic font file (fontFamily.mediumItalic), not `fontStyle:
  // 'italic'` on the upright family - iOS doesn't synthesize/slant a custom
  // font the way Android does (same fix this component already needed once
  // before, 2026-10-01).
  text: {
    fontFamily: fontFamily.mediumItalic,
    textAlign: 'center',
    color: '#F3EEFF',
    textShadowColor: colors.violet400,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  author: {
    fontFamily: fontFamily.medium,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  invite: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inviteText: {
    fontFamily: fontFamily.semiBold,
    fontSize: 14,
    color: colors.violet300,
  },
});
