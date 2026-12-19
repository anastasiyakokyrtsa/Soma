import { useEffect, useRef } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, Easing } from 'react-native-reanimated';
import { colors } from '../theme';
import { SomaLogoAnimation } from '../components/SomaLogoAnimation';
import { StarField } from '../components/StarField';
import { hydrateOnboardingProfile, isProfileReadyForMain } from '../lib/onboardingProfile';
import { hydrateJournalEntries } from '../lib/journalEntries';
import { hydrateFavorites } from '../lib/favorites';

// The screen a person sees the moment they open the app — 1:1 port of the
// "Логотип с анимацией" Figma Make file. See SomaLogoAnimation.tsx for what's
// exact vs. approximated in the port.
//
// Auto-advances into onboarding once the logo has fully formed and "breathed"
// 2 times. From SomaLogoAnimation's own constants: the breathing pulse starts
// at PULSE_START = TEXT_DELAY(4.9s) + 0.8s = 5.7s, each cycle is PULSE_DUR =
// 3.0s — so 2 full cycles land at 5.7 + 2*3.0 = 11.7s. If those constants
// change, recompute this. The screen transition itself (fade) is handled by
// this screen's own entering animation, not the navigator's native transition
// — see OnboardingSlide.tsx for why.
const ADVANCE_DELAY_MS = 11700;

// ADR 002 section 3 — the bootstrap read has to finish before this screen
// decides where it's going, so a returning person with a saved profile lands
// on Main instead of being walked through onboarding again. In practice this
// never visibly lengthens the splash: AsyncStorage resolves in a handful of
// milliseconds against an 11.7s animation that was already going to play in
// full either way (that duration is this screen's own existing design, not
// something this brief introduces or is positioned to shorten) — the
// `Promise.all` below is a correctness guard for the rare slow read, not the
// common case.
export function SplashScreen({ navigation }: any) {
  const { width, height } = useWindowDimensions();
  const readyForMain = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const hydration = hydrateOnboardingProfile().then(() => {
      if (!cancelled) readyForMain.current = isProfileReadyForMain();
    });
    // Same bootstrap gate, same reasoning (ADR 002 section 3) - Journal's
    // own store needs to be read into memory before Main can mount too, not
    // a second gate, just one more promise in the same Promise.all below.
    const journalHydration = hydrateJournalEntries();
    // Same gate again (ADR 002 section 8) - Favorites' own store.
    const favoritesHydration = hydrateFavorites();
    const delay = new Promise<void>((resolve) => setTimeout(resolve, ADVANCE_DELAY_MS));

    Promise.all([hydration, journalHydration, favoritesHydration, delay]).then(() => {
      if (cancelled) return;
      navigation.replace(readyForMain.current ? 'Main' : 'AboutApp1');
    });

    return () => {
      cancelled = true;
    };
  }, [navigation]);

  return (
    <Animated.View
      style={styles.container}
      entering={FadeIn.duration(600).easing(Easing.inOut(Easing.cubic))}
    >
      <StarField width={width} height={height} count={18} />
      <SomaLogoAnimation size={390} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
