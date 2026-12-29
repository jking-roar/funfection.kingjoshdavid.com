# Spark — hand-drawn family specification

![Original hand-drawn Spark specimens](../drawn/spark.png)

## [Current renderer](../art.js#L2309)

The two-arm form uses opposing waves with staggered crests and flared tails. Higher counts divide a full turn into equal sectors around the central hatching.

**Variant** `2–7`

## Original design and review notes

### Agreed design
- A compact form based on 2–7 concave U-shaped perimeter segments, with shading at the center.
- For 3–7 segments, distribute the U-shaped inward scoops uniformly around a shared center. Their open sides face outward and their deepest points approach the center; the intervening junctions form outward tips.
- Two segments are a special case: use a soft wobble-like silhouette rather than forcing two dominant U-shapes.
- Preserve hand-drawn irregularity and prefix-dependent coloration.

### Parameterization
| Parameter | Behavior |
| --- | --- |
| Segment count | 2–7 inclusive |
| Count 2 | Special wobble morphology |
| Counts 3–7 | Uniform angular spacing, 360 degrees / count |
| Concavity depth | Variable; preserve identifiable inward scoops |
| Segment width and curvature | Modest independent variation without disturbing uniform angular distribution |
| Junction shape | Rounded to pointed |
| Overall proportions | Compact, near circular for 3–7; more flexible for 2 |
| Central shading | Present; variable extent, density and texture |
| Orientation | Seeded rotation |
| Color | Prefix-derived |

### Rendering rules
Generate the perimeter from evenly spaced outer junctions connected by inward-curving U-shaped arcs for counts 3–7. Avoid convex petals or separate U glyphs. Use a dedicated smooth wobble contour for count 2. Shade the central region, optionally with sparse hatching as suggested by the sketches. Seed all choices deterministically. Maintain a readable compact silhouette.

### Acceptance criteria
Counts 3–7 show the specified number of uniformly distributed concave perimeter segments; count 2 reads as a wobble. Central shading remains visible. Do not substitute convex flowers, cog teeth or straight-sided generic stars.

### Tuning
Count probabilities, concavity bounds and shading treatment remain unspecified. Always-present central shading is the working interpretation of the artist's direction.
