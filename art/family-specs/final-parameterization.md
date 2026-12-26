# Final family parameterization — visual differentiation

Apply this guidance alongside the individual family specifications and original drawings. Artist corrections and original drawings take precedence over inferred distinctions. Do not remove families or alter existing renderers solely on the basis of this preliminary specification-level review.

| Family | Compare against | Initial risk | Differentiation guidance |
|---|---|---|---|
| Hollow | Wobble, Gyoza | High | Preserve an incomplete or visibly overlapping perimeter with distinct turning ends and sparse interior markings; avoid generic fully closed blobs. |
| Murmur | Lyric, Zephyr, Eddy | High | Retain an elongated asymmetric central stroke with integrated loops and detached surrounding curves; avoid generic waves or vortices. |
| Rhyme | Echo, Lyric | High | Use complementary paired motifs with approximate symmetry, not exact copies; vary relative size and curvature while preserving their relationship. |
| Tizzy | Tangle, Spark, Glitch | High | Keep contrasting background fill and an erratic continuous scribble with mixed angular and curved turns; avoid predominantly branching geometry. |
| Myrrh | Quiver, Yolk | Moderate | Make the contrasting emerging structure substantial enough to define the silhouette of the vessel. |
| Quark | Tangle, Nexus | Moderate | Preserve individually legible orbital loops and attached particles; avoid intersections that obscure the orbits. |
| Velour | Bramble, Pollen | Moderate | Use short, dense, unbranched bristles and a dominant closed body. Every bristle must touch/cross the contour or be entirely inside it; no detached exterior marks. |
| Skald | Ibex, Hyrax | Moderate | Preserve helmet-like construction and contrasting rim/band; horns alone must not define the family. |
| Umber | Lattice, Zephyr, Ripple | Moderate | Keep overlapping groups of predominantly parallel strokes within each color band. Allow gaps between bands and let some crossings interrupt the boundaries. |
| Wrack | Jumble, Cinder, Voxel | High | Evoke debris from old ruins: broken masonry, incomplete structures, angular fragments and collapse, rather than generic polygon clusters or clean blocks. |

## Acceptance checks

- Give every family at least one identifiable geometric characteristic independent of color.
- Bound variation so the defining characteristic does not disappear; do not unnecessarily constrain valid hand-drawn variants.
- First compare suffix-free specimens with identical prefix palettes, then repeat with suffixes and representative palettes.
- Render at least 20 deterministic seeds per family using the actual current renderer, at full specimen and lab thumbnail sizes; include relevant existing comparison families.
- Compare actual renders with original PNG sketches. Record ambiguous seeds and refine ranges before accepting the implementation.
- Prioritize Hollow, Murmur, Rhyme, Tizzy and Wrack.
- Check all remaining families, including any not covered in the preliminary table, for collisions against the complete current catalog.

## Renderer review

Reviewed the ten source drawings against 20 seeds per family (`final-01` through `final-20`) at 234 and 64 pixels. Isolated specimens used Lunar to make the silhouettes comparable. Composed plates used Lunar, Ochre, Velvet, Vivid and Pithy with Crackle, Nuzzle, Whisper, Tizzy and Vroom. A two-seed contact sheet covered all 58 families.

- Hollow, Murmur and Rhyme needed more contrast on Lunar. Hollow retains separate or offset tips, Murmur has a looped main stroke, and Rhyme has two related ends.
- Tizzy `final-02` and `final-04` initially looked like evenly spaced hatching. The finished stroke varies its angles, reach and spacing and doubles back to form a loop.
- Wrack `final-03` initially read as a generic fragment cluster. The rubble variant now includes a surviving arch segment. Broken walls and toppled columns give the other variants recognizable architectural details.
- Velour was sampled over 160 seeds to check that bristles intersected or stayed inside the body. Wider specimens were also checked against the plate's 52-unit body radius.
