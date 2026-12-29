# Final family parameterization — visual differentiation

Each family page starts with the implemented behavior and links to its function in [art.js](../art.js). The original notes preserve artist guidance, proposed ranges and review history. Where they differ, use the current renderer section to reproduce existing specimens.

## Reading the renderer

- Dimensions use local SVG units before scaling. Integer ranges include both endpoints. Percentages describe seeded choices within a family and have no effect on gameplay rarity.
- [familyLayer](../art.js#L4426) seeds geometry and pose separately. The prefix supplies the palette. The renderer records attachment points for suffixes as it draws the body.
- **Variant** identifies the value returned by `familyApplication`. Hyphenated field names describe composite values. For example, Bloom’s `4-true-2` means four petals per layer, pointed rear tips and two centers. The seed also controls details outside the variant.

## Visual differentiation review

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

- Hollow uses smoothly curved gap tips. Murmur uses tangent lip openings, short outer contours and an optional cheek dimple. Rhyme reflects the same arc or loop across a solid, dashed or wavy connector.
- Tizzy uses a single non-crossing scribble over a rounded wash. The ink may extend beyond the wash.
- Myrrh uses three vessel profiles with dotted plumes. Quark uses slightly uneven ellipses with a shared, unmarked center.
- Velour bristles start on the body outline. Skald mixes four cap tops and three bottoms. The open hood has a shallow cap seam and the horns have visible interior shading.
- Umber blends neighboring layers with dithered strokes and keeps the two darkest bands at the bottom. Wrack uses chipped wall remnants, fallen columns and broken masonry heaps.
- The sketch tool influenced the thickness of the drawn lines. The ten revised renderers use lighter outlines, checked at specimen size and 64 pixels.
