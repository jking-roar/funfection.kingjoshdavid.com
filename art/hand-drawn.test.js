// Run with node --test art/hand-drawn.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const art = require('./art.js');
require('./catalog.js');
const catalog = globalThis.FunfectionCatalog;
const families = [
  'Bloom', 'Sprocket', 'Icicle', 'Bramble', 'Spark', 'Yolk',
  'Krait', 'Axon', 'Nimbus', 'Lattice', 'Glitch', 'Eddy',
  'Gyoza', 'Xyloid', 'Uvula', 'Fjord', 'Echo', 'Mirth',
  'Lyric', 'Nexus', 'Fable', 'Oracle', 'Yonder', 'Aether',
];

function specimen(name, seed) {
  return art.familyApplication(name, String(seed), art.paletteFor('Whimsy', String(seed)).colors);
}

for (const family of families) {
  test(family + ' reproduces its body and suffix landmarks', () => {
    const variants = new Set();
    for (let i = 0; i < 100; i++) {
      const result = specimen(family, i);
      assert.deepEqual(result, specimen(family, i));
      assert.ok(result.attachments.length);
      for (const slot of result.attachments) {
        assert.ok(slot.point.every(Number.isFinite));
        assert.ok(slot.frameScale > 0);
      }
      variants.add(result.variant);
    }
    if (family !== 'Yolk') assert.ok(variants.size > 1);
    for (const thumbnail of [false, true]) {
      for (const seed of ['11', '58', '190', '632', 'crowded']) {
        const recipe = { family, prefix: 'Brisk', suffix: 'Crackle', seed };
        const svg = art.render(recipe, catalog, { thumbnail });
        assert.equal(svg, art.render(recipe, catalog, { thumbnail }));
        assert.doesNotMatch(svg, /undefined|NaN|Infinity/);
        assert.match(svg, /data-family-part=/);
      }
    }
  });
}

test('Echo reuses one contour and Yolk includes both outcomes', () => {
  for (let i = 0; i < 100; i++) {
    const stamps = [...specimen('Echo', i).svg.matchAll(/<path d="([^"]+)"/g)];
    assert.ok(stamps.length >= 2);
    assert.equal(new Set(stamps.map(m => m[1])).size, 1);
  }
  assert.equal(specimen('Yolk', 11).variant, 'single');
  assert.equal(specimen('Yolk', 632).variant, 'double');
});

test('Aether keeps its fine strokes and Uvula uses a real cutout', () => {
  const hatch = specimen('Aether', 11).svg;
  assert.match(art.readableStrokes(hatch, 'family', true), /stroke-width="0.55"/);
  assert.match(specimen('Uvula', 11).svg, /ZM[^"]+Z/);
});
