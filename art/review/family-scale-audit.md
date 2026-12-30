# Family scale normalization

Target: 280 SVG units for the median longest body dimension, at the renderer's base specimen scale (800-unit canvas). The body-only audit samples SVG curves and transformed geometry; strokes, prefixes, suffixes, plate clipping, and multi-specimen scene scaling are excluded. Uniform scaling preserves aspect ratio. This aligns geometric extent, not filled area or subjective optical mass. Existing intentional seed variation remains.

Training: 100 seeds per family (`scale-audit-0` through `scale-audit-99`). Holdout: 100 independent seeds per family (`scale-holdout-0` through `scale-holdout-99`).

| Family | Old median | New median | New holdout median | New holdout P10–P90 | Scale override | Invalid train/holdout |
|---|---:|---:|---:|---:|---:|---:|
| Spark | 315.1 | 280.0 | 277.3 | 245.0–297.1 | 1.777 | 0/0 |
| Echo | 288.4 | 279.9 | 274.9 | 240.7–306.8 | 1.941 | 0/0 |
| Mirth | 313.8 | 280.1 | 271.3 | 245.8–295.0 | 1.785 | 0/0 |
| Glitch | 284.7 | 280.0 | 281.1 | 223.1–344.4 | 1.967 | 0/0 |
| Bloom | 328.2 | 279.9 | 272.7 | 256.5–293.6 | 1.706 | 0/0 |
| Pulse | 268.5 | 280.0 | 279.8 | 233.3–308.4 | 2.086 | 0/0 |
| Aether | 342.7 | 280.0 | 279.8 | 260.2–298.0 | 1.634 | 0/0 |
| Bramble | 288.1 | 280.0 | 284.4 | 260.7–311.1 | 1.944 | 0/0 |
| Cinder | 318.2 | 280.0 | 277.3 | 260.8–294.3 | 1.760 | 0/0 |
| Drizzle | 270.5 | 280.0 | 280.4 | 249.5–301.4 | 2.070 | 0/0 |
| Ember | 261.6 | 279.9 | 285.1 | 262.2–310.6 | 2.140 | 0/0 |
| Fable | 319.0 | 279.9 | 284.0 | 237.8–326.2 | 1.755 | 0/0 |
| Glimmer | 237.7 | 280.0 | 285.6 | 248.2–341.1 | 2.356 | 0/0 |
| Hollow | 230.4 | 280.0 | 274.8 | 249.2–302.2 | 2.431 | 0/0 |
| Icicle | 291.4 | 280.0 | 280.0 | 258.1–309.8 | 1.922 | 0/0 |
| Jumble | 229.5 | 280.0 | 295.3 | 200.0–317.9 | 2.440 | 0/0 |
| Kindle | 245.0 | 280.0 | 283.2 | 257.2–305.9 | 2.286 | 0/0 |
| Lattice | 363.0 | 280.0 | 284.8 | 241.3–311.8 | 1.543 | 0/0 |
| Murmur | 259.5 | 280.0 | 279.0 | 266.8–292.9 | 2.158 | 0/0 |
| Nimbus | 330.2 | 280.0 | 281.1 | 253.9–303.4 | 1.696 | 0/0 |
| Oracle | 316.0 | 280.0 | 269.7 | 237.2–301.1 | 1.772 | 0/0 |
| Pollen | 240.6 | 280.0 | 285.0 | 247.5–323.8 | 2.327 | 0/0 |
| Quiver | 284.1 | 280.0 | 280.0 | 257.3–301.1 | 1.971 | 0/0 |
| Ripple | 267.1 | 280.1 | 281.2 | 263.8–311.9 | 2.097 | 0/0 |
| Sprocket | 334.6 | 280.0 | 281.0 | 260.6–291.8 | 1.674 | 0/0 |
| Tangle | 244.9 | 280.0 | 285.4 | 249.8–317.6 | 2.287 | 0/0 |
| Umber | 233.3 | 280.0 | 275.7 | 246.4–316.7 | 2.401 | 0/0 |
| Velour | 258.9 | 280.0 | 285.6 | 260.9–314.5 | 2.163 | 0/0 |
| Wobble | 233.5 | 279.9 | 287.1 | 261.0–341.3 | 2.398 | 0/0 |
| Xyloid | 349.5 | 279.9 | 278.0 | 261.8–298.4 | 1.602 | 0/0 |
| Yonder | 333.0 | 280.0 | 281.5 | 267.5–311.4 | 1.682 | 0/0 |
| Zephyr | 198.0 | 280.0 | 284.9 | 185.0–326.2 | 2.828 | 0/0 |
| Axon | 303.1 | 279.9 | 282.2 | 246.0–316.2 | 1.847 | 0/0 |
| Byway | 334.1 | 280.0 | 278.2 | 241.9–311.9 | 1.676 | 0/0 |
| Cwm | 312.5 | 280.0 | 285.3 | 270.0–294.0 | 1.792 | 0/0 |
| Djin | 282.4 | 280.0 | 268.3 | 235.4–304.7 | 1.983 | 0/0 |
| Eddy | 313.7 | 280.0 | 282.3 | 240.9–316.4 | 1.785 | 0/0 |
| Fjord | 324.8 | 280.0 | 281.7 | 266.5–309.2 | 1.724 | 0/0 |
| Gyoza | 298.4 | 279.9 | 282.0 | 253.9–328.1 | 1.876 | 0/0 |
| Hyrax | 230.8 | 280.0 | 279.6 | 251.6–310.5 | 2.426 | 0/0 |
| Ibex | 231.7 | 279.9 | 292.5 | 205.4–359.2 | 2.416 | 0/0 |
| Jowl | 237.7 | 280.0 | 278.5 | 256.8–301.6 | 2.356 | 0/0 |
| Krait | 286.8 | 280.1 | 271.4 | 235.7–324.9 | 1.953 | 0/0 |
| Lyric | 329.9 | 280.0 | 280.5 | 247.8–335.1 | 1.698 | 0/0 |
| Myrrh | 218.4 | 280.0 | 271.7 | 231.0–310.5 | 2.564 | 0/0 |
| Nexus | 296.0 | 280.0 | 270.9 | 232.6–304.7 | 1.892 | 0/0 |
| Oxbow | 257.8 | 280.0 | 278.6 | 248.0–308.6 | 2.172 | 0/0 |
| Pylon | 239.5 | 280.0 | 277.8 | 198.1–305.8 | 2.338 | 0/0 |
| Quark | 232.8 | 280.1 | 274.9 | 249.0–301.0 | 2.406 | 0/0 |
| Rhyme | 248.6 | 280.0 | 285.5 | 164.4–311.8 | 2.253 | 0/0 |
| Skald | 241.5 | 280.0 | 281.2 | 257.1–309.4 | 2.319 | 0/0 |
| Tizzy | 253.0 | 280.0 | 281.2 | 235.4–317.2 | 2.213 | 5/6 |
| Uvula | 320.2 | 280.0 | 281.8 | 262.0–303.7 | 1.749 | 0/0 |
| Voxel | 195.3 | 280.0 | 285.1 | 242.3–338.9 | 2.867 | 0/0 |
| Wrack | 260.4 | 279.9 | 280.5 | 210.7–332.9 | 2.150 | 0/0 |
| Xebec | 281.1 | 280.0 | 276.8 | 261.5–290.0 | 1.992 | 0/0 |
| Yolk | 290.4 | 280.0 | 280.2 | 246.2–308.8 | 1.928 | 0/0 |
| Zymic | 279.0 | 279.9 | 284.6 | 243.4–305.5 | 2.007 | 0/0 |

Malformed body samples are excluded rather than treated as zero-sized. Tizzy can emit NaN path coordinates; this pre-existing defect is not addressed by scaling. Full-scene smoke test: 696 renders, using the four reviewed suffixes and seeds 11, 4, 1. Nonfinite/exception cases: 0.

Run `node art/review/family-scale-audit.js` to repeat the training audit.
