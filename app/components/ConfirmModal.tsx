import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, fontFamily, glow, radius, spacing } from '../theme';

// Small centered confirm dialog - first use: Journal's editor "Не
// сохранять запись?" prompt (spec 001 §9 screen 3/5), shown from a
// react-navigation `beforeRemove` interception, not a bottom sheet like
// InfoSheet.tsx (that component is for optional reference info with no
// choice to make; this one blocks a real fork in what happens next, so a
// centered modal with two explicit buttons reads correctly as "decide
// before you leave," the standard idiom for this exact situation).
//
// `primaryLabel`/`onPrimary` is always the safe, non-destructive default
// (e.g. "Продолжить писать") - her explicit ask for the unsaved-journal-
// entry case, so an accidental tap/back-swipe can never silently discard
// text. `secondaryLabel`/`onSecondary` is the one that discards/leaves -
// styled as a quiet bordered button, not red/alarming, because leaving a
// draft unsaved isn't a destructive action against existing data (spec
// 002 §2.2's anti-guilt tone applies here too, not just to empty states).
export function ConfirmModal({
  visible,
  title,
  body,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}: {
  visible: boolean;
  title: string;
  body?: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel: string;
  onSecondary: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onPrimary}>
      <View style={styles.scrim}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          {body ? <Text style={styles.body}>{body}</Text> : null}
          <View style={styles.buttons}>
            <Pressable
              style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
              onPress={onPrimary}
            >
              <Text style={styles.primaryLabel}>{primaryLabel}</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryButtonPressed]}
              onPress={onSecondary}
            >
              <Text style={styles.secondaryLabel}>{secondaryLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(3,4,10,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.screenPadding,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.cardFillFallback,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: spacing.sp6,
  },
  title: {
    fontFamily: fontFamily.semiBold,
    fontSize: 18,
    lineHeight: 18 * 1.3,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  body: {
    marginTop: spacing.sp2,
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 14 * 1.4,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  buttons: {
    marginTop: spacing.sp6,
    gap: spacing.sp3,
  },
  primaryButton: {
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.violet400,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 0px ${glow.btnSoft.blur}px ${glow.btnSoft.color}`,
  },
  primaryButtonPressed: {
    backgroundColor: colors.violet300,
    transform: [{ scale: 0.97 }],
  },
  primaryLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 16,
    color: colors.bg0,
  },
  secondaryButton: {
    height: 48,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonPressed: {
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  secondaryLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
});
