# Echo — hand-drawn family specification

![Original hand-drawn Echo specimens](../drawn/echo.png)

## [Current renderer](../art.js#L2918)

Build the source from 10, 5, 3 or 12 points respectively. Add one guaranteed repeat plus a Poisson draw with mean 1.45. Cap spacing so the repeats span at most 44.

**Variant** `0`, `1`, `2`, `3`

## Original design and review notes

### Agreed design

- Start with one filled shape stamp and at least one filled repeat of that same shape. Every specimen has at least two stamps.
- Draw the repeat count from a Poisson distribution adjusted to guarantee at least one repeat.
- Fill the visible portions of the repeats. Both the outline and the fill may become progressively lighter on stamps farther behind the front stamp.
- The drawing shows four base contours: irregular and lobed, a rounded wedge with a concave back, a slightly irregular triangle, and an oval. Each uses the same overlapping repeat treatment.

### Proposed parameterization

| Parameter | Behavior |
| --- | --- |
| Base contour | Vary proportions and contour irregularity within the four drawn shapes |
| Repeat count | Use one plus a seeded Poisson draw; leave the rate provisional |
| Offset direction and distance | Choose a seeded direction and spacing that preserve overlap and keep the exposed contours legible |
| Palette | Use prefix-derived fill and outline colors |
| Lightening | Optionally lighten both fill and outline progressively with depth, preserving enough contrast to see the rearmost stamp |

### Rendering rules

Generate the base silhouette once and reuse its geometry for each stamp. Offset repeats successively along the same direction. Draw from back to front so each nearer stamp occludes the overlapping area of the stamp behind it. The visible bands follow the base contour and may appear in separate sections where the underlying silhouette is exposed. Frame the entire stack and preserve readable bands at small sizes. Seed all procedural choices deterministically. Treat suffix adornments separately from the family stamps.

### Acceptance criteria

Every specimen shows one filled front stamp and at least one visible filled repeat of the same shape. The repeats overlap the nearer stamps and follow their contour. When lightening is applied, stamps farther back have lighter fill and outline while remaining legible.

### Open implementation details

The Poisson rate, base shape frequencies, offsets, and amount of lightening remain provisional. Repeat count does not affect gameplay rarity.
