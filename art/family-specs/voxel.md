# Voxel — parameterization

![Original hand-drawn reference](../drawn/voxel.png)

Status: implemented on the family renderer branch.

Four layouts reproduce the decorated oblique block, smaller rotated block, dashed wireframe, and hatched block. All eight vertices share a seeded orthographic 3D projection. Solid specimens draw each visible edge once and project their surface marks from face-local coordinates. Wireframes retain the visible edges and break the three hidden edges into dashes. Suffix sites sit on a reserved face or on visible wireframe vertices.

## Validation

Compare the seeded variants at specimen and thumbnail sizes. Check repeatability, component counts, path intersections and clearance where relevant, suffix landmarks, and plate crop clearance.
