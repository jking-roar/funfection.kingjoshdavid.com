# Drizzle — parameterization

![Original hand-drawn reference](../drawn/drizzle.png)

Status: implemented on the family renderer branch.

An open, directional field of disconnected marks. The seed chooses scattered short and long strokes, a field weighted toward longer and straighter streaks, or tapered outlined droplets with asymmetric widths. Bounded Poisson counts target 8–22 strokes or 7–15 droplets. The longest marks are placed first. Random placement rejects overlapping control hulls and shortens stubborn candidates to fit, leaving each mark distinct. All marks share a heading with local drift. Suffix sites come from outward-facing tips spread around the field.

## Validation

Use deterministic seed, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements and no accidental clipping. Compare all reference variants and inspect 100 seeds at Lab scale before integration.
