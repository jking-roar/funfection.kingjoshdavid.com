# Lattice — hand-drawn family specification

![Original hand-drawn Lattice specimens](../drawn/lattice.png)

## Agreed design
- Lattice comprises intersecting or interlocking structural elements with visible negative space.
- Inspirations include woven pie-crust lattice covers, interlocking woodworking joints, and parallel lines crossed by oblique-running lines.
- Vary crossing angles without excessive steepness or distracting moiré effects.
- Preserve the hand-drawn character and prefix-derived coloration.

## Proposed archetypes
1. Woven strips: two sets of broad strips with alternating over-under intersections, evocative of pie-crust lattice.
2. Interlocking joints: broader elements fitted together with complementary notches or joint-like geometry.
3. Intersecting line fields: one approximately parallel set crossed by another oblique set, with variable angle and spacing.

The first two may share a common strip-based generator. Archetype probabilities are unspecified.

## Proposed parameterization
| Parameter | Behavior |
| --- | --- |
| Element count | Initially 3–7 per directional set |
| Element width | Thin lines to broad strips, archetype-dependent |
| Spacing | Regular to modestly irregular |
| Crossing angle | Moderate oblique angles; initial line-field range 25–65 degrees, subject to visual review |
| Weave phase | Alternating over-under order |
| Joint geometry | Complementary rectangular or irregular notches |
| Curvature | Straight to subtly irregular |
| Footprint | Rounded, polygonal or irregular open framework |
| Palette | Prefix-derived, allowing tonal or multicolor differentiation |
| Rotation | Seeded, unrestricted |

## Rendering rules
- Generate directional element sets, then resolve intersections according to the archetype.
- Woven strips alternate which strip passes over the other; jointed elements should visibly fit together rather than simply overlap.
- Maintain open gaps and readable individual elements.
- For line fields, avoid nearly coincident directions and excessive density as well as undesirably steep crossing angles. Test spacing and stroke widths at actual display size, including downsampling, to minimize aliasing and moiré.
- Preserve intentional irregularity without introducing excessive visual noise. Seed all choices deterministically.
- Do not require a filled backing or enclosing membrane.

## Acceptance criteria
Lattice reads as an open intersecting or interlocking structure. Woven, jointed and oblique-line treatments are valid. Intersections and gaps remain distinguishable at small sizes without distracting moiré patterns.

The three-way archetype split, numerical ranges, footprint treatment and palette assignments are proposed implementation choices, not artist-confirmed numerical requirements. Status: specification only; renderer unchanged.
