# Bloom — hand-drawn family specification

## [Current renderer](../art.js#L2089)

Offset two layers of 3–6 petals each by half a step around one or two centers. Half the seeds select pointed rear tips. Compress the vertical axis by a factor of 0.75–1.

**Variant** `petal count-pointed-center count`

## Original design and review notes

Reference: artist's three Bloom sketches, Family Art 2026 12 13, page 2.

![Original hand-drawn Bloom specimens](../drawn/bloom.png)

### Agreed design
- Floral organism with foreground and background petal layers around a common center.
- Foreground petals are always rounded; background petals vary between pointed and rounded.
- Both layers derive their colors from the prefix palette. Use the brighter prefix-derived color for foreground petals and a comparatively subdued color for background petals.
- Include sparse internal contour lines suggesting petal curvature.
- Include one or two central circles representing the center of a flower.
- Retain organic, hand-drawn irregularity; no stem or leaves in the proposed body plan.

### Proposed implementation parameters (tunable, not artist-confirmed numerical requirements)
- Foreground count: 3–6; background count initially matches foreground count.
- Stagger rear petals approximately half a petal interval so they show through foreground gaps.
- Vary each petal's length, width, curvature and angular spacing independently within coherent bounds.
- Rear radius initially 70–100% of foreground radius; ensure rear petals remain visible.
- Rear tip style: rounded or pointed; weighting not yet specified.
- Central circles: 1 or 2; weighting, size and placement not yet specified.
- Sparse curved interior marks; mild to moderate asymmetry; optional moderate foreshortening.
- Seed all morphological choices deterministically. Prefix palette supplies color rather than hardcoded flower colors.

### Open decisions
Whether single-layer specimens are permitted was not explicitly resolved; use two layers as the initial working default. Exact palette mapping, numerical bounds and distribution weights require visual tuning.

### Acceptance criteria
Foreground petals never become pointed; rear petals can be either rounded or pointed. Foreground is visibly brighter than background while both remain prefix-dependent. Flower center has one or two circles and interior contours remain subordinate to the silhouette. Generated specimens retain a recognizable floral identity.
