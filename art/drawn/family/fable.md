# Fable — hand-drawn family specification

![Original hand-drawn Fable specimens](../drawn/fable.png)

## [Current renderer](../art.js#L3016)

Choose one uppercase glyph uniformly. Scale its width by 0.78–1.19 and height by 0.88–1.12, with slant from −0.1 to 0.1. The family transform skips mirroring to keep the letter readable.

**Variant** `A–Z`

## Original design and review notes

### Agreed design

- The family can use letters beyond the three examples in the drawing.
- Use blackboard-bold letterforms.

### Proposed parameterization

| Parameter | Behavior |
| --- | --- |
| Letter | Choose from a set that includes the sketched A-, B-, and D-like forms; use uppercase letters as the initial scope |
| Doubled strokes | Place the characteristic parallel lines according to the chosen letter's structure |
| Proportions | Vary width, stroke spacing, bowl size, and asymmetry while retaining letter recognition |
| Orientation | Allow seeded tilt or rotation, as in the angled sketch |
| Flourishes | Use a sparse selection of curls, edge scallops, and short arcs that follow nearby strokes |
| Palette | Derive letter and flourish colors from the prefix palette |
| Counters | Start with transparent spaces inside enclosed letterforms, pending confirmation |

### Rendering rules

Construct recognizable blackboard-bold letterforms with slightly irregular paths. Use the source drawing as the style reference for line wobble, unequal bowls, and flourishes. Keep doubled strokes visibly separate and keep counters legible at icon size. Fit flourishes to the letter's structure so they follow its stems, bowls, or terminals without obscuring the base letter. Treat suffix adornments separately from these family flourishes. Seed all procedural choices deterministically.

### Acceptance criteria

Each specimen reads as a recognizable, hand-drawn blackboard-bold letter. Its doubled strokes and characteristic gaps survive at small sizes. The letter repertoire can extend beyond the three drawn examples while retaining the same stroke and flourish treatment.

### Open implementation details

The initial letter set, counter fill, ornament frequencies, and rotation range remain provisional. Letter choice does not affect gameplay rarity.
