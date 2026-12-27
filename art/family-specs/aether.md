# Aether — hand-drawn family specification

![Original hand-drawn Aether specimens](../drawn/aether.png)

## Agreed design

- The crossed lines in the reference are intentional interior texture.
- Keep the crossed lines thin.

## Proposed parameterization

| Parameter | Behavior |
| --- | --- |
| Implied perimeter | Vary roundness, elongation, and slight irregularity |
| Perimeter marks | Vary the spacing, length, and angle of detached ticks and dashes; allow a few curved hooks as in the left sketch |
| Interior treatment | Use thin crossed lines in the left and right variations, or the two swashes and small dash shown in the top variation |
| Crossed lines | Vary angle, spacing, and density to reproduce the loose crossed strokes on the left and the more regular diagonal grid on the right |
| Palette | Use prefix-derived colors, with stronger contrast for perimeter marks than for the crossed lines |

## Rendering rules

Lay out separate perimeter marks around an implied contour. Preserve visible gaps and allow the marks to differ in weight and angle. For crossed-line specimens, draw two sparse sets of thin strokes that intersect across the interior. Let their placement feel slightly irregular, with stronger alignment in the grid-like variation. Keep the crossed lines subordinate to the perimeter at icon size. For the top-sketch variation, place the heavier swashes and small dash within the broken perimeter. Seed all procedural choices deterministically. Treat suffix adornments separately from the interior and perimeter marks.

## Acceptance criteria

The detached perimeter marks imply a recognizable form with visible gaps. Where crossed lines appear, they read as fine interior texture and the perimeter remains the dominant feature. The swash variation retains the sparse interior arrangement of the top drawing.

## Open implementation details

Interior fill remains provisional. Start with a transparent interior when evaluating legibility. Mark counts, spacing, line weight, and variation frequencies are provisional. Variations do not affect gameplay rarity.

Status: specification only.
