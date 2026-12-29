# Xebec — parameterization

![Original hand-drawn reference](../drawn/xebec.png)

## [Current renderer](../art.js#L592)

Choose one of two two-mast layouts or a three-mast layout. Each sail independently has a 45% chance of being triangular (T), otherwise quadrilateral (Q). Tilt the group by up to 9° either way.

**Variant** `two or three T/Q flags`

## Original design and review notes

Review status: reviewed candidate renderings. Full plate and suffix validation pending.

A shallow curved boat hull with two or three masts bearing sails. Numbered variants: two unequal quadrilateral sails; one rectangular and one triangular sail; three quadrilateral sails with dominant central sail and smaller flanking sails. Use the three mast layouts with equal initial weights. Independently choose a triangular sail with probability 45% on each mast; otherwise choose a quadrilateral. Every arrangement of two or three sails is possible, including all triangular sails. Hull length/height 7–15, shallow upward-curved ends, variable asymmetry; mast heights 0.45–1.0 hull length, distributed along hull with minimum separation. Quadrilateral sails have modest billow and taper, triangular sail attached along one mast; widths 0.18–0.55 hull length. Mast lines extend from hull to sail tops, may show on sail face as drawn; deliberate painter ordering for overlapping sails. Optional 1–4 short parallel or gently wavy seam/detail strokes on dominant sail, clipped to its interior. Prefix-derived contrasting hull and sail fills; suffix sites on exposed sail faces, hull or mast tips, avoid overlaps. Preserve slender hull, no added cabin, water or rigging inferred.

### Validation

Deterministic seed, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements, no accidental clipping. Compare all reference variants and 100 seeds at Lab scale.
