# Cinder — parameterization proposal

![Original hand-drawn reference](../drawn/cinder.png)

Status: proposed; ranges subject to visual validation.

An irregular rounded clinker with a continuous outer boundary and several enclosed, irregularly shaped compartments. Four examples: narrow upright with four pockets, rounded with three, broad squat with six, and upright with four irregular pockets.

- Aspect ratio width/height 0.65–1.8; perimeter 8–16 correlated radial controls with shallow irregularity (3–12% radius).
- Select 3–6 interior compartments, biased to 4; increase count for broader bodies. Generate a partition of the interior with displaced shared boundaries, then inset each cell to create a connected matrix.
- Vary cell sizes and angularity; allow some concave cells; round corners modestly. Internal edges should be irregular, not perfectly straight Voronoi polygons.
- Maintain continuous outer rim and matrix; cells never overlap or touch outer contour; minimum gap about 1.5 outline widths. Avoid tiny sliver cells.
- Use prefix-derived contrasting or complementary fill for pockets and matrix; outline exterior and individual compartments. Suffix candidates on perimeter or sufficiently wide matrix areas, not straddling cell outlines.
- Validate three-pocket, four-pocket, broad six-pocket and irregular upright examples.

## Common requirements

Seeded deterministic sampling, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements, no accidental clipping. Review at least 100 seeds and compare all reference variants before app integration.
