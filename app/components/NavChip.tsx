import { useState } from 'react';
import { Pressable, View, Text, StyleSheet, type LayoutChangeEvent } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { colors, fontFamily, radius } from '../theme';
import { GradientIcon, type GradientIconName } from './icons/GradientIcon';

// Ports UI Kit's "Navigation Chip" (.nav-chip, style.css ~L364) - WF Home's
// practice-shortcut row (Дыхание/Звуки природы/Медитации/Сказки/
// Успокаивающая музыка). Border only appears on press in the kit (no
// standing ring at rest) - RN-safe transparent->borderVioletFlat swap,
// same pattern as OptionRow/SelectChip/MiniRitualTile.
export function NavChip({
  icon,
  label,
  onPress,
  available = true,
  soonLabel,
}: {
  icon: GradientIconName;
  label: string;
  onPress?: () => void;
  // Brief 003 - "Звуки природы"/"Музыка" have no real audio file in the
  // project yet (decisions.md 2026-11-21/22 #6: player interface is next
  // cycle's work, once real audio exists), so they need the same "visible
  // unavailable state, not a silent dead tap" treatment
  // TeaCategoriesScreen/AnalyticsScreen already use elsewhere, not a third
  // ad-hoc style for the same problem. `true` (every other chip) renders
  // exactly as before this prop existed.
  available?: boolean;
  // Caller passes its own already-translated string (same "chip knows
  // nothing about i18n" contract this component already had for `label`),
  // not a hardcoded default here.
  soonLabel?: string;
}) {
  // Real --card-fill port (was colors.cardFillFallback, the same flat
  // stand-in MoonSunCard/MiniRitualTile had before their own fixes -
  // 2026-08-20). This chip's width is intrinsic (hugs its own label, no
  // fixed prop like the other cards had) so there's no width to pass
  // upfront the way those did - measured via onLayout instead, then given
  // to the Svg/Rect as real numbers rather than percentages (the "100%"
  // + no explicit size version hard-cut off a gradient on MiniRitualTile's
  // own elongated shape earlier this session - not worth risking here on
  // this chip's opposite, very wide/short aspect ratio without a live
  // device to check).
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ width, height });
  };

  return (
    <Pressable
      disabled={!available}
      style={({ pressed }) => [styles.chip, !available && styles.chipUnavailable, pressed && available && styles.chipPressed]}
      onPress={available ? onPress : undefined}
      onLayout={onLayout}
    >
      {size ? (
        <Svg width={size.width} height={size.height} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id={`navChipFill-${icon}`} cx="50%" cy="50%" r="70.7%">
              <Stop offset="0" stopColor="#000000" stopOpacity={0.1} />
              <Stop offset="0.318" stopColor="#000000" stopOpacity={0.1} />
              <Stop offset="1" stopColor={colors.violet300} stopOpacity={0.2} />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={size.width} height={size.height} fill={`url(#navChipFill-${icon})`} />
        </Svg>
      ) : null}
      {/* second --card-fill layer (flat linear-gradient(rgba(255,255,255,.02)...)
          wash on top of the radial one) - same 2-layer recipe as MoonSunCard. */}
      <View style={styles.whiteWash} pointerEvents="none" />
      <GradientIcon name={icon} size={20} />
      <View>
        <Text style={styles.label}>{label}</Text>
        {!available && soonLabel ? <Text style={styles.soonLabel}>{soonLabel}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 60,
    // 20, not the kit's literal 24 - her explicit ask, 2026-08-20, so
    // "Дыхание"/"Звуки природы" fit on the same row (they were a few px
    // too wide combined at 24 - see the row-fit discussion that led here).
    paddingHorizontal: 20,
    borderRadius: radius.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipPressed: {
    borderColor: colors.borderVioletFlat,
    transform: [{ scale: 0.98 }],
  },
  // Same opacity-only dimming TeaCategoriesScreen/AnalyticsScreen already
  // use for an unavailable card, not a new treatment invented for chips.
  chipUnavailable: {
    opacity: 0.55,
  },
  soonLabel: {
    marginTop: 1,
    fontFamily: fontFamily.regular,
    // 12, not the old 10 - matches RadioChoiceCard's/StyleGridTile's own
    // "Скоро" label size now (was three different sizes across the app,
    // 10/11/12, for the identical role).
    fontSize: 12,
    color: colors.textSecondary,
  },
  whiteWash: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  label: {
    fontFamily: fontFamily.semiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
});
