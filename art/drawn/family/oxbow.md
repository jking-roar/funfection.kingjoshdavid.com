# Oxbow — parameterization

![Original hand-drawn reference](../drawn/oxbow.png)

## [Current renderer](../art.js#L1221)

Trace one continuous spline with two reversals and curved arms. Sample stroke width from 3.6–4.8 and each return gap from 20–85% of its bend width.

**Variant** `two opposing bends`

## Original design and review notes

Four open meanders reproduce the deep bend, low double bend, rounded oxbow and slender reverse from the sketches. Seeded scale, shear and rotation keep the bend relationships intact. Neighboring cubic segments share tangent directions. Two or three detached dashes at each end are sampled from the same curve that provides the main stroke’s terminal tangent. Suffix sites sit on the continuous stroke away from the ends.

### Validation

Compare the seeded variants at specimen and thumbnail sizes. Check repeatability, component counts, path intersections and clearance where relevant, suffix landmarks, and plate crop clearance.
