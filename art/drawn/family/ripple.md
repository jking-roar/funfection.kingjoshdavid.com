# Ripple — parameterization

![Original hand-drawn reference](../drawn/ripple.png)

## [Current renderer](../art.js#L1586)

Open water uses 2–4 waves with equally likely single or paired sources. A separate 10% draw enables reflection. Specimens less than 48 local units from the surface use the reflection routine. A composition shares one boundary.

**Variant** `closed rings`, `paired sources`, `one-sided waves`

## Original design and review notes

Most strains have closed nested rings around one source or fused wavefronts around two sources. About one in ten strains has one shared reflecting surface across the plate. Specimens close enough for their waves to reach that surface reflect from it. Distant specimens keep their closed wavefronts. At the boundary, faint reflected arcs turn back onto the source side. Each arc starts where its primary wavefront meets the slanted line, with its direction mirrored across that line. The return strokes then sweep along the edge, with longer, darker strokes above the source and shorter, fainter strokes below. The paired wavefronts trace the exposed parts of equal-radius lobes and join into a single scalloped outline at each radius. The waves share a seeded distortion and spacing. Suffix sites follow the outermost wavefront, away from the source marks.

### Validation

Compare the seeded variants at specimen and thumbnail sizes. Check repeatability, component counts, path intersections and clearance where relevant, suffix landmarks, and plate crop clearance.
