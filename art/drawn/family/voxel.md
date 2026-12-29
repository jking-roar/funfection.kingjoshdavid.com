# Voxel — parameterization

![Original hand-drawn reference](../drawn/voxel.png)

## [Current renderer](../art.js#L1712)

Yaw ranges are 25–42°, 37–57°, 21–29° and 38–55° respectively. Each projection has a distinct face or edge treatment.

**Variant** `decorated oblique block`, `small rotated block`, `dashed wireframe`, `hatched block`

## Original design and review notes

Four layouts reproduce the decorated oblique block, smaller rotated block, dashed wireframe, and hatched block. All eight vertices share a seeded orthographic 3D projection. Solid specimens draw each visible edge once and project their surface marks from face-local coordinates. Wireframes retain the visible edges and break the three hidden edges into dashes. Suffix sites sit on a reserved face or on visible wireframe vertices.

### Validation

Compare the seeded variants at specimen and thumbnail sizes. Check repeatability, component counts, path intersections and clearance where relevant, suffix landmarks, and plate crop clearance.
