# Byway — parameterization proposal

![Original hand-drawn reference](../drawn/byway.png)

Status: proposed; ranges subject to visual validation.

A continuous narrow body with exactly one bifurcation and three extremities. All three sketches are realizations of a single branching centerline: hooked side branch, shallow fork, and upright curved fork.

- Junction position: 30–70% of trunk length; branch angle 25–120 degrees.
- Branch length: 0.4–1.1 times trunk length; body width 5–14% of span.
- Independently vary signed trunk and branch curvature using correlated cubic Bézier controls; taper tips, optionally round the basal tip.
- Construct a smooth union of variable-width swept centerlines; no seam at junction, no self-intersection, no extra branches. Maintain visible separation of tips.
- Fill from prefix body palette; outline from prefix outline palette. Suffix sites on trunk and branches, tangent-aligned, excluding junction and thin tips.
- Test all three silhouettes and rotation; reject pinched or disconnected contours.

## Common requirements

Seeded deterministic sampling, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements, no accidental clipping. Review at least 100 seeds and compare all reference variants before app integration.
