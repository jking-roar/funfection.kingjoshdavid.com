# Icicle — hand-drawn family specification

![Original hand-drawn Icicle specimens](../drawn/icicle.png)

## [Current renderer](../art.js#L2178)

The variant counts rounded drips descending from one irregular cap. Width ranges from 8–14 for one drip, 23–35 for two and 36–49 for three or four. Length ranges from 76 to 93.

**Variant** `1–4`

## Original design and review notes

### Agreed design
- Elongated continuous ice-like silhouette with smooth contours evocative of dripping and refreezing.
- No internal linework.
- Tips may be rounded or pointed, without angular crystalline facets.
- Protrusions may occur along the body and in opposing axial directions; do not impose a terminal crown on every specimen.
- Keep shapes simple and narrow; do not make every variant resemble the complex third sketch.

### Morphological archetypes
1. Forked: slender stalk splitting into two elongated, unequal prongs, with a deep smooth indentation. Preserve the simple fork of sketch 1; it need not have additional side protrusions.
2. Soft lightning bolt: narrow staggered silhouette with offset elongated portions and opposing short protrusions, as in sketch 2. Smooth all transitions while retaining the stepped lightning-like body plan.
3. Multi-pronged: wider central formation with several elongated projections in opposing directions and deep smooth recesses, as in sketch 3.

### Proposed parameterization
- Archetype selection: deterministic, weights unspecified.
- Overall aspect ratio: initially 2:1–6:1, with slender forked and lightning forms generally narrower.
- Body curvature, prong length, width, taper, tip sharpness, offset and indentation depth: independently variable within archetype constraints.
- Protrusion count and attachment distribution: archetype-specific rather than a shared dense branching rule.
- Lightning offset and step length: variable; retain soft bolt silhouette.
- Rotation: unrestricted, seeded.
- Color: prefix-derived; no internal contour lines or decorative markings in the family routine.

### Rendering rules
Generate the archetype-specific continuous silhouette using smooth curves. Preserve large uninterrupted spans of narrow body and deep recesses between prongs. Avoid superfluous branches, busy outlines, facets, and internal lines. Pointed tips may be formed by smoothly converging sides. Seed all morphological choices deterministically.

### Acceptance criteria
Each archetype is recognizably distinct and closely matches its corresponding hand-drawn reference. All forms read as dripping/refrozen material, not trees, snowflakes or generic multi-spiked blobs. No internal linework. Numerical bounds and archetype probabilities remain provisional.
