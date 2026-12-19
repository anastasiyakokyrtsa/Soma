import Svg, { Defs, Filter, FeGaussianBlur, Path } from 'react-native-svg';

// Crescent-moon glyph for StoryCompleteScreen's "practice just ended" circle
// - same structural role CheckmarkIcon fills for Breathing/Meditation
// (centered glyph + optional glow, no wrapping box), just a different glyph
// for the "settling into sleep" tone a bedtime story calls for instead of a
// generic checkmark. Standard crescent silhouette (outer disc minus an
// offset inner disc, the same construction Feather's/Material's own "moon"
// icons use) - not a new illustration style, just the expected shape for
// "night/sleep" already used as a design motif elsewhere in the app
// (MoonSunCard).
const MOON_D =
  'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z';
const MOON_VB = { x: 2, y: 2, w: 20, h: 20 };
const MOON_GLOW_PAD_RATIO = 0.3;

export function MoonIcon({ size = 60, color = '#FFFFFF', glow = false }: { size?: number; color?: string; glow?: boolean }) {
  const scale = size / MOON_VB.w;
  const padUnits = glow ? MOON_VB.w * MOON_GLOW_PAD_RATIO : 0;
  const padPx = padUnits * scale;
  const viewBox = `${MOON_VB.x - padUnits} ${MOON_VB.y - padUnits} ${MOON_VB.w + padUnits * 2} ${MOON_VB.h + padUnits * 2}`;

  return (
    <Svg width={size + padPx * 2} height={size + padPx * 2} viewBox={viewBox} fill="none" style={{ margin: -padPx }}>
      {glow ? (
        <>
          <Defs>
            <Filter id="moonGlow" x="-75%" y="-75%" width="250%" height="250%">
              <FeGaussianBlur stdDeviation={1.4} />
            </Filter>
          </Defs>
          <Path d={MOON_D} fill={color} filter="url(#moonGlow)" />
        </>
      ) : null}
      <Path d={MOON_D} fill={color} />
    </Svg>
  );
}
