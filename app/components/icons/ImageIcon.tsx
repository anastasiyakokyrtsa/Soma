import Svg, { Path, Circle } from 'react-native-svg';

// A plain picture-frame glyph (rounded square + sun + mountain), used only
// by the Journal editor's "Добавить фото"/"Убрать фото" control - no kit
// source file for this exists yet (photo attachment is a brand-new 2026-12-
// 19 feature), so this is drawn directly rather than ported, same simple
// stroke-free fill style as the other icons/ files (BookmarkIcon etc.).
export function ImageIcon({ size = 20, color = '#FFFFFF' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Z"
        stroke={color}
        strokeWidth={1.6}
      />
      <Circle cx={8.5} cy={8.5} r={1.6} fill={color} />
      <Path
        d="M5 17.5 9.5 12.5C10.1 11.8 11.1 11.8 11.7 12.5L14.5 15.5M14 15 16 12.8C16.6 12.1 17.6 12.1 18.2 12.8L19.5 14.3"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
