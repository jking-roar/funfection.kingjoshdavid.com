# Uvula — hand-drawn family specification

![Original hand-drawn Uvula specimens](../drawn/uvula.png)

## [Current renderer](../art.js#L2823)

The variant counts teeth, including a toothless form. Vary aspect from 0.7 to 1.06 and radius from 29 to 35.

**Variant** `0`, `1`, `2`, `3`

## Original design and review notes

### Agreed design
- Hollow mouth-like body with an inward uvula-like protrusion.
- The interior opening is genuine negative space (transparent), not a lighter filled region.
- Teeth are optional inward projections along only part of the opening. They must never encircle the entire cavity.
- Teeth may be rounded, sharp or square.
- Outer silhouettes may be rounded, oval or distorted, as in the original drawings.
- Prefix-derived tissue coloration; optional sparse tissue shading.

### Proposed parameterization
| Parameter | Behavior |
| --- | --- |
| Outer silhouette | Rounded, oval or asymmetric/distorted |
| Opening shape | Smooth to irregular |
| Wall thickness and uniformity | Variable |
| Cavity proportion | Variable, retaining visible negative space |
| Uvula length and width | Variable |
| Uvula shape | Rounded, tapered, bulbous or somewhat angular |
| Uvula curvature | Straight to curved |
| Teeth presence | Optional |
| Teeth coverage | Partial only; never the entire perimeter |
| Teeth count and spacing | Variable, preserving legibility |
| Teeth geometry | Rounded, sharp or square |
| Tissue shading | Optional and sparse |
| Color | Prefix-derived |
| Orientation | Seeded rotation |

### Rendering rules
Construct an enclosed outer silhouette and subtract the interior opening using a compound path or equivalent true cutout. Preserve the inward uvula-like anatomy. When teeth are present, generate them along selected partial regions of the opening, projecting inward from the surrounding tissue. Do not treat teeth as a mandatory scalloped perimeter or a separate family archetype. Keep the cavity transparent and apply color and optional shading to the tissue. Maintain readable negative space and avoid excessive anatomical detail. Seed all choices deterministically.

### Acceptance criteria
Every specimen reads as a hollow mouth-like structure with an inward uvula-like form and genuine negative space. Teeth, when present, occupy only part of the cavity perimeter and may be rounded, sharp or square. Avoid fully toothed rings and generic scalloped wreaths.

### Open implementation details
The exact attachment and fill treatment of the open-ended uvula contour in the toothed reference drawing was not explicitly resolved; preserve the reference drawing and allow implied attachment as a candidate rather than requiring it. Tooth probabilities, counts, coverage ranges, wall thickness ranges and shading treatment remain provisional.
