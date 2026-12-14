# Glitch — hand-drawn family specification

![Original hand-drawn Glitch specimens](../drawn/glitch.png)

## Agreed design
Three distinct corruption morphologies:
1. Displaced: thin scattered segments, visibly misplaced or interrupted, rather than broad shifted chunks.
2. Overextended circle: a circular body with disproportionately long, rigid extensions, as though its geometry was accidentally corrupted. Extensions must not appear flexible, organic or flowing.
3. Pixelated: blocky pixel-like shapes with extensions.

All colors derive from the prefix.

## Parameterization
| Parameter | Behavior |
| --- | --- |
| Archetype | Displaced, overextended circle, pixelated |
| Displaced segments | Count, thinness, length, spacing, offset magnitude and direction |
| Source silhouette | Variable coherent source form for displaced segments |
| Circular body | Radius and modest irregularity |
| Rigid extensions | Count, direction, length, width and terminal geometry |
| Extension length | Disproportionately long relative to body radius; initial suggested range 1.5–4 body radii |
| Extension rigidity | Straight or rigid angular geometry; no flowing curves or flexible arms |
| Pixel geometry | Grid scale, occupied blocks, extension length and direction |
| Color | Prefix-derived |
| Orientation | Seeded rotation |

## Rendering rules
- Displaced: partition a source silhouette into thin sections and scatter them with visible gaps and offsets. Retain some suggestion of the source shape; do not render only broad displaced bands.
- Overextended circle: preserve a recognizable round body with excessively long rigid protrusions. Favor conspicuous geometric distortion over balanced radial anatomy; avoid neuron-like tapered, curved arms.
- Pixelated: build an irregular block-based form with grid-aligned extensions.
- Seed all choices deterministically. Preserve the deliberate sense of corruption; do not smooth away breaks or rigid geometry during the hand-drawn rendering pass.

## Acceptance criteria
The three variants are distinguishable. Displaced forms are thin and scattered. Circular forms have conspicuously overlong rigid extensions. Pixelated forms retain blocky geometry. All communicate apparent graphical corruption rather than ordinary organic variation.

Archetype weights, numerical bounds and exact terminal geometry remain provisional. The suggested extension length and source-form legibility are implementation proposals, not artist-specified requirements.

Status: specification only; renderer unchanged.
