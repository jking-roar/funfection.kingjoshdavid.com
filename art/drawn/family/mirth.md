# Mirth — hand-drawn family specification

![Original hand-drawn Mirth specimens](../drawn/mirth.png)

## [Current renderer](../art.js#L2947)

The variant records the quarter of the pose range. Build a lightly irregular shell from 16 points and vary the smile half-span from 58° to 80°.

**Variant** `0`, `1`, `2`, `3`

## Original design and review notes

### Agreed design

- Use the drawn morphology of one irregular rounded body with a single internal, smile-shaped crescent that closely parallels the nearby outer edge. The smile can rotate with the specimen, including fully upside down.
- Fill the crescent with a contrasting or complementary color from the prefix palette.

### Proposed parameterization

| Parameter | Behavior |
| --- | --- |
| Body proportions | Vary from a squat oval to a taller, softly irregular silhouette |
| Orientation | Vary the specimen's rotation to allow upright, sideways, and upside-down smiles |
| Crescent span and thickness | Vary from a compact sideways crescent to a narrow arch or broad smile |
| Crescent tips | Vary taper, asymmetry, and slight differences in tip height |
| Palette | Choose body and crescent fills from the prefix palette with enough separation to read at small sizes |

### Rendering rules

Build one continuous, gently irregular body contour. Form the crescent with two curved edges that meet at tapered tips. Shape its convex edge to closely follow the adjacent body perimeter, with its concave edge facing inward. Keep the crescent entirely inside the body with a narrow, visible margin at small sizes. Rotate the smile and body together so their relationship stays consistent. Fill both shapes and keep interior detail sparse. Seed all procedural choices deterministically. Treat suffix adornments separately from the family shape.

### Acceptance criteria

Each specimen reads as an irregular rounded body containing one distinct filled smile crescent that closely follows the outer edge from inside. The crescent remains legible as its shape and orientation vary, and its color contrasts with or complements the body color within the prefix palette.

### Open implementation details

Exact rotation frequencies, crescent proportions, margin width, and palette selection rules are provisional.
