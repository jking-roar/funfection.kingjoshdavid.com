# Cwm — parameterization

![Original hand-drawn reference](../drawn/cwm.png)

## [Current renderer](../art.js#L1815)

Choose a near-round (0.92–1.12), tall (0.72–0.92) or wide (1.18–1.42) outline. A three-cycle radial wave perturbs the contour by 2.5–5.5%. The final field is the rounded aspect percentage.

**Variant** `cwm-form-aspect`

## Original design and review notes

Rounded mountains or valleys inside a rounded irregular pebble. Every specimen has a continuous rounded W dividing the entire body from one perimeter edge to the other, meeting the actual warped perimeter tangentially at both ends. Vary the valley depths, crest height, lateral spacing, aspect and rotation without losing the W silhouette. Fill the two regions with distinct prefix palette colors. Choose exactly one of the two colored regions per specimen; leave the other region entirely free of interior contour lines. Generate two or three intermediate contours on the chosen side by progressively interpolating the central W toward the corresponding outer perimeter. Lines nearest the W retain its mountain and valley profile; lines nearer the rim progressively flatten or round into the perimeter's local curvature and tangent direction. Vary the lengths, generally shortening toward the rim as in the original sketches. Keep contours ordered inside their respective regions, without intersections.

Use deterministic seeds, existing suffix anchors, and visible strokes at Lab scale. Visual validation against the original sketches remains necessary.

For plates with multiple Cwm specimens, preserve seeded positions and relative sizes while uniformly reducing individual body scales only as needed to maintain pairwise clearance. Single-specimen sizing is unchanged. Body bounds include the maximum radial distortion; reserve additional space for visible outline strokes.
