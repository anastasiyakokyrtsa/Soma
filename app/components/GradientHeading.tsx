import { useState } from 'react';
import { View, Text, Platform, StyleSheet, type TextLayoutEvent, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Text as SvgText, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { gradients } from '../theme';
import { getFontScale } from '../lib/fontScale';

// Shared "screen-headline-as-gradient-SvgText" recipe - RN has no
// gradient-fill `Text`, so every screen title that needs the gradient fill
// (Home/Care/Analytics/Personalization) draws it as SvgText instead. SvgText
// has no `allowFontScaling` equivalent at all - it's deaf to the OS "larger
// text" setting (see lib/fontScale.ts) - and on its own gives no real
// line-wrapping either, so a title hardcoded to a fixed number of lines (as
// Care's and Personalization's own titles used to be, each written
// separately) silently overflows/clips past the screen edge once its
// literal fontSize is scaled up to track that setting, rather than
// reflowing into more lines the way a real wrapped `Text` would (audit
// finding, 2026-12-19 - first caught as a visible clipped title in a
// Chromium screenshot at a simulated larger fontScale, not by inspection
// alone).
//
// Native fix, generalized from HomeScreen's own GreetingHeading (which
// already had to solve this for its variable-length name): measure the real
// text with an invisible plain `Text` first (onTextLayout reports each real
// wrapped line + position - allowFontScaling:false and fontSize already
// scaled by hand here, so it wraps exactly like the visible gradient title
// should), then draw each reported line through SvgText with the gradient.
//
// Web branch: react-native-web's Text never calls onTextLayout with
// per-line data (confirmed by GreetingHeading's own 2026-09-24 history -
// "нет заголовка" on the web link once it switched to this measure
// technique), so the native branch above would stay permanently blank on
// web, not just unscaled - this isn't a cosmetic gap, it's a full missing
// title (caught here on 2026-12-19 while extracting this component: Care's
// and Personalization's own gradient titles rendered empty on web the
// moment they were moved onto this shared measure-based implementation
// without Home's own already-existing web branch). A browser can do
// gradient-filled text natively via CSS background-clip, so this renders a
// real `<Text>` there instead - no measuring needed, and no hand-multiplied
// fontScale either: react-native-web's PixelRatio.getFontScale() always
// hardcodes 1 (see lib/fontScale.ts) because there's no browser API for an
// OS text-size preference to read in the first place, so there's nothing
// real to multiply by here; actual browser zoom already scales a real DOM
// Text correctly on its own, same as any other text on the page.
export function GradientHeading({
  text,
  fontSize,
  fontFamily,
  lineHeightRatio = 1.1,
  align = 'left',
  width,
  gradientId,
  gradientDirection = 'diagonal',
  accessibilityLabel,
  style,
}: {
  text: string;
  fontSize: number;
  fontFamily: string;
  lineHeightRatio?: number;
  align?: 'left' | 'center';
  width: number | `${number}%`;
  gradientId: string;
  gradientDirection?: 'diagonal' | 'horizontal';
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const [lines, setLines] = useState<{ text: string; y: number }[] | null>(null);
  const fontScale = getFontScale();
  const scaledFontSize = fontSize * fontScale;
  const scaledLineHeight = fontSize * lineHeightRatio * fontScale;

  const [c0, c1, c2] = gradients.headingText.colors;
  const [l0, l1, l2] = gradients.headingText.locations;

  if (Platform.OS === 'web') {
    const angleDeg = gradientDirection === 'horizontal' ? 90 : 135;
    const webGradient = {
      backgroundImage: `linear-gradient(${angleDeg}deg, ${c0} ${l0 * 100}%, ${c1} ${l1 * 100}%, ${c2} ${l2 * 100}%)`,
      backgroundClip: 'text',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      color: 'transparent',
    } as object;
    return (
      <View style={[{ width }, style]} accessible accessibilityRole="header" accessibilityLabel={accessibilityLabel ?? text}>
        <Text
          style={[
            { fontFamily, fontSize, lineHeight: fontSize * lineHeightRatio, textAlign: align },
            webGradient,
          ]}
        >
          {text}
        </Text>
      </View>
    );
  }

  const onTextLayout = (e: TextLayoutEvent) => {
    setLines(e.nativeEvent.lines.map((l) => ({ text: l.text, y: l.y + l.height * 0.8 })));
  };

  // Before the first real measurement comes back, reserve one scaled line's
  // worth of height rather than an unscaled guess - avoids a one-frame
  // layout jump that'd be bigger the larger fontScale is.
  const height = lines ? Math.max(...lines.map((l) => l.y)) + fontSize * 0.3 * fontScale : scaledLineHeight * 1.3;
  const y2 = gradientDirection === 'horizontal' ? 0 : 1;

  return (
    <View
      style={[{ width }, style]}
      accessible
      accessibilityRole="header"
      accessibilityLabel={accessibilityLabel ?? text}
    >
      <Text
        style={{
          width: '100%',
          opacity: 0,
          fontFamily,
          fontSize: scaledFontSize,
          lineHeight: scaledLineHeight,
          textAlign: align,
        }}
        allowFontScaling={false}
        onTextLayout={onTextLayout}
      >
        {text}
      </Text>
      {lines ? (
        <Svg width="100%" height={height} style={StyleSheet.absoluteFill}>
          <Defs>
            <SvgLinearGradient id={gradientId} x1="0" y1="0" x2="1" y2={y2}>
              <Stop offset={l0} stopColor={c0} />
              <Stop offset={l1} stopColor={c1} />
              <Stop offset={l2} stopColor={c2} />
            </SvgLinearGradient>
          </Defs>
          {lines.map((l, i) => (
            <SvgText
              key={i}
              x={align === 'center' ? '50%' : 0}
              y={l.y}
              fontSize={scaledFontSize}
              fontFamily={fontFamily}
              textAnchor={align === 'center' ? 'middle' : 'start'}
              fill={`url(#${gradientId})`}
            >
              {l.text}
            </SvgText>
          ))}
        </Svg>
      ) : null}
    </View>
  );
}
