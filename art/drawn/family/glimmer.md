# Glimmer — parameterization

![Original hand-drawn reference](../drawn/glimmer.png)

## [Current renderer](../art.js#L773)

Start at 0°, 23° or 43° and add up to 10° of rotation in either direction. Individual rays vary in bearing.

**Variant** `upright cross`, `skewed cross`, `diagonal X`

## Original design and review notes

Four tapered rays share one continuous contour with concave valleys and a tiny circular or diamond-shaped central mark. The seed chooses a near-orthogonal cross, a skewed cross, or a diagonal X. Each pose favors the accents from its reference, while each specimen mixes at least two accent types across its rays. Side strokes follow one outer flank at a constant normal distance. Hooks use the same offset on both flanks to round the tip, with one longer leg and one shorter leg. A sweep can replace an outer mark and follow the concave contour between neighboring rays. Tight valleys are skipped when the offset would fold over. Dots and dashes sit beyond the tip. Original family 2.pdf page 10 shows both lower terminal marks beyond the extracted PNG crop. Seeded ray length, curvature and spacing preserve the gesture of each reference. Shared tangents join the ray shafts and valleys. Suffix sites sit in the open valleys between rays. A valley used for a sweep is reserved for that mark.

### Validation

Deterministic seed, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements, no accidental clipping. Compare all reference variants and 100 seeds at Lab scale.
