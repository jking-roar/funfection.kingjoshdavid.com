# Fjord — hand-drawn family specification

![Original hand-drawn Fjord specimens](../drawn/fjord.png)

## [Current renderer](../art.js#L2853)

Form 0 has a curved edge opposite 4–7 jagged steps. The other forms place pale water between rock faces, using the brightest palette color mixed with 42% white. Rotation stays within ±32°.

**Variant** `0`, `1`, `2`

## Original design and review notes

### Agreed design

- Fjord can show two opposing banks with a channel between them, as in the left and right drawings, or a single side of a fjord, as in the middle drawing.
- The single-bank form has no channel. Its outline has a deeply curved side, a rounded turn, and an opposing edge with irregular points.
- In the paired form, fill the channel with the lighter color in the prefix palette, softened toward pastel.

### Proposed parameterization

| Parameter | Behavior |
| --- | --- |
| Form | Paired banks or a single bank |
| Paired bank proportions | Vary peak height, width, and lean independently to retain asymmetry |
| Channel width and bend | Range from a narrow, winding channel to a broad, smooth bend, following the two paired sketches |
| Channel edges | Vary between broad curves and a few irregular sharp steps |
| Single-bank curvature | Vary the depth of the concave side and the breadth of the rounded turn |
| Single-bank points | Vary their size and spacing while retaining a visibly stepped edge |
| Palette | Derive bank colors from the prefix and use its lighter color, slightly softened toward pastel, for the channel |

### Rendering rules

For paired specimens, shape both banks around the same channel. Use the facing edges to define the channel fill and carry each end to the opening between the banks. Preserve the uneven peaks, irregular contours, and enough channel width for the light fill to read at small sizes. For a single-bank specimen, draw one closed silhouette with a deep smooth curve, a rounded turn, and irregular points along the opposing edge. Keep the concave area outside that silhouette open to the background. Use subtle contour variation and sparse shading. Keep suffix adornments separate from the family silhouette. Seed procedural choices deterministically.

### Acceptance criteria

Paired specimens read as two uneven banks with a clearly visible, light pastel channel between them. Both the narrow, stepped channel and the broad, smooth bend remain recognizable. The single-bank specimen reads as one side of the same landform, with the curved edge and irregular points visible and no channel fill.

### Open implementation details

Form frequencies, dimensions, point counts, and the exact amount of pastel softening are provisional. Form selection does not affect gameplay rarity.
