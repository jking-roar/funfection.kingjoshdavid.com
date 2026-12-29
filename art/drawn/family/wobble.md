# Wobble — parameterization

![Original hand-drawn reference](../drawn/wobble.png)

## [Current renderer](../art.js#L611)

Tilt ranges are −28° to −12°, −6° to 6° and 13° to 28° before reflection. An independent 12.5% draw bends one side inward.

**Variant** `narrow leaning`, `squat flared`, `tapered leaning`

## Original design and review notes

A rounded short cylinder or truncated cone with visible closed oval top, curved bottom and detached motion strokes on one or both sides. Three examples show narrow nearly cylindrical body leaning left, squat flared upright body, and leaning tapered body. Body height/base width 0.9–2.0; top/base width ratio 0.56–0.90 (strictly narrower for every form and seed); top ellipse height 0.22–0.55 top width; axis tilt ±30 degrees; Both flanks bow outward by default. One flank bows inward with probability 1/8, with the side selected by the seed. The bottom curve follows the flank tangents. Use common top and bottom cross-section landmarks; outer body silhouette continuous, top rim drawn once, only visible lower arc. Motion marks 2–3 per active side, short curved roughly parallel strokes, spaced 5–15% body width from contour, varied length and offset, no intersection with body. Prefix-derived contrasting top and body fills; suffix candidates on body face or rim without confusing motion marks. Static representation, no animation implied.

### Validation

Deterministic seed, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements, no accidental clipping. Compare all reference variants and 100 seeds at Lab scale.
