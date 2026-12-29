# Zephyr — parameterization

![Original hand-drawn reference](../drawn/zephyr.png)

## [Current renderer](../art.js#L532)

Space three curl lanes 7.2–8.9 apart with individual radii of 4.7–7.2. Rotate the whole bundle independently of its layout.

**Variant** `upright staggered`, `long horizontal`, `compact`

## Original design and review notes

Three separate approximately parallel wind strokes, each terminating in an open inward curl on the same general end of the bundle. Three numbered references show upright long staggered curls, horizontal long strokes with mixed curl directions, and short compact curls. Use three strokes initially; curved stems with varied departure and arrival angles, a nominal lane spacing of 7.2–8.9 local units, and staggered endpoints. Compact variants use shorter stems. The entire bundle can point in any direction independently of its layout. Each stem transitions tangent-continuously to a decreasing-radius curl of 150–300 degrees, curl radius 4.7–7.2 local units independently sampled for every stroke without a position-specific preference; allow opposite curl handedness where clearance permits. Reject self-intersections and inter-stroke crossings; preserve a visible opening in each curl. Rotate group as unit. Prefix palette strokes, no enclosing fill; suffix sites along straight portions or outer curl bends, never inside tight curl center. Numeric labels are not geometry.

### Validation

Deterministic seed, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements, no accidental clipping. Compare all reference variants and 100 seeds at Lab scale.
