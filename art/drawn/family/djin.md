# Djin — parameterization

![Original hand-drawn reference](../drawn/djin.png)

## [Current renderer](../art.js#L1784)

All three forms use a width parameter of 22–27, a height multiplier of 0.93–1.29 and a tail length of 24–39. Either side is equally likely.

**Variant** `djin-0`, `djin-1`, `djin-2`

## Original design and review notes

Single rounded head blending seamlessly into one tapering ghostlike tail, with exactly two open inverted-U/arch marks inside head. Three variants: straight tapered drop, sinuous narrow tail, broad swept crescent. Head aspect 0.75–1.3; tail length 0.35–1.0 head height; vary tail bend direction, curvature and neck width 0.15–0.55 head width. Build continuous closed contour with tangent-matched joins and tapered terminal. Two marks vary in arch height, width and slight asymmetry but remain visibly paired, open at bottom and inside head. Prefix body fill and contrasting marks; adornments on head flank or broad tail, not between or over marks. No added mouth or limbs.

### Validation

Use deterministic seed, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements and no accidental clipping. Compare all reference variants and inspect 100 seeds at Lab scale before integration.
