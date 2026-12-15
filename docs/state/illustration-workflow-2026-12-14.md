# Illustration workflow — tea-herb art for categories 2–4 (2026-12-14)

**Revision 2026-12-15:** owner correction. Confirmed this workflow is an
already-decided fact, not an open question — restated more explicitly below.
Clarified the consistency-check methodology: comparisons against shipped
Soma art must happen at actual in-app display size, not full-size
side-by-side. Added an explicit warning that the prompts below do not
guarantee matching style output, and an explicit statement that final visual
approval stays with her. Nothing else changed — the 13 prompts, file-naming/
integration spec, and the color-keying risk note from 2026-12-14 stand as
written.

## Status

Planning only. No image generation happened, no code/assets were touched.
This document is a **reusable workflow + a ready set of copy-paste prompts**
for the owner to run herself in ChatGPT ImageGen, per her explicit choice of
tool and her explicit wish to generate key illustrations herself. My job here
is prompt prep, file-naming/integration spec, and a QA checklist — not the
art itself, and not a different tool.

This is a confirmed, already-decided workflow
(`decision-log-2026-12-14.md`, section 1, item 4) — not something still being
discussed. She generates the actual illustrations herself, in ChatGPT
ImageGen, against Soma's own already-established visual references; Claude's
role is limited to preparing prompts, organizing/naming files, and
integrating approved art into code once she's picked it — never changing the
visual direction on its own initiative. Anything that reads as a stylistic
judgment call belongs with her, or with `wellbeing-safety`/`platform-
conformance` if it's a cross-cutting design question, not decided here.

**The prompts in section 2 are a starting point, not a guarantee.** ChatGPT
ImageGen output varies between runs even from an identical prompt — line
weight, glow intensity, and hue can all drift. The consistency check in
section 3 exists specifically to catch that drift; it is not a formality to
skim past.

**Final visual approval is hers alone.** No generated image goes into
`app/assets/tea/` on the strength of passing the checklist by itself — the
checklist is a filter for obviously-off results before she looks, not a
substitute for her sign-off.

