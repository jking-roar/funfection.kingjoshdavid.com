# Zymic — parameterization

![Original hand-drawn reference](../drawn/zymic.png)

## [Current renderer](../art.js#L473)

Place three bodies in an offset triangle or two in a stack or diagonal. The main radius is 13–15 and group tilt stays within ±10°.

**Variant** `asymmetric triangular cluster`, `stacked nested pair`, `diagonal pair`

## Original design and review notes

Review status: revised asymmetric cluster pending visual review. Full plate and suffix validation pending.

A directional effervescent group: two or three larger irregular rounded bodies clustered at one end and a trail of smaller detached bubbles receding away. Three sketches show triangular cluster, stacked pair with nested inner contour in largest body, and diagonally staggered pair. Choose these base arrangements with equal initial weights; largest body diameter 20–40% group span, other large bodies 0.55–0.9 largest diameter; 2–4 detached trail bubbles; first radius 32–39% of dominant cell radius, then strictly decreasing by a factor of 0.60–0.67 per bubble. Alternate lateral offsets with independent variation. Keep the group upright. Triangular clusters use staggered asymmetric layouts, dominant cell off-center and near-round proportions; never place an elongated central cell above two symmetrical basal cells. Use 5–9 correlated rounded perimeter controls per large body, aspect 0.65–1.5; small bubbles simpler. Larger bodies may touch or partially occlude but retain distinct outlines; trail bubbles separated, staggered along gently curved common axis. Optional short curved highlight inside large bodies or nested irregular ring in dominant body. Prefix-derived related fills and contrasting outlines/highlights; suffix sites on larger bodies only, keep bubble trail legible.

### Validation

Deterministic seed, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements, no accidental clipping. Compare all reference variants and 100 seeds at Lab scale.
