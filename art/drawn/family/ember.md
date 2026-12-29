# Ember — parameterization

![Original hand-drawn reference](../drawn/ember.png)

## [Current renderer](../art.js#L736)

Sample 8–10 shell vertices around a randomly rotated contour. Width ranges from 28 to 35 and height from 35 to 43.

**Variant** `bilobed core`, `three-pronged core`, `paired connectors`

## Original design and review notes

An irregular shell with one contrasting nucleus. The bilobed nucleus sits in a rounded shell, the three-pronged nucleus sits in a more angular shell, and the compact lobed nucleus joins its rounded shell with two curved strands. Correlated radial variation and a shared spline tangent at each landmark preserve the shell outline. The two strands start and finish on contour landmarks in the same order. The shell uses a lighter palette-derived outline than the nucleus. Connected specimens reserve the strand side of the shell for those details.

### Validation

Deterministic seed, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements, no accidental clipping. Compare all reference variants and 100 seeds at Lab scale.
