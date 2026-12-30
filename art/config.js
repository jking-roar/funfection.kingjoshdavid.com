/* Scale values are relative to the original artwork: 1 = original, 2 = double.
 * Each named category override replaces the shared default, rather than multiplying it.
 * Example: categories.family.Lattice = 1.5;
 * Example: categories.prefix.Frosty = 3;
 * Example: categories.suffix.Crackle = 1;
 */
(function (root) {
  'use strict';
  const config = {
    iconScale: 2,
    // Family-only uniform scales target a 280-unit median longest body extent.
    // Calibrated across 100 deterministic seeds per family; see review/family-scale-audit.js.
    categories: {
      prefix: {},
      family: {
        Aether: 1.634,
        Axon: 1.847,
        Bloom: 1.706,
        Bramble: 1.944,
        Byway: 1.676,
        Cinder: 1.76,
        Cwm: 1.792,
        Djin: 1.983,
        Drizzle: 2.07,
        Echo: 1.941,
        Eddy: 1.785,
        Ember: 2.14,
        Fable: 1.755,
        Fjord: 1.724,
        Glimmer: 2.356,
        Glitch: 1.967,
        Gyoza: 1.876,
        Hollow: 2.431,
        Hyrax: 2.426,
        Ibex: 2.416,
        Icicle: 1.922,
        Jowl: 2.356,
        Jumble: 2.44,
        Kindle: 2.286,
        Krait: 1.953,
        Lattice: 1.543,
        Lyric: 1.698,
        Mirth: 1.785,
        Murmur: 2.158,
        Myrrh: 2.564,
        Nexus: 1.892,
        Nimbus: 1.696,
        Oracle: 1.772,
        Oxbow: 2.172,
        Pollen: 2.327,
        Pulse: 2.086,
        Pylon: 2.338,
        Quark: 2.406,
        Quiver: 1.971,
        Rhyme: 2.253,
        Ripple: 2.097,
        Skald: 2.319,
        Spark: 1.777,
        Sprocket: 1.674,
        Tangle: 2.287,
        Tizzy: 2.213,
        Umber: 2.401,
        Uvula: 1.749,
        Velour: 2.163,
        Voxel: 2.867,
        Wobble: 2.398,
        Wrack: 2.15,
        Xebec: 1.992,
        Xyloid: 1.602,
        Yolk: 1.928,
        Yonder: 1.682,
        Zephyr: 2.828,
        Zymic: 2.007,
      },
      suffix: {},
    },
  };
  root.FunfectionArtConfig = config;
  if (typeof module !== 'undefined') module.exports = config;
})(globalThis);
