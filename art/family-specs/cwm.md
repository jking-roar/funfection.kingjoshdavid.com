# Cwm — parameterization proposal

![Original hand-drawn reference](../drawn/cwm.png)

Status: proposed; numerical ranges are initial tuning values.

Rounded irregular pebble containing nested open valley/crest contours. Three sketches show shallow nested U curves, a tall inverted crest, and a wide basin with interrupted shorter curves. Aspect 0.65–1.45; 2–5 correlated contours; amplitude 0.12–0.45 of body height; vary valley offset, asymmetry, slope and truncation. Generate a shared smooth warped profile and offset/scale its nested copies, clipping at silhouette where appropriate. Some ends meet rim; others end cleanly inside; no crossings. Main body filled with prefix palette, optional complementary broad bands, inner lines contrasting. Adornments on broad quiet regions or perimeter, avoiding contour congestion.

## Validation

Use deterministic seed, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements and no accidental clipping. Compare all reference variants and inspect 100 seeds at Lab scale before integration.
