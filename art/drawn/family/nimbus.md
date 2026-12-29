# Nimbus — hand-drawn family specification

![Original hand-drawn Nimbus specimens](../drawn/nimbus.png)

## [Current renderer](../art.js#L2590)

Choose 2–4 layers and a 50% chance of a multicolor stack. The multicolor sequence starts with base, third, accent and light.

**Variant** `count-multi`

## Original design and review notes

### Agreed design
- Inspired by dark storm clouds: irregular, billowing cloudy shapes with overlapping or nested cloud-like layers.
- Contrasting layers constitute the defining visual scheme. Contrast need not be high; subtle perceptual differences between adjacent layers may be more effective.
- All layer colors draw from the prefix-defined palette. Both closely related tonal treatments and multicolored treatments are acceptable.
- Preserve irregular cloud silhouettes and legible layering rather than adding explicit weather symbols.

### Proposed parameterization
| Parameter | Behavior |
| --- | --- |
| Visible layer count | Initially 2–4, subject to tuning |
| Layer geometry | Irregular lobed contours; variable lobe count, size, curvature and asymmetry |
| Layer arrangement | Nested, offset or overlapping cloud masses |
| Layer coverage | Variable, retaining visible areas of adjacent layers |
| Palette treatment | Closely related tones or multiple prefix-derived colors |
| Perceptual separation | Subtle through pronounced; no mandatory high contrast |
| Layer color order | Variable; no mandatory darkest or brightest foreground |
| Orientation | Seeded rotation |

### Rendering rules
- Build a cohesive cloud-like silhouette with internal layer boundaries formed by irregular cloudy contours.
- Select layer colors from the prefix palette or its permitted tonal derivations. Prefer meaningful visual separation rather than maximizing contrast. Allow multicolored arrangements where supported by the prefix.
- Assess adjacent layers at actual display size; retain recognizable layering even with subtle color differences. Do not impose a fixed minimum contrast ratio or a fixed storm-gray palette.
- Keep the overall appearance atmospheric and organic rather than floral or cellular. No obligatory lightning, rain or weather effects.
- Seed morphological and color choices deterministically.

### Acceptance criteria
Nimbus is recognizable as an irregular layered cloud organism. Layers remain perceptually distinct using prefix-dependent colors, with both subtle tonal differences and stronger multicolored treatments valid.

Layer counts, palette selection weights and geometric bounds are provisional.
