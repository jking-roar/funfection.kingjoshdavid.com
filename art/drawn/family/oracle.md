# Oracle — hand-drawn family specification

![Original hand-drawn Oracle specimens](../drawn/oracle.png)

## [Current renderer](../art.js#L3482)

Draw the brow and hook independently with probabilities of 56% and 46%. The two Boolean fields record their presence in that order.

**Variant** `brow-hook`

## Original design and review notes

### Agreed design

- Fill the area around the pupil.
- The middle sketch is a rotated variation of the same eye, with a slight change to the eyebrow or lid angle.

### Proposed parameterization

| Parameter | Behavior |
| --- | --- |
| Main sweep | Vary curvature, tilt, and how far the stroke extends past the eye |
| Eye contour | Vary the width and depth of the shorter rounded contour that meets the main sweep |
| Pupil | Vary between a compact irregular mark and a short dash, with slight shifts in position and tilt |
| Eyebrow or lid angle | Vary the angle slightly relative to the eye |
| Secondary marks | Optional parallel arc and small corner hook, as drawn |
| Orientation | Seeded rotation of the entire eye and its marks |
| Palette | Use a prefix-derived eye fill and contrasting linework and pupil |

### Rendering rules

Build a single eye around a long hand-drawn sweep. Join the shorter rounded contour to the sweep and fill the enclosed area around the pupil. Leave the ends of the main stroke extending beyond the filled region where appropriate. Draw any parallel arc or corner hook with enough separation for the strokes to remain readable. Keep the pupil distinct at small sizes and preserve subtle asymmetry. Apply rotation to the whole specimen after shaping the lid and brow. Seed all choices deterministically. Treat suffix adornments separately from the eye and its marks.

### Acceptance criteria

Each specimen reads as a single stylized eye with a filled interior, a small legible pupil, and a longer sweeping line. Adjusting the brow or lid angle and rotating the specimen preserves the same recognizable eye morphology.

### Open implementation details

Exact angle ranges, pupil proportions, accent frequencies, and palette roles are provisional. Variations do not affect gameplay rarity.
