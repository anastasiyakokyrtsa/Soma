// Extracted out of BreathingOrb.tsx so content/breathing.ts can reference a
// LevelKey when authoring a practice's own phase sequence, without content/
// (plain data) importing from components/ (plain data importing a component
// file would be backwards - this is the other way round: a leaf data module
// both the component and the content file both depend on). Values/comments
// unchanged from their original home in BreathingOrb.tsx.
//
// 5 size/glow presets (A-E), decomposed into numeric blur/opacity fields
// (rather than pre-built CSS strings) so they can be smoothly interpolated
// instead of only snapping between presets.
export type LevelKey = 'A' | 'A2' | 'B' | 'C' | 'D' | 'D2' | 'E';

export const LEVELS: Record<LevelKey, { size: number; inset1Blur: number; inset1Op: number; inset2Blur: number; inset2Op: number; outerBlur: number; outerOp: number }> = {
  A: { size: 140, inset1Blur: 24, inset1Op: 0.4, inset2Blur: 192, inset2Op: 0.1, outerBlur: 80, outerOp: 0.2 },
  // 20% of the way from A to B - a small-amplitude "breathing" pulse for an
  // empty-lungs hold (box breathing's own 2nd hold), not a real inhale step
  // (2026-09-05: "когда задержка дыхания, сфера тоже должна немного дышать,
  // с небольшой амплитудой" - a fully static hold read as the orb abruptly
  // freezing after seconds of continuous motion everywhere else in the cycle).
  A2: { size: 148, inset1Blur: 41, inset1Op: 0.42, inset2Blur: 160, inset2Op: 0.16, outerBlur: 80, outerOp: 0.22 },
  B: { size: 180, inset1Blur: 110, inset1Op: 0.5, inset2Blur: 30, inset2Op: 0.4, outerBlur: 80, outerOp: 0.3 },
  C: { size: 220, inset1Blur: 150, inset1Op: 0.7, inset2Blur: 40, inset2Op: 0.5, outerBlur: 80, outerOp: 0.4 },
  D: { size: 260, inset1Blur: 220, inset1Op: 1, inset2Blur: 50, inset2Op: 0.7, outerBlur: 90, outerOp: 0.6 },
  // ~15% of the way from D to E - box breathing's full-lungs hold's own last
  // second was landing exactly back on D right as the exhale's first step
  // also starts at D, so that whole second interpolated a value to itself
  // and sat dead still (2026-09-06: "все равно есть моменты где сфера
  // замирает"). A small nudge off D keeps the settle gentle instead of
  // another full-size jump.
  D2: { size: 266, inset1Blur: 225, inset1Op: 1, inset2Blur: 50, inset2Op: 0.7, outerBlur: 90, outerOp: 0.62 },
  E: { size: 300, inset1Blur: 250, inset1Op: 1, inset2Blur: 50, inset2Op: 0.7, outerBlur: 90, outerOp: 0.7 },
};
