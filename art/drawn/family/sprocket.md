# Sprocket — hand-drawn family specification

![Original hand-drawn Sprocket specimens](../drawn/sprocket.png)

## [Current renderer](../art.js#L2141)

Choose 6–16 teeth unless the drive supplies a count. Spiky teeth occur on 21% of draws and holes on 55%. All recesses share a root circle.

**Variant** `teeth-spiky-holes`

## Original design and review notes

### Agreed design
- Mechanical cog-like body with outward teeth and one central rotational axis location, visibly indicated by a central mark or aperture.
- Teeth vary in length and texture. Flat-ended teeth are preferred, but spiky teeth are also valid.
- Optional holes arranged in a circular ring around the rotational axis, evocative of holes used to measure rotation speed.
- Optional chain engages the cog teeth, wraps partially around the cog, may extend beyond the microscopic field of view, or may wrap around another Sprocket cog virus.
- Preserve hand-drawn irregularity and prefix-dependent coloration.

### Proposed parameterization
Numerical defaults are provisional and subject to visual tuning.

| Parameter | Proposed range or behavior |
| --- | --- |
| Tooth count | 6–16 |
| Tooth length | Independently variable, relative to body radius |
| Tooth width | Independently variable within angular spacing constraints |
| Tooth profile | Flat-ended preferred; pointed/spiky also allowed |
| Tooth texture | Smooth, rough or irregular edge treatment; vary across teeth |
| Body shape | Circular, with one shared root radius per cog |
| Axis | Exactly one central rotational axis per cog; mark or aperture varies in size and shape |
| Rotation measurement holes | Optional ring of 4–12 holes, approximately equally spaced at a common radius around the axis |
| Hole size | Variable between specimens; approximately consistent within a ring |
| Chain presence | Optional, seed-determined; frequency not yet specified |
| Chain coverage | Partial wrap, with continuous extensions where applicable |
| Chain geometry | Link pitch, link width, wrap angle, slack and exit direction |
| Chain continuation | End in view, extend outside microscope view, or engage another Sprocket cog |
| Orientation | Rotation and modest foreshortening |
| Color | Prefix-derived palette, with contrast between cog, markings and chain |

### Structural and rendering rules
- Generate the cog and its axis first, then the optional concentric hole ring and optional chain.
- All grooves between teeth follow circular arcs centered on the axis at a single root radius per cog. Tooth-wall texture may vary smoothly without introducing angular reversals.
- Flat tooth profiles must predominate statistically; exact flat/spiky weighting is not specified. Preserve recognizable cog anatomy even with spiky teeth.
- Ensure holes remain inside the body and separate from the axis and teeth. Align the hole ring with the projected axis when foreshortened.
- Chain links should follow a coherent path and approximately match the cog pitch where engaged. For inter-specimen engagement, construct the path at composition level after cog positions and orientations are known; clip frame-exiting chains at the microscope boundary, not the individual specimen boundary.
- No requirement for a second cog in single-specimen compositions; a chain can extend out of view instead.
- Seed all choices deterministically. Preserve organic irregularity without losing mechanical readability.

### Open tuning decisions
Exact numerical ranges, flat/spiky weighting, chain frequency, hole-ring frequency and chain routing probabilities are provisional or unspecified. Multi-cog chain rendering requires composition-level support.

### Acceptance criteria
Every cog has a single visible central axis location. Teeth have variable lengths and textures with flat ends preferred and spiky variants possible. Optional rotation-measurement holes form a circular ring around the axis. Optional chains can wrap a cog, extend out of the microscopic field, or connect to another Sprocket when composition permits. The result remains recognizably mechanical.
