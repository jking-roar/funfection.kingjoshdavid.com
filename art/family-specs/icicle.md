# Icicle — hand-drawn family specification

![Original hand-drawn Icicle specimens](../drawn/icicle.png)

## Agreed design
- Elongated, continuous ice-like body with smooth, flowing contours evocative of dripping water that has refrozen.
- Protrusions emerge from different positions along the body, including both ends and intermediate sides; do not restrict growth to one terminal crown.
- Protrusions can taper to a point or end softly rounded. Sharp tips are compatible with smooth contours; angular crystalline facets are not the primary visual language.
- Lines should communicate dripping, merging and refreezing rather than straight polygonal crystal construction.

## Proposed parameterization
Numerical ranges are provisional and subject to visual tuning.

| Parameter | Proposed range or behavior |
| --- | --- |
| Body aspect ratio | 2:1–6:1 |
| Main axis | Straight to gently curved |
| Body width | Slender to moderately broad, with gradual local variation |
| Protrusion count | 2–5 initially |
| Origin distribution | Distributed along the body; not all confined to one end |
| Growth direction | Predominantly longitudinal or oblique, with variation in both axial directions |
| Protrusion length | Independently variable, initially 20–80% of main body length |
| Protrusion width | Independently variable, tapering toward the tip |
| Tip geometry | Smoothly rounded through sharply pointed, with continuous flowing sides |
| Junction shape | Smoothly fused, with variable indentation depth and curvature |
| Interior lines | Optional sparse flowing contours suggesting successive drips or refrozen layers |
| Orientation | Seeded rotation within the microscope view |
| Color | Prefix-derived palette; tonal differentiation for internal layers if needed |

## Structural and rendering rules
- Generate a continuous elongated body and a set of protrusion attachment positions along its axis, rather than a single radial or terminal fan.
- Ensure protrusions occur in more than one longitudinal region. Permit asymmetric distribution, including growth at opposite ends and along the sides.
- Blend protrusion bases smoothly into the main body. Use curved outlines with gradual changes in width and taper; pointed tips need not introduce angular facets elsewhere.
- Maintain a coherent dominant axis while allowing individual protrusions to differ in direction, width, length and tip shape.
- Internal marks, if used, should follow the flow of the frozen material rather than use generic geometric hatching.
- Seed choices deterministically and preserve silhouette readability at small sizes.

## Acceptance criteria
Every specimen reads as an elongated formation of dripping and refreezing ice. Contours remain predominantly smooth; tips may be rounded or pointed. Protrusions are integrated into the body and distributed across more than one region rather than all sprouting from one end. Specimens do not default to snowflakes, angular crystal clusters or dense tree-like branching.

Status: design specification only; renderer not yet changed.
