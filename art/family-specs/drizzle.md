# Drizzle — parameterization proposal

![Original hand-drawn reference](../drawn/drizzle.png)

Status: proposed; numerical ranges are initial tuning values.

A loose directional field of disconnected elongated marks, not an enclosing body. Reference variants include many thin short/long strokes, near-straight long rain streaks, and fewer outlined irregular droplets. Choose stroke or droplet morphology (roughly equal probability pending review); count bounded Poisson 8–22 for strokes, 7–15 for droplets; length 0.04–0.45 group height with right-skewed mix; shared heading with ±12° local drift, modest curvature; droplets narrow, tapered and variably swollen. Use stratified jitter and collision rejection for spaced staggered distribution, no grid or crossings. Rotate as a group. Palette controls strokes and droplet fill; suffix candidates on larger marks or between marks only if attached visually to a mark; don't add enclosing silhouette.

## Validation

Use deterministic seed, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements and no accidental clipping. Compare all reference variants and inspect 100 seeds at Lab scale before integration.
