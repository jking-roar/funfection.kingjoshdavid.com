# Nexus — hand-drawn family specification

![Original hand-drawn Nexus specimens](../drawn/nexus.png)

## [Current renderer](../art.js#L2995)

Link 2–4 outer nodes of radius 5–10 to a double-layered hub of radius 15–21. Sample nine vertices per contour.

**Variant** `2`, `3`, `4`

## Original design and review notes

### Agreed design

- The inner hub and the terminal nodes are filled.

### Proposed parameterization

| Parameter | Behavior |
| --- | --- |
| Hub | Rounded and gently irregular, with a distinct inset contour |
| Inner hub | Vary its proportions and offset while keeping it inside the outer contour |
| Spoke count | Start with two to four, matching the three drawings |
| Spoke geometry | Vary angle, spacing, length, and slight curvature |
| Terminal nodes | One per spoke, with independently variable sizes and irregular rounded silhouettes |
| Palette | Use prefix-derived fills and outlines, keeping the inner hub distinct from the surrounding band |

### Rendering rules

Construct one outer hub contour with a filled inner region clearly delineated by its own irregular outline. Leave a readable band between the contours. Extend thin spokes outward from the outer hub edge, visually joining each spoke to its filled terminal node. Keep the spokes separate and preserve open space between the nodes. Vary the proportions without losing the central hub as the largest element. Seed all procedural choices deterministically. Treat suffix adornments separately from the terminal nodes.

### Acceptance criteria

Each specimen reads as a single double-contoured hub with thin spokes leading to smaller filled nodes. The inner hub is visibly filled, the surrounding band remains readable, and spoke lengths and spacing can vary without crowding the nodes.

### Open implementation details

Spoke frequencies, exact proportions, and palette assignment are provisional. Spoke count does not affect gameplay rarity.
