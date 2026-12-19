import Svg, { Circle, Line } from 'react-native-svg';

// Journal main screen's header search toggle (spec 002 §2.3 - "иконка-лупа
// в шапке главного экрана Journal", appears by tap, not a full-size search
// bar by default). No magnifying-glass glyph exists anywhere in the kit's
// own icons-clean set (grepped before adding this) - a plain stroke circle
// + handle is the one universally standard glyph shape with nothing
// product-specific to get wrong by drawing it directly, unlike BackIcon/
// CloseIcon/BookmarkIcon above, which all port a real kit source file.
export function SearchIcon({ size = 20, color = '#FFFFFF' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="10.5" cy="10.5" r="6.5" stroke={color} strokeWidth={2} />
      <Line x1="15.4" y1="15.4" x2="21" y2="21" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}
