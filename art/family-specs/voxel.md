# Voxel — parameterization proposal

![Original hand-drawn reference](../drawn/voxel.png)

Status: proposed; ranges subject to visual tuning.

A single projected cube/cuboid with visible planar faces and optional interior edge or face markings. Four sketches show decorated oblique block, smaller rotated block, large transparent wireframe with dashed hidden edges, and angled block with hatched side. Generate eight 3D vertices from axis lengths 0.75–1.3 relative to unit cube and seeded yaw/pitch/roll; project consistently, reject degenerate face angles. Solid mode draw 2–3 visible faces with depth ordering and unique shared edges; wireframe mode show hidden edges dashed, not solid. Optional face-local dots, irregular glyph-like marks or parallel hatch lines, projected from face coordinates and clipped. Prefix palette shades faces consistently; suffix sites on visible face interiors or exposed edges, transform with face projection; avoid hidden edges and mark overlap. No independent random vertex displacement breaking cube topology.

## Validation

Deterministic seed, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements, no accidental clipping. Compare all reference variants and 100 seeds at Lab scale.
