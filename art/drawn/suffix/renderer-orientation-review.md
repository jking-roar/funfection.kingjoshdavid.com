# Suffix renderer orientation review

Reviewed the four sketch-driven suffix renderers on the art prototype's main branch. The source was art/art.js with blob SHA 152aae2d1ba1fab1e329b6fdf1bc6d7c9f0c9285. The sweep called the renderer for each suffix across 58 families and 12 seeds per family, for 2,784 SVGs. It measured the rotations in the generated SVG relative to each family attachment frame.

| Suffix | Match to the rotated references | Deviation from the proposed ±5° limit |
| --- | --- | --- |
| Sneezle | Motion strokes and the droplet cluster read outward. Some long strokes extend beyond the dots, as specified. | Placement reached 12°. 2,547 of 4,331 placements exceeded 5°. |
| Wiggle | The group’s long axis runs tangentially along the virus surface. | Placement reached 12°. 1,569 of 2,681 placements exceeded 5°. |
| Giggle | The eyes face outward and the mouths sit toward the virus. Each face has a separate seeded lean. | Placement reached 12°. The composed lean reached 27.7°, and 2,540 of 3,715 faces exceeded 5°. |
| Whisper | The breath dots extend from the outward tip, consistent with corrected Whisper 01. | Placement reached 12° when rounded. 1,647 of 2,891 placements exceeded 5°. |

The four renderers preserve the outward axis when mirrored. For fixed orientation, cap the placement deviation at 5° and keep Giggle’s combined face and attachment lean within that same limit. Keep the natural curves and slopes in the stroke geometry.

The five free-orientation suffixes still use profile-based attachment angles. In the same family and seed sample, their greatest absolute placement angles were 35.0° for Doodle, 26.6° for Jingle, 42.7° for Kabloo, 35.0° for Lobber, and 32.8° for Quibble. Their placement profiles therefore do not yet cover a full turn. Jingle’s vertical ribbon is a reference-sheet convention.
