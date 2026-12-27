# Single-specimen family exemplars

For the Xyloid neighborhood comparison, the small circular graph-node illustrations were rendered as isolated examples of a family motif, rather than as complete virus artwork. This makes the geometry of neighboring families directly comparable without prefix textures, suffix adornments, or multiple organisms obscuring the shape.

## Presentation

- Use an SVG with a circular dark background (#18232d), radius 43 in the original comparison's coordinate system.
- Center one representative family motif in the circle. Use a common foreground color (#c6b79a) across families to avoid implying a family-specific palette.
- Scale the motif uniformly to fit within the circle with comfortable padding. Preserve its aspect ratio.
- Put the family name outside and below the circle. Graph edges belong behind the circles, not inside the motifs.
- Highlight the selected family with a stronger contrasting outline (Xyloid used #a8c9bf).

## Motifs used in the comparison

The examples were manually reconstructed from the family geometry in [art.js](art.js) and the descriptions in [traits.js](traits.js).

- **Umber:** six parallel paths, starting at x = -55 and y = 13k - 35 for k = 0 through 5. Each path uses relative quadratic curves `q25 h 55 0t55 0`, with h = 18 sin(4k). Alternate stroke widths 3 and 4; use no fill. Scale the centered group by 0.62.
- **Xyloid:** eight concentric, organically warped rings with nominal radii 6.6, 13.2, …, 52.8. For each ring, sample 96 evenly spaced angles a over one revolution. Set R = r × (1 + 0.12 sin(3a + 1) + 0.045 cos(5a)). Use x = 5(1 - r/53) + R cos(a), y = 0.87 R sin(a). Connect samples and close the path; use stroke width 2 and no fill. Scale the group by 0.63.
- **Myrrh:** draw the polygon `M0 -50L-33 -8 -25 30 2 45 35 15 25 -19Z` with foreground fill at 45% opacity and no outline. Overlay internal facet lines `M0 -50L5 2 -25 30M5 2L35 15M5 2L25 -19` with stroke width 2 and no fill. Scale the group by 0.7.

## Relationship to the production renderer

These are illustrative, fixed-parameter SVG reconstructions, not exact seeded outputs. The production renderer varies motif geometry, orientation, palette, and placement. Its public `FunfectionArt.familyApplication(family, seed, palette)` entry point produces the family layer, which may contain multiple motifs; the full `render(recipe, catalog, options)` additionally composes prefix textures, suffix adornments, specimen instances, and the crop.

For a future exact, reusable single-motif renderer, extract or expose the family motif drawing logic with a deterministic seed and a supplied palette, then fit its bounds to a standardized viewport. Do not change production generation or graph connections merely to produce exemplars.

The original comparison used the Umber–Xyloid–Myrrh neighborhood from the app main branch at the time of inspection. Determine neighbors from the current graph rather than treating this example as a permanent adjacency definition.
