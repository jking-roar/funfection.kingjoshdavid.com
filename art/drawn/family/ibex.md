# Ibex — parameterization

![Original hand-drawn reference](../drawn/ibex.png)

## [Current renderer](../art.js#L935)

Integrate the heading over 120 steps along a spine of length 65–125. Sweep ranges from 12° to 295° in either direction. A 20% branch introduces a reversal term.

**Variant** `procedural horn`

## Original design and review notes

A single ragged-rooted horn is generated from a continuously integrated centerline, rather than a selection of three templates.

- Length: 65–125 units; sweep: 12–295 degrees; curvature bias: 0.65–2.
- Both handednesses and full rotation; optional curvature reversal (20%).
- Root half-width: 8–13 units; taper exponent: 0.75–1.5; rounded tip: 1.7–2.6 units.
- Four to eight root serrations; three to nine length-dependent ridges.
- Ridge spacing exponent: 0.8–1.8; 43% partial ridges, originating from either flank.
- Curvature-aware width limiting prevents local offset cusps. Geometry is centered and fitted within a 46-unit radius; three suffix landmarks follow the outer flank.

### Validation

Compare a broad range of seeded variants at specimen and thumbnail sizes. Validate repeatability, structural counts, path intersections and containment where relevant, suffix landmarks, and plate crop clearance.
