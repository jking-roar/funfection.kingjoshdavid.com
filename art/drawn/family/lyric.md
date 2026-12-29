# Lyric — hand-drawn family specification

![Original hand-drawn Lyric specimens](../drawn/lyric.png)

## [Current renderer](../art.js#L2969)

Choose an arch 46% of the time and a sweep otherwise. Arrange 3–4 elements with a radius parameter of 9–14.

**Variant** `arch-long`, `arch-round`, `sweep-long`, `sweep-round`

## Original design and review notes

### Agreed design

- Use a filled rounded body as the base of the swooping lines.
- Tip particles are predominantly small circles, with elongated particles also allowed.
- Particles at the ends of the lines may match the line color or use a different color from the prefix palette.

### Proposed parameterization

| Parameter | Behavior |
| --- | --- |
| Base | Rounded, gently irregular, and variable in size relative to the sweep |
| Stroke curvature | Vary from a long, loose S-shaped sweep to a tighter arch |
| Stroke length and spread | Vary length and spacing within a bundle that converges at the base and opens outward |
| Short detached stroke | Optional along the side of the bundle, as in the upper drawing |
| Particle shape | Mostly small circles, with elongated marks occurring less often |
| Particle placement | Place at selected stroke tips; small nearby marks may follow the direction of the sweep |
| Palette | Derive the base, strokes, and particles from the prefix; particles can match the strokes or use a different palette color |

### Rendering rules

Draw the filled base and join the main swooping lines to a small region of it so the bundle reads as emerging from the body. Shape the lines along a shared sweep, varying their length and offsets so their tips end at different points. Leave readable gaps between the strokes as they fan out. Keep particles small and visually associated with the stroke tips. Keep suffix adornments separate from the family particles. Seed all procedural choices deterministically.

### Acceptance criteria

The specimen reads as a filled rounded body with a bundle of swooping lines and small particles at the tips. Round particles predominate, and elongated particles may also appear. The open space between the lines remains readable at small sizes, and the particles can share the line color or use a distinct prefix color.

### Open implementation details

Stroke and particle counts, the frequency of elongated particles, the exact tip connection or gap, and palette selection frequencies are provisional.
