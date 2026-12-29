# Axon — hand-drawn family specification

![Original hand-drawn Axon specimens](../drawn/axon.png)

## [Current renderer](../art.js#L2493)

Select directional (31%), paired (25%) or radial (44%) anatomy. The pair has two one-armed bulbs with a single spark across a 5.4–7.4 gap.

**Variant** `directional`, `synaptic pair`, `radial`

## Original design and review notes

### Agreed design
- Neuron-inspired organic bodies with smooth, enclosed protruding arms.
- Directional and radial configurations are valid.
- A single rendered specimen may contain two separate neuron-like bodies communicating across a gap. This does not require interaction between independently placed specimens.
- Each depicted spark connects exactly one protruding arm to one opposing protruding arm. Other arms may exist on either body without participating in the spark.
- Keep the sparking arm tips separated by a visible gap.

### Proposed parameterization
| Parameter | Behavior |
| --- | --- |
| Configuration | Directional, radial, or paired synaptic |
| Body count | One normally; two in the paired synaptic configuration |
| Arms per body | 1–6 initially, including the participating arm in paired forms |
| Arm distribution | Directional, asymmetric or radial |
| Arm length and thickness | Independently variable |
| Arm curvature | Straight, smoothly curved or hooked |
| Arm tips | Predominantly pointed, smoothly tapered; avoid blunt or bulbous ends |
| Interior contours | Sparse, curved central-body markings |
| Synaptic gap | Short, visible separation between selected arm tips |
| Spark | Small localized discharge between exactly two participating tips |
| Orientation | Seeded rotation |
| Color | Prefix-derived |

### Generation and rendering
- Choose a configuration deterministically from the seed. Configuration probabilities remain unspecified.
- Construct smooth body-and-arm outlines with open negative space between arms. Arms should converge toward pointed tips while retaining organic curvature. Prefer simple unbranched extensions, consistent with the sketches.
- For a paired configuration, generate both bodies within one specimen's local coordinate space. Reserve one arm on each body for the connection, taper both arms to pointed tips and orient their tips toward one another, and keep the gap clear of unrelated anatomy.
- Draw one localized spark between the selected tips; never connect one arm to multiple arms with the same spark. Additional arms are permitted and should not appear to participate.
- Preserve readability and hand-drawn irregularity. No requirement for composition-level interaction.

### Acceptance criteria
Axon reads as neuron-inspired anatomy, distinct from Bramble's wiry filaments and Nexus's node-link structure. Paired synaptic specimens are self-contained and clearly depict one-to-one arm communication, with optional nonparticipating arms.

The web prototype uses seeded directional, radial and synaptic variants. Directional specimens have an upper tuft and a long tail. Paired specimens have two separate one-armed bulbs and one localized spark across their gap.
