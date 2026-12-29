# Umber

![Original hand-drawn reference](../drawn/umber.png)

## [Current renderer](../art.js#L4194)

Stack 5–6 color bands. Diagonal stacks (52%) drift by 17–26, while the remaining stacks drift by at most 8 in either direction.

**Variant** `diagonal stack`, `layered stack`

## Original design and review notes

### Design specification

- Layered overlapping bands of contrasting colors, with the two darkest bands at the bottom in every orientation.
- Irregular, predominantly parallel scribbled strokes.
- Vary band thickness, width and inclination.
- Colors bleed together through short interleaved strokes. Across each boundary, one neighboring ink gives way gradually to the other. Occasional longer strokes cross the layers.
- No enclosing outer contour.

- Build dense bands from repeated strokes that turn back into the same color. Stagger the ends and let occasional strokes cut across the next band.

### Provenance

Design notes are interpretations of the submitted sketch unless explicitly identified as artist guidance. Preserve the original PNG unchanged.
