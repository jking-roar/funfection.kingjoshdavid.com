# Hyrax — parameterization

![Original hand-drawn reference](../drawn/hyrax.png)

Status: implemented on the family renderer branch.

One eye, one mouth stroke and one downward tooth define all three heads. The squat head usually has an interior mouth. The tall head has an irregular jaw, and the elongated profile tilts more steeply. The latter two mouths meet the snout outline. The tooth starts and ends at sampled positions on the mouth curve. Shared head landmarks link width, height, lean and snout projection. Horizontal mirroring and rotation move the whole head and all facial features together. Suffix sites sit at the crown, back and jaw, away from the facial details.

## Validation

Deterministic seed, existing prefix palette and suffix semantics, minimum visible stroke width, normalized bounds, distinct adornment placements, no accidental clipping. Compare all reference variants and 100 seeds at Lab scale.
