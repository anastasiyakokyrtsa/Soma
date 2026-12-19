// `react-native-svg`'s `Text` has no equivalent of RN `<Text>`'s
// `allowFontScaling` - it always draws at the literal `fontSize` prop,
// completely deaf to the OS's "larger text" accessibility setting. Every
// screen-title drawn as SvgText (for its gradient fill - RN has no
// gradient-fill `Text`) silently ignored that setting while plain `<Text>`
// right next to it kept growing (audit finding, 2026-12-19). Fix: read the
// same multiplier RN itself uses internally and apply it by hand to every
// SvgText fontSize/lineHeight/viewBox this touches, rather than pulling in
// @react-native-masked-view (a new native dependency requiring a rebuild,
// explicitly out of scope - see the brief for this fix) to get a real
// gradient-fill plain Text instead.
//
// Web has no equivalent concept at all: react-native-web's own
// PixelRatio.getFontScale() always returns a hardcoded 1
// (node_modules/react-native-web/src/exports/Dimensions/index.js's
// `update()` always sets `fontScale: 1` - there is no browser API it could
// read a user's OS-level text-size preference from). `window.__SOMA_FONT_SCALE_OVERRIDE__`
// is a dev-only test hook (guarded by `__DEV__`, so it can never affect a
// production web build) that lets a Playwright/Chromium check simulate a
// larger `fontScale` on web via `page.addInitScript` - see the test report
// for how it's used. It has no effect unless something explicitly sets it.
import { PixelRatio, Platform } from 'react-native';

export function getFontScale(): number {
  if (__DEV__ && Platform.OS === 'web' && typeof window !== 'undefined') {
    const override = (window as any).__SOMA_FONT_SCALE_OVERRIDE__;
    if (typeof override === 'number' && override > 0) return override;
  }
  return PixelRatio.getFontScale();
}
