# Cinder — parameterization

![Original hand-drawn reference](../drawn/cinder.png)

## [Current renderer](../art.js#L1882)

Forms 0–3 divide the body into 4, 3, 6 or 4 pieces respectively. Form 2 stretches horizontally (aspect 1.35–1.8). Gap calculations account for display scale. The variant stores aspect multiplied by 100 and rounded.

**Variant** `cinder-form-count-aspect`

## Original design and review notes

An irregular polygonal clinker with three to six enclosed, interlocking compartments. Four reference morphologies: narrow four-pocket, rounded three-pocket, broad six-pocket, and irregular upright four-pocket.

- Use a 10–15 vertex irregular outer polygon with aspect ratio 0.65–1.8. Preserve facets, asymmetry, and shallow concavities.
- Recursively partition the polygon with shared jagged polylines rather than relying on Voronoi cells. Each cut has 2–5 bends, varied offset, and unequal resulting areas. Preserve pronounced interlocking notches; do not impose a regular grid.
- Use a common physical separation of 2.2–2.8 local units between compartments and between compartments and the outer outline. Offset each shared partition edge inward by half that distance on both sides, and exterior-facing edges by the full distance. Neighboring edges follow parallel segments; outward-facing edges follow the exterior. Keep the matrix connected and avoid overlapping pockets, crossings, and small slivers.
- Use predominantly angular edges with rounded stroke joins, not smoothed amoeba-like shapes.
- Use exactly one shared prefix-derived fill for all compartments, contrasting with the matrix; use a consistent outline color.
- Place suffix anchors on the exterior, not across pocket boundaries.
- Reject invalid partitions and regenerate deterministically from the seed. Verify compartment count, simple polygons, containment and separation.

Initial standalone geometry test: 100 review seeds, all four variants represented, no exceptions. Visual review and complete prototype integration testing remain outstanding.