Context: `docs/state/adr/001-care-full-content-scope.md` ("3. Чай ×4
категории") — text/recipes/architecture for tea categories 2–4 are planned as
code-ready; the herb illustrations are the one open, owner-owned blocker.
Right now every herb slide in categories 2–4 reuses that category's abstract
thumbnail as a visible stand-in (`isPlaceholderImage: true` in
`app/content/teaCategories.ts`), with a caption
`tea.illustrationPlaceholder` → "Иллюстрация появится позже" shown under it
(`app/screens/TeaCeremonyScreen.tsx:184`). This workflow is what replaces
those placeholders, herb by herb, whenever real art lands.

---

## 1. Reference analysis — what already defines the style

Looked at every shipped illustration in `app/assets/tea/` and
`app/assets/illustrations/`. Three files define the language most precisely
and translate most directly into prompt language:

### `app/assets/illustrations/tea-ritual.png` — the primary reference
This is the *same artwork* as `app/assets/tea/intro.png`, but shown here on
its real in-app dark background rather than a transparent/white canvas, so
it's the most honest reference for "what this actually looks like in the
product": a loose bouquet of 2–3 wild grass/flower stems rendered as
hairline violet-blue line-art, floating on a near-black void
(`colors.bg0` = `#050816`). Every stem joint, flower cluster and leaf tip
carries a small soft white-hot pinpoint highlight with a violet bloom/glow
halo around it — like a string of bioluminescent sensor-lights wired along
the plant, not a flat illustration. No fill color anywhere except the glow.
Composition is asymmetric and diagonal, growing from one point near the
bottom, with generous dark negative space around it.

### `app/assets/tea/camomille.png` and `app/assets/tea/melissa.png` — the single-herb convention
These are the per-herb cards already live for "Успокоение на вечер" (the one
finished category). They confirm the *single-subject* rule the new
illustrations must follow: one plant, one stem (occasionally two), cropped
tight to its own silhouette (each file has its own unique aspect ratio —
camomile ≈ 228:468, melissa ≈ 235:514, lavender ≈ 144:489 — proving these are
trimmed per-illustration, not exported into one fixed frame). Same
violet-indigo hairline linework, same glow-at-the-nodes rule, leaves drawn as
open "x-ray" venation rather than solid shapes, flowers resolved into fine
individual petal/floret linework rather than a blob.

**What this gives us in words usable inside a text prompt:** a monochrome
electric-violet-to-deep-indigo palette (roughly `#8B7CF6`–`#4C41B0`, brighter
near the glow points), a flat near-black deep-space background, hairline
(not bold) line weight throughout, soft bioluminescent pinpoint glow seated
only at natural plant nodes (flower centers, leaf tips, stem joints,
bud tips), open/transparent venation instead of flat fill, one asymmetric
diagonal stem composition with generous negative space, tall portrait crop.

---

## 2. Ready prompts — one per missing herb

13 herbs across categories 2–4, per the already-written content model in
`app/content/teaCategories.ts`:

- **Мягкая энергия / Soft energy** (4): lemongrass, fireweed (иван-чай),
  rosehip (шиповник), sea buckthorn (облепиха)
- **Фокус и ясность / Focus** (4): rosemary, tulsi/holy basil, lemon
  verbena, peppermint
- **Тепло и восстановление / Warmth** (5): ginger, cinnamon, clove,
  turmeric, dandelion root

Each prompt below is self-contained — copy one block as-is into ChatGPT
ImageGen. All 13 share the same style language (copied into each one on
purpose, so nothing gets lost if they're run in separate sessions), with only
the subject + botanical cues changed per herb.

**Process tip (not a tool change, just sequencing):** running all 4–5 prompts
for one category back-to-back *in the same ChatGPT conversation thread*
tends to hold the style more consistently than starting a fresh chat per
image, because the model can see its own previous output in-thread. Worth
doing category-by-category rather than jumping between categories.

**Shared "do not include" list** (embedded in every prompt below, repeated
here once for scanning): no hue outside violet/indigo/white/pale-blue — no
green, yellow, orange, red or brown, even for "warm" herbs like ginger or
cinnamon, the warmth is implied by the plant choice, not the color; no solid
fills, flat cartoon/clip-art style or thick bold outlines; no photographic or
painterly realism; no watercolor or paper texture; no background stars,
sparkle dust, bokeh or particle effects baked into the image (the app
already layers its own particle background behind this asset — adding more
here doubles up and clutters); no text, numbers, labels or watermark; no
hands, teacups, teapots or other objects, plant only; no second accent color
(no pink/cyan/turquoise — that lives elsewhere in the kit, this asset family
is strictly violet-indigo-white).

### Soft energy

**1. Lemongrass**
```
Delicate hairline botanical line-art illustration of a single lemongrass
stalk, in a monochrome cool violet-indigo-blue palette (electric periwinkle
to deep indigo, roughly #8B7CF6–#4C41B0, brighter near the glow points),
rendered on a flat near-black deep-space background (#050816) — or on a
transparent background if the tool offers that option. Every leaf tip,
stem joint and the base of the clump carries a small soft white-hot
pinpoint highlight with a gentle violet glow/bloom halo around it, like a
bioluminescent or constellation-wired plant. Subject: lemongrass as a
clumping tuft of long, thin, strappy, slightly arching grass blades rising
from one fibrous base point — no flowers, no broad leaves, just fine linear
blades with faint parallel venation drawn as open, transparent "x-ray"
linework, no solid flat fill anywhere except the glow itself. Naturalistic
asymmetric diagonal composition, not centered or symmetrical, generous dark
negative space around it, tall portrait crop (roughly 1:2 to 1:3 width-to-
height, let the plant's own silhouette decide the final trim).
Do not include: any hue outside violet/indigo/white/pale-blue (no green,
yellow, orange, red, brown); no solid fills, flat cartoon/clip-art style or
thick bold outlines; no photographic or painterly realism; no watercolor or
paper texture; no background stars, sparkle dust, bokeh or particle effects
baked into the image; no text, numbers, labels or watermark; no hands,
teacups, teapots or other objects — plant only; no second accent color
(no pink, cyan or turquoise).
```

**2. Fireweed (иван-чай)**
```
Delicate hairline botanical line-art illustration of a single fireweed
stem, in a monochrome cool violet-indigo-blue palette (electric periwinkle
to deep indigo, roughly #8B7CF6–#4C41B0, brighter near the glow points),
rendered on a flat near-black deep-space background (#050816) — or on a
transparent background if the tool offers that option. Every floret, leaf
tip and stem joint carries a small soft white-hot pinpoint highlight with a
gentle violet glow/bloom halo around it, like a bioluminescent or
constellation-wired plant. Subject: fireweed as a tall upright spike
(raceme) of many small four-petaled flowers running up most of the stem,
with narrow willow-like lance-shaped leaves alternating below the spike,
leaf venation drawn as open, transparent "x-ray" linework, each floret
resolved into fine individual petal linework rather than a blob, no solid
flat fill anywhere except the glow itself. Naturalistic asymmetric diagonal
composition, not centered or symmetrical, generous dark negative space
around it, tall portrait crop (roughly 1:2 to 1:3 width-to-height, let the
plant's own silhouette decide the final trim).
Do not include: any hue outside violet/indigo/white/pale-blue (no green,
yellow, orange, red, brown); no solid fills, flat cartoon/clip-art style or
thick bold outlines; no photographic or painterly realism; no watercolor or
paper texture; no background stars, sparkle dust, bokeh or particle effects
baked into the image; no text, numbers, labels or watermark; no hands,
teacups, teapots or other objects — plant only; no second accent color
(no pink, cyan or turquoise).
```

**3. Rosehip (шиповник)**
```
Delicate hairline botanical line-art illustration of a single rosehip
branch, in a monochrome cool violet-indigo-blue palette (electric
periwinkle to deep indigo, roughly #8B7CF6–#4C41B0, brighter near the glow
points), rendered on a flat near-black deep-space background (#050816) —
or on a transparent background if the tool offers that option. Every hip
(berry), leaflet tip and stem joint carries a small soft white-hot pinpoint
highlight with a gentle violet glow/bloom halo around it, like a
bioluminescent or constellation-wired plant. Subject: a wild rose branch
with compound serrated leaves (5–7 small toothed leaflets per leaf) and one
or two oval rosehip fruits at the branch tips instead of open flowers — thin
thorny stem, leaf venation drawn as open, transparent "x-ray" linework, the
hips drawn as a simple rounded outline with a soft glow at the tip, no solid
flat fill anywhere except the glow itself. Naturalistic asymmetric diagonal
composition, not centered or symmetrical, generous dark negative space
around it, tall portrait crop (roughly 1:2 to 1:3 width-to-height, let the
plant's own silhouette decide the final trim).
Do not include: any hue outside violet/indigo/white/pale-blue (no green,
yellow, orange, red, brown); no solid fills, flat cartoon/clip-art style or
thick bold outlines; no photographic or painterly realism; no watercolor or
paper texture; no background stars, sparkle dust, bokeh or particle effects
baked into the image; no text, numbers, labels or watermark; no hands,
teacups, teapots or other objects — plant only; no second accent color
(no pink, cyan or turquoise).
```

**4. Sea buckthorn (облепиха)**
```
Delicate hairline botanical line-art illustration of a single sea
buckthorn twig, in a monochrome cool violet-indigo-blue palette (electric
periwinkle to deep indigo, roughly #8B7CF6–#4C41B0, brighter near the glow
points), rendered on a flat near-black deep-space background (#050816) —
or on a transparent background if the tool offers that option. Every berry,
leaf tip and stem joint carries a small soft white-hot pinpoint highlight
with a gentle violet glow/bloom halo around it, like a bioluminescent or
constellation-wired plant. Subject: a woody twig with narrow, slender,
willow-like leaves and small round berries clustered tightly along the stem
(sea buckthorn's signature look — berries hug the branch rather than
hanging on long stalks), leaf venation drawn as open, transparent "x-ray"
linework, berries as simple round glowing-dot outlines, no solid flat fill
anywhere except the glow itself. Naturalistic asymmetric diagonal
composition, not centered or symmetrical, generous dark negative space
around it, tall portrait crop (roughly 1:2 to 1:3 width-to-height, let the
plant's own silhouette decide the final trim).
Do not include: any hue outside violet/indigo/white/pale-blue (no green,
yellow, orange, red, brown); no solid fills, flat cartoon/clip-art style or
thick bold outlines; no photographic or painterly realism; no watercolor or
paper texture; no background stars, sparkle dust, bokeh or particle effects
baked into the image; no text, numbers, labels or watermark; no hands,
teacups, teapots or other objects — plant only; no second accent color
(no pink, cyan or turquoise).
```

### Focus

**5. Rosemary**
```
Delicate hairline botanical line-art illustration of a single rosemary
sprig, in a monochrome cool violet-indigo-blue palette (electric
periwinkle to deep indigo, roughly #8B7CF6–#4C41B0, brighter near the glow
points), rendered on a flat near-black deep-space background (#050816) —
or on a transparent background if the tool offers that option. Every
flower, needle tip and stem joint carries a small soft white-hot pinpoint
highlight with a gentle violet glow/bloom halo around it, like a
bioluminescent or constellation-wired plant. Subject: rosemary as a woody
stem densely covered in thin needle-like evergreen leaves, with a few small
sparse tubular two-lipped flowers along the stem, needle leaves drawn as
fine individual hairline strokes rather than a solid mass, no solid flat
fill anywhere except the glow itself. Naturalistic asymmetric diagonal
composition, not centered or symmetrical, generous dark negative space
around it, tall portrait crop (roughly 1:2 to 1:3 width-to-height, let the
plant's own silhouette decide the final trim).
Do not include: any hue outside violet/indigo/white/pale-blue (no green,
yellow, orange, red, brown); no solid fills, flat cartoon/clip-art style or
thick bold outlines; no photographic or painterly realism; no watercolor or
paper texture; no background stars, sparkle dust, bokeh or particle effects
baked into the image; no text, numbers, labels or watermark; no hands,
teacups, teapots or other objects — plant only; no second accent color
(no pink, cyan or turquoise).
```

**6. Tulsi / holy basil**
```
Delicate hairline botanical line-art illustration of a single tulsi (holy
basil) stem, in a monochrome cool violet-indigo-blue palette (electric
periwinkle to deep indigo, roughly #8B7CF6–#4C41B0, brighter near the glow
points), rendered on a flat near-black deep-space background (#050816) —
or on a transparent background if the tool offers that option. Every
flower, leaf tip and stem joint carries a small soft white-hot pinpoint
highlight with a gentle violet glow/bloom halo around it, like a
bioluminescent or constellation-wired plant. Subject: tulsi as an upright
stem with oval, gently serrated leaves in opposite pairs, topped by an
upright flower spike (raceme) of small whorled flowers, leaf venation drawn
as open, transparent "x-ray" linework, florets resolved into fine
individual linework, no solid flat fill anywhere except the glow itself.
Naturalistic asymmetric diagonal composition, not centered or symmetrical,
generous dark negative space around it, tall portrait crop (roughly 1:2 to
1:3 width-to-height, let the plant's own silhouette decide the final trim).
Do not include: any hue outside violet/indigo/white/pale-blue (no green,
yellow, orange, red, brown); no solid fills, flat cartoon/clip-art style or
thick bold outlines; no photographic or painterly realism; no watercolor or
paper texture; no background stars, sparkle dust, bokeh or particle effects
baked into the image; no text, numbers, labels or watermark; no hands,
teacups, teapots or other objects — plant only; no second accent color
(no pink, cyan or turquoise).
```

**7. Lemon verbena**
```
Delicate hairline botanical line-art illustration of a single lemon
verbena sprig, in a monochrome cool violet-indigo-blue palette (electric
periwinkle to deep indigo, roughly #8B7CF6–#4C41B0, brighter near the glow
points), rendered on a flat near-black deep-space background (#050816) —
or on a transparent background if the tool offers that option. Every leaf
tip, flower cluster and stem joint carries a small soft white-hot pinpoint
highlight with a gentle violet glow/bloom halo around it, like a
bioluminescent or constellation-wired plant. Subject: lemon verbena as a
woody stem with long, narrow, lance-shaped leaves arranged in whorls of
three around the stem, with small pale clustered flower spikes at the leaf
axils near the top, leaf venation drawn as open, transparent "x-ray"
linework, no solid flat fill anywhere except the glow itself. Naturalistic
asymmetric diagonal composition, not centered or symmetrical, generous dark
negative space around it, tall portrait crop (roughly 1:2 to 1:3 width-to-
height, let the plant's own silhouette decide the final trim).
Do not include: any hue outside violet/indigo/white/pale-blue (no green,
yellow, orange, red, brown); no solid fills, flat cartoon/clip-art style or
thick bold outlines; no photographic or painterly realism; no watercolor or
paper texture; no background stars, sparkle dust, bokeh or particle effects
baked into the image; no text, numbers, labels or watermark; no hands,
teacups, teapots or other objects — plant only; no second accent color
(no pink, cyan or turquoise).
```

**8. Peppermint**
```
Delicate hairline botanical line-art illustration of a single peppermint
stem, in a monochrome cool violet-indigo-blue palette (electric
periwinkle to deep indigo, roughly #8B7CF6–#4C41B0, brighter near the glow
points), rendered on a flat near-black deep-space background (#050816) —
or on a transparent background if the tool offers that option. Every leaf
tip, floret and stem joint carries a small soft white-hot pinpoint
highlight with a gentle violet glow/bloom halo around it, like a
bioluminescent or constellation-wired plant. Subject: peppermint as a
square mint-family stem with opposite pairs of ovate, sharply serrated
leaves, topped by a small whorled flower spike, leaf venation drawn as
open, transparent "x-ray" linework showing the serrated edge clearly, no
solid flat fill anywhere except the glow itself. Naturalistic asymmetric
diagonal composition, not centered or symmetrical, generous dark negative
space around it, tall portrait crop (roughly 1:2 to 1:3 width-to-height,
let the plant's own silhouette decide the final trim).
Do not include: any hue outside violet/indigo/white/pale-blue (no green,
yellow, orange, red, brown); no solid fills, flat cartoon/clip-art style or
thick bold outlines; no photographic or painterly realism; no watercolor or
paper texture; no background stars, sparkle dust, bokeh or particle effects
baked into the image; no text, numbers, labels or watermark; no hands,
teacups, teapots or other objects — plant only; no second accent color
(no pink, cyan or turquoise).
```

### Warmth

**9. Ginger**
```
Delicate hairline botanical line-art illustration of a single ginger
plant, in a monochrome cool violet-indigo-blue palette (electric
periwinkle to deep indigo, roughly #8B7CF6–#4C41B0, brighter near the glow
points), rendered on a flat near-black deep-space background (#050816) —
or on a transparent background if the tool offers that option. The knobby
rhizome ends, leaf tips and the base of the blades each carry a small soft
white-hot pinpoint highlight with a gentle violet glow/bloom halo around
it, like a bioluminescent or constellation-wired plant. Subject: ginger as
a knobby, irregularly lobed rhizome ("root") at the base, with a few tall,
narrow, grass-like upright leaf blades growing from it, rhizome texture and
leaf venation drawn as open, transparent "x-ray" linework, no solid flat
fill anywhere except the glow itself. Naturalistic asymmetric composition,
not centered or symmetrical, generous dark negative space around it, tall
portrait crop (roughly 1:2 to 1:3 width-to-height, let the plant's own
silhouette decide the final trim).
Do not include: any hue outside violet/indigo/white/pale-blue (no green,
yellow, orange, red, brown — keep it in the same cool violet monochrome even
though ginger itself is warm/spicy, the warmth is implied by the plant
choice, not the color); no solid fills, flat cartoon/clip-art style or thick
bold outlines; no photographic or painterly realism; no watercolor or paper
texture; no background stars, sparkle dust, bokeh or particle effects baked
into the image; no text, numbers, labels or watermark; no hands, teacups,
teapots or other objects — plant only; no second accent color (no pink,
cyan or turquoise).
```

**10. Cinnamon**
```
Delicate hairline botanical line-art illustration of a single cinnamon
twig, in a monochrome cool violet-indigo-blue palette (electric
periwinkle to deep indigo, roughly #8B7CF6–#4C41B0, brighter near the glow
points), rendered on a flat near-black deep-space background (#050816) —
or on a transparent background if the tool offers that option. Every leaf
tip and stem joint carries a small soft white-hot pinpoint highlight with a
gentle violet glow/bloom halo around it, like a bioluminescent or
constellation-wired plant. Subject: a cinnamon tree twig with simple
glossy oval leaves showing three prominent parallel veins (cinnamon's
distinctive leaf-vein pattern), with one curled cinnamon-bark quill resting
near the base of the stem for recognizability, leaf venation drawn as open,
transparent "x-ray" linework, the bark quill as a simple spiral-line
outline, no solid flat fill anywhere except the glow itself. Naturalistic
asymmetric diagonal composition, not centered or symmetrical, generous dark
negative space around it, tall portrait crop (roughly 1:2 to 1:3 width-to-
height, let the plant's own silhouette decide the final trim).
Do not include: any hue outside violet/indigo/white/pale-blue (no green,
yellow, orange, red, brown — keep it in the same cool violet monochrome even
though cinnamon itself is warm/spicy); no solid fills, flat cartoon/clip-art
style or thick bold outlines; no photographic or painterly realism; no
watercolor or paper texture; no background stars, sparkle dust, bokeh or
particle effects baked into the image; no text, numbers, labels or
watermark; no hands, teacups, teapots or other objects — plant only; no
second accent color (no pink, cyan or turquoise).
```

**11. Clove**
```
Delicate hairline botanical line-art illustration of a single clove twig,
in a monochrome cool violet-indigo-blue palette (electric periwinkle to
deep indigo, roughly #8B7CF6–#4C41B0, brighter near the glow points),
rendered on a flat near-black deep-space background (#050816) — or on a
transparent background if the tool offers that option. Every clove bud,
leaf tip and stem joint carries a small soft white-hot pinpoint highlight
with a gentle violet glow/bloom halo around it, like a bioluminescent or
constellation-wired plant. Subject: a clove tree twig with simple glossy
lance-shaped leaves and a small cluster of clove buds (the familiar
nail-shaped dried flower bud silhouette, a slim stem topped by a small
rounded cap) near the branch tip, leaf venation and bud outlines drawn as
open, transparent "x-ray" linework, no solid flat fill anywhere except the
glow itself. Naturalistic asymmetric diagonal composition, not centered or
symmetrical, generous dark negative space around it, tall portrait crop
(roughly 1:2 to 1:3 width-to-height, let the plant's own silhouette decide
the final trim).
Do not include: any hue outside violet/indigo/white/pale-blue (no green,
yellow, orange, red, brown — keep it in the same cool violet monochrome even
though clove itself is warm/spicy); no solid fills, flat cartoon/clip-art
style or thick bold outlines; no photographic or painterly realism; no
watercolor or paper texture; no background stars, sparkle dust, bokeh or
particle effects baked into the image; no text, numbers, labels or
watermark; no hands, teacups, teapots or other objects — plant only; no
second accent color (no pink, cyan or turquoise).
```

**12. Turmeric**
```
Delicate hairline botanical line-art illustration of a single turmeric
plant, in a monochrome cool violet-indigo-blue palette (electric
periwinkle to deep indigo, roughly #8B7CF6–#4C41B0, brighter near the glow
points), rendered on a flat near-black deep-space background (#050816) —
or on a transparent background if the tool offers that option. The rhizome
tip and the base/tips of the leaf blades each carry a small soft white-hot
pinpoint highlight with a gentle violet glow/bloom halo around it, like a
bioluminescent or constellation-wired plant. Subject: turmeric as a knobby
branching rhizome at the base (visually similar to ginger's rhizome but
slightly more rounded/finger-like), with a few broad, long, paddle-shaped
leaves rising from it (turmeric's leaves are notably wider than ginger's
grass-like blades), rhizome texture and leaf venation drawn as open,
transparent "x-ray" linework, no solid flat fill anywhere except the glow
itself. Naturalistic asymmetric composition, not centered or symmetrical,
generous dark negative space around it, tall portrait crop (roughly 1:2 to
1:3 width-to-height, let the plant's own silhouette decide the final trim).
Do not include: any hue outside violet/indigo/white/pale-blue (no green,
yellow, orange, red, brown — keep it in the same cool violet monochrome even
though turmeric itself is warm/earthy); no solid fills, flat cartoon/
clip-art style or thick bold outlines; no photographic or painterly
realism; no watercolor or paper texture; no background stars, sparkle dust,
bokeh or particle effects baked into the image; no text, numbers, labels or
watermark; no hands, teacups, teapots or other objects — plant only; no
second accent color (no pink, cyan or turquoise).
```

**13. Dandelion root**
```
Delicate hairline botanical line-art illustration of a single dandelion
plant, in a monochrome cool violet-indigo-blue palette (electric
periwinkle to deep indigo, roughly #8B7CF6–#4C41B0, brighter near the glow
points), rendered on a flat near-black deep-space background (#050816) —
or on a transparent background if the tool offers that option. Each leaf
tip, the root tip and the center of the seed head each carry a small soft
white-hot pinpoint highlight with a gentle violet glow/bloom halo around
it, like a bioluminescent or constellation-wired plant. Subject:
dandelion's low rosette of deeply toothed, jagged-edged leaves at the top,
with one long straight taproot drawn extending down from the center of the
rosette (this is "dandelion root" specifically, so the root should be the
visual focus, not a flower), optionally one small dandelion seed-head puff
(a sphere of fine radiating filament lines) beside the rosette for
recognizability, leaf venation and root texture drawn as open, transparent
"x-ray" linework, no solid flat fill anywhere except the glow itself.
Naturalistic asymmetric composition, not centered or symmetrical, generous
dark negative space around it, tall portrait crop (roughly 1:2 to 1:3
width-to-height, let the plant's own silhouette decide the final trim).
Do not include: any hue outside violet/indigo/white/pale-blue (no green,
yellow, orange, red, brown); no solid fills, flat cartoon/clip-art style or
thick bold outlines; no photographic or painterly realism; no watercolor or
paper texture; no background stars, sparkle dust, bokeh or particle effects
baked into the image; no text, numbers, labels or watermark; no hands,
teacups, teapots or other objects — plant only; no second accent color
(no pink, cyan or turquoise).
```

**Not included / out of scope for now:** unique intro illustrations for
categories 2–4 (like `intro.png`'s bouquet for "Успокоение на вечер"). Those
currently reuse the category's abstract glyph thumbnail as their own
placeholder (`introIsPlaceholderImage: true`) — that's a separate, smaller
decision (ADR 001 already flags it as open) and wasn't part of what was
asked for here. If she wants those too, the same style block above applies,
just with a 2–3-stem bouquet composition like `intro.png`/`tea-ritual.png`
instead of a single plant.

---

## 3. Consistency check — before anything ships into the app

A 5–7 point pass, doable by her or anyone on the team in a couple of minutes
per image, before a generated PNG goes anywhere near `app/assets/tea/`:

**Methodology (clarified 2026-12-15): judge at actual in-app display size,
not full resolution.** Every point below, and especially point 7, has to be
checked with the new PNG and the shipped reference PNG both scaled down to
the size the illustration actually renders at in the app — the herb-slide
height is 195px (`IMAGE_HEIGHT` in `TeaCeremonyScreen.tsx`, i.e. `244 * 0.8`).
A full-resolution image opened on its own, or two full-size files placed
next to each other at whatever size they happen to open at, is **not** this
check. A mismatch that's obvious zoomed in can vanish once both images are
shrunk to 195px tall, and the reverse also happens — something that reads
fine large can fall apart once scaled down to how small it actually sits in
the category list/slide. Use two Preview windows resized to the same height,
or a Figma frame fixed to 195px, whichever is faster — not a build.

1. **Palette** — strictly violet-indigo-white/pale-blue monochrome. Zoom
   into the leaf/petal/root areas specifically — that's where a stray green,
   brown or orange tint is most likely to sneak in (especially for ginger,
   turmeric, cinnamon, clove, where the real plant is warm-colored).
2. **Line weight** — hairline-thin throughout. No patch of the image should
   read as a bold cartoon outline or a solid filled shape; leaf venation
   should still look "open"/x-ray, not like a silhouette with lines drawn on
   top of a fill.
3. **Glow placement** — the soft white-hot highlight sits only at natural
   nodes (flower centers, bud tips, leaf tips, stem joints, root tip). If
   it's smeared across the whole plant as one big halo, or missing
   entirely, it's off-style.
4. **Background** — either genuinely transparent (open it in something that
   shows a checkerboard to confirm there's a real alpha channel, not a flat
   color pretending to be transparent) or a clean flat near-black
   (`#050816`-range) with no grain, vignette, or stray particles baked in.
   **Known risk from past Figma work (`feedback_figma_fidelity`):** if the
   background has to be removed by color-keying a black background rather
   than generated natively transparent, double-check the keying threshold
   didn't also eat the darkest-shadow parts of the violet linework — those
   sit close in luminance to near-black and are the easiest thing to lose
   silently.
5. **Composition/crop** — one plant, one or at most two stems, asymmetric
   diagonal lean (not centered, not symmetrical), nothing cut off at the
   frame edge, enough negative space that it won't feel cramped once scaled
   down to the in-app display height (~195px in `TeaCeremonyScreen`).
6. **Recognizability** — show it to someone without the brief/caption and
   ask what plant it is. If they can't name it (or at least its category —
   grass, root, berry twig, spice bud), it needs a redo even if the style
   nailed everything else — the brief exists so each herb is legible, not
   just atmospheric.
7. **Side-by-side regression, at real in-app size** — place the new PNG next
   to `app/assets/tea/camomille.png` or `valeriana.png`, both scaled to the
   same 195px display height (not whatever size the files open at natively).
   This is the point where the methodology note above matters most: a
   full-size side-by-side is a different, weaker check and doesn't satisfy
   this item. If it doesn't immediately read as "from the same set" **at
   that display size**, it hasn't passed, regardless of how good it looks
   alone or at full resolution.

---

## 4. File naming, storage, integration

**Where:** flat in `app/assets/tea/`, same folder as the existing 5 herb
PNGs and 5 category thumbnails — no subfolders, matching the existing
convention exactly.

**Naming:** lowercase, kebab-case for multi-word names (matching the
existing `category-soft-energy.png` pattern), single word stays single word
(matching `camomille.png`, `melissa.png`):

| Herb (id in `teaCategories.ts`) | File name |
|---|---|
| lemongrass | `lemongrass.png` |
| fireweed | `fireweed.png` |
| rosehip | `rosehip.png` |
| seaBuckthorn | `sea-buckthorn.png` |
| rosemary | `rosemary.png` |
| tulsi | `tulsi.png` |
| lemonVerbena | `lemon-verbena.png` |
| peppermint | `peppermint.png` |
| ginger | `ginger.png` |
| cinnamon | `cinnamon.png` |
| clove | `clove.png` |
| turmeric | `turmeric.png` |
| dandelionRoot | `dandelion-root.png` |

**Processing before saving:** crop/trim the generated canvas tightly to the
plant's own silhouette bounding box (minimal transparent margin) — same as
every existing file in this folder, which is why they all have different,
plant-specific aspect ratios rather than one shared frame. Note the final
pixel width/height after trimming; that ratio is what goes into code later.

**Integration (code change, for whoever picks this up later — not part of
this planning task):** in `app/content/teaCategories.ts`, for the matching
herb entry, replace
```
image: categorySoftEnergyImage, // or categoryFocusImage / categoryWarmthImage
imageRatio: SOFT_ENERGY_RATIO,  // or FOCUS_RATIO / WARMTH_RATIO
isPlaceholderImage: true,
```
with
```
image: require('../assets/tea/sea-buckthorn.png'), // real file name
imageRatio: <measured width> / <measured height>,
```
and drop the `isPlaceholderImage` line for that herb — that's also what
makes the "Иллюстрация появится позже" caption disappear for that one slide
(`TeaCeremonyScreen.tsx:184` only renders it when the flag is `true`). Each
herb is independent, so this can land incrementally — e.g. ship real art for
2 of 4 "Мягкая энергия" herbs now, leave the other 2 on the placeholder
caption until their art exists too, nothing forces an all-13-at-once batch.

---

## Report back

13 ready, copy-paste English prompts prepared — one per herb across the 3
unfinished tea categories (Мягкая энергия ×4, Фокус и ясность ×4, Тепло и
восстановление ×5), matching the exact herb list already written into
`app/content/teaCategories.ts`. Style language pulled from
`app/assets/illustrations/tea-ritual.png` (primary/in-context reference) and
`app/assets/tea/camomille.png` + `melissa.png` (single-herb convention) —
all three already shipped, nothing invented. Also included: a 7-point
consistency checklist, file-naming/storage/integration spec matching the
existing `app/assets/tea/` convention, and a flagged known risk (black-
background color-keying can clip the darkest violet shadow tones, per past
Figma-fidelity feedback). Didn't touch any code or assets. One explicitly
out-of-scope item noted for later: unique bouquet-style intro illustrations
for categories 2–4 (currently reuse the category glyph as placeholder) —
same style block would apply if she wants those too.

Saved at:
`/Users/anastasiakokyrtsa/Desktop/Soma/docs/state/illustration-workflow-2026-12-14.md`

---

## Revision 2026-12-15 — addendum

Owner correction, no new prompts/code/assets, nothing in sections 1-2 or 4
changed:

1. Restated at the top and in Status that the generate-it-herself workflow is
   an already-closed decision, not something still open for debate.
2. Clarified the consistency-check methodology (section 3): comparisons
   against shipped Soma art must happen at the image's actual in-app display
   size (195px tall, `IMAGE_HEIGHT` in `TeaCeremonyScreen.tsx`), not as a
   full-resolution image or a full-size side-by-side — rewrote point 7 and
   added a methodology note above the checklist to make this the explicit
   default for the whole pass, not just that one item.
3. Added an explicit warning that the prompts are a starting point, not a
   guarantee of matching style output.
4. Added an explicit statement that final visual approval rests with the
   owner regardless of checklist results.
