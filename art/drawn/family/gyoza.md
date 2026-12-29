# Gyoza — hand-drawn family specification

![Original hand-drawn Gyoza specimens](../drawn/gyoza.png)

## [Current renderer](../art.js#L2760)

Choose the full crescent or round dumpling with 5–12 crimps and skew from −9 to 9. The thin crescent (form 0) is excluded.

**Variant** `1`, `2`

## Original design and review notes

### Agreed design
- Enclosed dumpling-like anatomy with a crimped edge and an internal curved seam.
- Elongated crescent and rounded/bilabial forms are valid.
- The interior curve always bows outward toward and follows the crimped edge.
- Rounded/bilabial specimens also retain the interior crimp-edge line.
- Prefix-derived coloration and hand-drawn irregularity.

### Proposed parameterization
| Parameter | Behavior |
| --- | --- |
| Body proportions | Elongated crescent to rounded/bilabial |
| Body curvature | Nearly straight to strongly curved |
| Crimp count | Initially 4–14 |
| Crimp depth and shape | Shallow to pronounced; rounded or irregular |
| Crimp distribution | Varies with silhouette |
| Interior seam | Required; bows toward and follows the crimped edge |
| Seam length and offset | Variable while retaining correspondence to the crimped contour |
| Asymmetry | Variable |
| Shading | Optional differentiation of folded regions |
| Orientation | Seeded rotation |

### Rendering rules
Generate the enclosed outer body and crimped contour first. Derive the interior seam from the underlying smooth envelope of the crimped edge, offset inward, so its curvature echoes the edge rather than bowing away from it. Retain the seam in rounded/bilabial forms. Keep the seam and crimping legible at small sizes, avoid unrelated internal decoration, and seed all choices deterministically.

### Acceptance criteria
Every specimen retains a dumpling-like silhouette, visible crimping and an interior line that bows toward the crimped edge, including the rounded forms.

Numeric ranges, variant probabilities, exact crimp coverage and shading remain provisional.
