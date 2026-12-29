# Eddy — hand-drawn family specification

![Original hand-drawn Eddy specimens](../drawn/eddy.png)

## [Current renderer](../art.js#L2690)

Use 1.16–2.45 turns in modes 0 and 1 and 1.02–1.65 in mode 2. Ease radial growth to zero where the spiral meets its tail.

**Variant** `0`, `1`, `2`

## Original design and review notes

### Agreed design
- Flowing vortex-like anatomy primarily expressed through open, smoothly sweeping strokes.
- Three configurations: simple vortex with extended tail; surrounded vortex with supporting contours; layered flow with coordinated nested contours and a spiral extension.
- Shading is optional and limited to one or two bands. Keep the result predominantly outlined, with open negative space and minimal visual clutter.
- Prefix-derived coloration.

### Proposed parameterization
| Parameter | Behavior |
| --- | --- |
| Configuration | Simple vortex, surrounded vortex, layered flow |
| Winding direction | Clockwise or counterclockwise |
| Spiral revolutions | Initially 1–3 |
| Spiral tightness | Loose to compact |
| Eccentricity | Circular to elongated |
| Tail length and curvature | Short to long, straight to sweeping |
| Supporting contour count | 0–5, configuration-dependent |
| Contour spacing | Variable, maintaining legibility |
| Stroke width | Thin to moderately thick |
| Shaded band count | 0–2 |
| Shaded band placement | Between or along coordinated flow contours |
| Shading density | Sparse, light to moderate |
| Rotation | Seeded, unrestricted |

### Rendering rules
Generate smooth spiral and tail paths with continuous curvature. Additional contours should follow a coherent fluid movement, not form unrelated ornamentation. Preserve negative space and readable spiral spacing at small display sizes. If shading is present, limit it to one or two bands; avoid dense hatching, full-body fill and busy details. No mandatory enclosing membrane or nucleus. Seed all choices deterministically.

### Acceptance criteria
Eddy reads as circulating flow through primarily outlined vortex strokes. Shading, if present, is restricted to at most two bands and does not overwhelm the line structure. Preserve the simple single-stroke variant without unnecessary embellishment.

Configuration weights, numeric bounds and shading probabilities remain provisional.
