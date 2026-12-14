# Mirth — hand-drawn family specification

![Original hand-drawn Mirth specimens](../drawn/mirth.png)

## Agreed design

- Use the drawn morphology of one irregular rounded body with a single off-center crescent.
- Fill the crescent with a contrasting or complementary color from the prefix palette.

## Proposed parameterization

| Parameter | Behavior |
| --- | --- |
| Body proportions | Vary from a squat oval to a taller, softly irregular silhouette |
| Crescent placement | Vary the position around the body, including the side, upper, and lower placements in the drawing |
| Crescent span and thickness | Vary from a compact sideways crescent to a narrow arch or broad smile |
| Crescent tips | Vary taper, asymmetry, and slight differences in tip height |
| Palette | Choose body and crescent fills from the prefix palette with enough separation to read at small sizes |

## Rendering rules

Build one continuous, gently irregular body contour. Form the crescent with two curved edges that meet at tapered tips. Place it off-center with its convex edge toward the nearby body perimeter and its concave edge facing inward. Keep the crescent completely inside the body with a visible margin even at small sizes. Fill both shapes and keep interior detail sparse. Seed all procedural choices deterministically. Treat suffix adornments separately from the family shape.

## Acceptance criteria

Each specimen reads as an irregular rounded body containing one distinct filled crescent. The crescent remains legible as its shape and placement vary, and its color contrasts with or complements the body color within the prefix palette.

## Open implementation details

Exact placement angles, placement frequencies, proportions, and palette selection rules are provisional.

Status: specification only.
