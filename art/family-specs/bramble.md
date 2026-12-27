# Bramble — hand-drawn family specification

![Original hand-drawn Bramble specimens](../drawn/bramble.png)

## Agreed design
- Russian thistle (tumbleweed)-inspired crown supported by a squat, mushroom-like stalk.
- All specimens have a stalk. The rounded central body in the axial-view sketch is the foreshortened stalk, not a separate central nucleus or different body plan.
- The crown consists predominantly of sparse, individually identifiable filaments. Some overlap and branching are allowed, but avoid dense tangles that obscure the anatomy.
- The stalk may be slightly lighter or darker than the brambly crown for visual differentiation; both use prefix-derived colors.
- Lateral, oblique and axial views are variations of the same underlying anatomy.

## Proposed parameterization
Numerical ranges are provisional, subject to visual tuning.

| Parameter | Proposed range or behavior |
| --- | --- |
| Stalk length | 25–65% of crown diameter before projection |
| Stalk thickness | 10–30% of crown diameter |
| Stalk curvature | Straight to moderately curved |
| Stalk taper | Uniform, narrowing or bulbous base |
| Primary filament count | 5–12, weighted toward the sparse end |
| Secondary branching | Sparse; occasional additional branching where clearly legible |
| Filament length | Independently variable |
| Filament curvature | Straight, bent, wavy or hooked |
| Crown spread | Compact to broadly spreading, retaining open gaps |
| Crown asymmetry | Balanced to lopsided |
| Viewing angle | Lateral through oblique to axial; project stalk and crown coherently |
| In-plane rotation | Unrestricted |
| Tonal contrast | Stalk slightly lighter or darker than crown |
| Color | Prefix-derived |

## Structural and rendering rules
- Generate a single connected stalk-and-crown anatomy, then apply orientation and projection. Do not substitute a separate nucleus for the stalk in axial views.
- Filaments originate from the shared crown attachment region, rather than being distributed uniformly down the stalk.
- Maintain mostly open negative space between filaments. Prefer individually traceable branches over densely tangled silhouettes, and constrain branch count, overlap and stroke width to preserve readability at small sizes.
- The stalk remains identifiable through its enclosed silhouette and optional tonal contrast even when heavily foreshortened.
- Retain organic irregularity and seed morphological choices deterministically.

## Acceptance criteria
Specimens read as sparse tumbleweed-like growth on a squat stalk, with recognizable individual filaments. The stalk remains present in every orientation. Crown density varies without obscuring the underlying structure. Numerical ranges, orientation weights and density distributions remain provisional.

Status: design specification only; renderer not yet changed.
