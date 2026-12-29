# Krait — hand-drawn family specification

![Original hand-drawn Krait specimens](../drawn/krait.png)

## [Current renderer](../art.js#L2380)

An independent 25% draw selects tight-coil. Otherwise choose extended, wave or coil equally. Each posture supports marking patterns 0–2.

**Variant** `posture-pattern`

## Original design and review notes

### Agreed design
- Serpentine body with variable posture, from extended curves to coils.
- Surface pattern may be striped, spotted or plain; banding is not mandatory.

### Proposed parameterization
| Parameter | Behavior |
| --- | --- |
| Body spine | Smooth continuous curve; extended, S-curved, loose coil or tight inward curl |
| Length and girth | Variable, retaining elongated snake-like proportions |
| Taper | Gradual toward tail; head may be subtly broader |
| Pattern | Striped, spotted or plain; probabilities unspecified |
| Stripes | Variable count, width and spacing; follow local body cross-section |
| Spots | Variable count, size and spacing; remain within body silhouette |
| Color | Prefix-derived; pattern contrast sufficient for legibility |
| Rotation | Seeded, unrestricted |

### Rendering rules
Build a smooth spine and derive a continuous tapered body outline from it. Apply markings in body-local coordinates so they follow curvature. Plain specimens must remain recognizable through posture and silhouette alone. For coils, maintain legible overlaps and avoid unintended self-intersections. Preserve hand-drawn irregularity. Seed all choices deterministically.

### Tight inward curl
The second drawing is represented by an additional compact, oval posture, with the tapered tail close to the outside and the rounded head tucked toward the center. This posture uses a smoothly contracting elliptical spine with a thicker, tapered body and a rounded head filling most of the interior. Both head outline endpoints meet their respective neck edges with matching tangents; no transverse stroke separates the head from the neck. The head may obscure adjacent coils, but the neck transition must not kink or wobble. The terminal neck retains 85% of the nominal body half-width, and its width is at least 44% of the widest head section to avoid a pinched, hammerhead-like appearance. Only narrow gaps should remain; the sampled silhouette should occupy at least 85% of its convex hull. Suffix attachment points remain on the outside of the coil. It is selected independently for approximately one quarter of seeds, leaving the existing artwork unchanged for all other seeds. All three original postures and marking treatments remain available.
