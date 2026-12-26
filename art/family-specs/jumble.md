# Jumble — parameterization

![Original hand-drawn reference](../drawn/jumble.png)

Status: implemented on the family renderer branch.

The drawings supply a reusable pool of shapes. A specimen chooses an overlapping cluster, a loose row of small pieces beside a larger focal shape, or a mixed layout with an overlapping pair and detached companions. The focal shape sits on one side of the row, outside its axis. Disks, triangles, quadrilaterals, and rounded polygons are sampled independently of the layout. A detached rod can replace a companion in either open layout and has a node at each end. Scale, spacing, rotation, and painter order keep the pieces readable. Suffix sites sit on exposed edges.

## Validation

Compare the three seeded variants at specimen and thumbnail sizes. Validate repeatability, structural counts, path intersections and containment where relevant, suffix landmarks, and plate crop clearance.
