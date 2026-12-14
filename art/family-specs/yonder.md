# Yonder — hand-drawn family specification

![Original hand-drawn Yonder specimens](../drawn/yonder.png)

## Agreed design

- The right-hand sketch shows mountains or trees along the horizon.

## Proposed parameterization

| Parameter | Behavior |
| --- | --- |
| Horizon | Vary curvature and tilt, from the shallow central arc to the diagonal horizon in the right sketch |
| Horizon subject | Use the drawn skyline of uneven towers, a lone disc above the horizon, or a silhouette of mountains or trees |
| Horizon details | Vary tower or peak height and spacing, or the disc's size and offset |
| Foreground perspective | Vary the position of the convergence point near the horizon, the spread of the strokes, and their slight curvature |
| Road markings | Use a short dashed centerline for the road in the skyline and lone-disc scenes |
| Palette | Use prefix-derived linework and any optional fills |

## Rendering rules

Establish the horizon and place the distant subject relative to it. Below the horizon, draw perspective strokes that narrow toward a shared area near the horizon and fan out toward the foreground. Leave a small visual gap near the convergence point where the source shows one. In the skyline and lone-disc variations, use two road edges and sparse center dashes. For the mountains-or-trees variation, use the reference's looser fan of foreground strokes. Start with sparse linework and open space so the perspective and distant forms remain readable at icon size. Seed procedural choices deterministically. Treat suffix adornments separately from the landscape.

## Acceptance criteria

Each specimen reads as a distant horizon with a foreground receding toward it. The skyline, lone disc, and mountains or trees remain distinguishable without dense detail. Foreground strokes support the sense of distance and leave clear space around the horizon.

## Open implementation details

Road or landscape fill, the exact interpretation and count of the foreground strokes in the right sketch, and the variation frequencies remain provisional. Variations do not affect gameplay rarity.

Status: specification only.
