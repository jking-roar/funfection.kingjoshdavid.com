# Xyloid — hand-drawn family specification

![Original hand-drawn Xyloid specimens](../drawn/xyloid.png)

## [Current renderer](../art.js#L2788)

Choose angular foliage 46% of the time. Vary crown width from 31 to 50, height from 22 to 33 and trunk lean from −7 to 7.

**Variant** `angular`, `lobed`

## Original design and review notes

### Agreed design
- Tree-like morphology only; exclude the wood cross-section / growth-ring archetype.
- Use the artist's tree drawing style: irregular continuous canopy, trunk, exposed roots, and selective internal branch lines suggesting continuous woody growth.
- Rounded/lobed and more angular canopy contours are valid variations of the same morphology.
- All colors are driven by the prefix palette. The trunk and branches may receive a subtle bias toward brown or beige, while retaining their prefix-derived color identity. Do not replace the prefix palette with fixed conventional tree colors.

### Proposed parameterization
| Parameter | Behavior |
| --- | --- |
| Canopy width and height | Independently variable, narrow to broadly spreading |
| Canopy angularity | Rounded/lobed through more pointed/angular |
| Canopy asymmetry | Mild to pronounced |
| Trunk thickness | Slender to substantial |
| Trunk curvature and taper | Straight to gnarled, variable taper |
| Root count | Initially 2–6 |
| Root length and spread | Independently variable |
| Internal branch lines | Selective, following the growth structure |
| Trunk grain | Optional sparse lines following woody fibers |
| Palette | Prefix-derived for canopy, trunk and branches |
| Wood-tone bias | Optional subtle brown or beige influence on trunk and branches |
| Orientation | Seeded in-plane rotation |

### Rendering rules
Generate a connected structural skeleton for roots, trunk and branches, then construct a continuous irregular canopy envelope around the upper growth. Integrate trunk and canopy coherently. Suggest branching with selective interior lines rather than explicitly rendering a dense fractal branch network. Preserve hand-drawn irregularity and exposed roots. Derive colors from the prefix first; optionally blend a small amount of brown or beige into the trunk and branch colors, including exposed woody roots if appropriate. Keep the wood-tone influence subordinate to the prefix identity. Seed choices deterministically.

### Acceptance criteria
Every specimen reads as a tree in the artist's visual style, with recognizable canopy, trunk and roots. No cross-section specimens. Canopy angularity, proportions and growth structure vary while retaining family identity. Colors remain recognizably prefix-derived even when a subtle woody tint is applied.

Numerical ranges, tint strength, tint frequency and exact blending method are provisional.
