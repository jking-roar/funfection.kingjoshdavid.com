# Yolk — hand-drawn family specification

![Original hand-drawn Yolk specimens](../drawn/yolk.png)

## [Current renderer](../art.js#L2365)

An independent draw selects twins for 1% of seeds. The aspect range is 0.7–1 for twins and 0.51–1 for singles.

**Variant** `single`, `double`

## Original design and review notes

### Agreed design
- Soft, irregular, enclosed egg-like body with simpler, rounded internal yolks.
- Exactly 99% single yolk and 1% double yolk, selected deterministically from the specimen seed, independently of gameplay rarity.
- Double yolks must be very close together, nearly touching, not widely separated.
- Prefix-derived colors with clear tonal distinction between membrane and yolk; brightness ordering remains open.

### Proposed parameters
- Outer aspect ratio: 1:1–2.2:1; smooth organic contour with variable irregularity.
- Yolk diameter: initially 20–40% of body diameter; circular to mildly irregular.
- Single yolk position: central to moderately eccentric.
- Double yolk placement: narrow gap between boundaries, both fully contained and individually legible; adjust membrane dimensions to fit.
- Membrane outline thickness, orientation and tonal contrast: variable.
- No inherent appendages or unrelated internal decoration.

Numerical geometry ranges are provisional. Preserve the egg-like silhouette and hand-drawn irregularity.
