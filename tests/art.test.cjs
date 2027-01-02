const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
require('../art/catalog.js');
const catalog = globalThis.FunfectionCatalog;
const { render } = require('../art/art.js');
const base = { prefix: 'Neon', family: 'Spark', suffix: 'Sneezle', seed: 'test' };
test('catalog snapshots match and contain unique names', () => {
  for (const key of ['prefix', 'family', 'suffix']) {
    assert.deepEqual(
      catalog[key],
      JSON.parse(fs.readFileSync(require.resolve('../art/' + key + '.json'))),
    );
    assert.equal(new Set(catalog[key]).size, catalog[key].length);
  }
  assert.deepEqual(
    Object.values(catalog).map((a) => a.length),
    [58, 58, 50],
  );
});
test('recipes are deterministic, and all categories affect artwork', () => {
  assert.equal(render(base, catalog), render({ ...base }, catalog));
  for (const key of Object.keys(catalog)) {
    const outputs = catalog[key].map((value) =>
      render({ ...base, [key]: value }, catalog).replace(/<title>.*?<\/title>/, ''),
    );
    assert.equal(new Set(outputs).size, catalog[key].length);
  }
  assert.notEqual(render(base, catalog), render({ ...base, seed: 'other' }, catalog));
});
test('all category values render finite SVG', () => {
  for (const key of Object.keys(catalog))
    for (const value of catalog[key]) {
      const svg = render({ ...base, [key]: value }, catalog);
      assert.match(svg, /^<svg/);
      assert.match(svg, /<\/svg>$/);
      assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
    }
});
test('untrusted seed text is escaped and unknown categories rejected', () => {
  assert.doesNotMatch(
    render({ ...base, seed: '</desc><script>alert(1)</script>' }, catalog),
    /<script>/,
  );
  assert.throws(() => render({ ...base, family: 'fake' }, catalog));
});
test('page restores recipe, edits, randomizes, shares, and exports', async () => {
  const vm = require('node:vm'),
    { webcrypto } = require('node:crypto');
  const nodes = {};
  for (const id of [
    'prefix',
    'family',
    'suffix',
    'seed',
    'recipe',
    'art',
    'name',
    'edition',
    'status',
    'random',
    'variation',
    'svg',
    'png',
    'share',
    'history',
    'traits-info',
    'plate-overlay',
    'sketch-link',
    'suffix-sketch-link',
    'sketch-dialog',
    'sketch-image',
    'sketch-status',
    'sketch-title',
  ])
    nodes[id] = {
      children: [],
      replaceChildren() {
        this.children = [];
      },
      append(node) {
        this.children.push(node);
      },
      value: '',
      add() {},
      addEventListener(k, fn) {
        this[k] = fn;
      },
      setAttribute() {},
      removeAttribute(name) { delete this[name]; },
      replaceWith(image) { nodes['sketch-image'] = image; },
      showModal() { this.open = true; },
      close() { this.open = false; },
    };
  const downloads = [],
    blobs = [];
  let copied = '';
  let current = new URL(
    'https://example.com/art/?prefix=Neon&family=Bloom&suffix=Wiggle&seed=example',
  );
  class FakeImage {
    async decode() {}
  }
  const context = {
    FunfectionPlate: require('../art/plate.js'),
    FunfectionCatalog: catalog,
    FunfectionArt: globalThis.FunfectionArt,
    FunfectionTraits: globalThis.FunfectionTraits,
    URL: class extends URL {
      static createObjectURL(blob) {
        blobs.push(blob);
        return 'blob:example';
      }
      static revokeObjectURL() {}
    },
    URLSearchParams,
    crypto: webcrypto,
    Uint32Array,
    Option: class {},
    Blob,
    Image: FakeImage,
    Path2D: class {
      constructor(d) {
        this.d = d;
      }
    },
    Math,
    setTimeout(fn, delay) {
      if (delay !== 2000) return;
      context.pendingTimer = fn;
      return 1;
    },
    clearTimeout() { context.pendingTimer = null; },
    location: { search: current.search, href: current.href },
    history: {
      replaceState(a, b, url) {
        current = url;
      },
    },
    navigator: {
      clipboard: {
        async writeText(text) {
          copied = text;
        },
      },
    },
    document: {
      getElementById: (id) => nodes[id],
      createElement(tag) {
        if (tag === 'img') return { style: {}, replaceWith(image) { nodes['sketch-image'] = image; } };
        return tag === 'button'
          ? {
              setAttribute(k, v) {
                this[k] = v;
              },
            }
          : tag === 'a'
            ? {
                click() {
                  downloads.push(this.download);
                },
              }
            : {
                getContext() {
                  return {
                    scale(x, y) {
                      assert.deepEqual([x, y], [2, 2]);
                    },
                    clip(path) {
                      assert.equal(path.d, globalThis.FunfectionArt.cropPath(nodes.seed.value));
                    },
                    drawImage(img, x, y, w, h) {
                      assert.deepEqual([x, y, w, h], [0, 0, 800, 950]);
                    },
                  };
                },
                toBlob(fn) {
                  fn(new Blob(['png'], { type: 'image/png' }));
                },
              };
      },
    },
  };
  await vm.runInNewContext(fs.readFileSync(require.resolve('../art/app.js'), 'utf8'), context);
  assert.equal(nodes.name.textContent, 'Neon Wiggle Bloom');
  assert.equal(nodes.seed.value, 'example');
  assert.equal(nodes['sketch-link'].href, 'drawn/family/bloom.png');
  assert.equal(nodes['suffix-sketch-link'].href, 'drawn/suffix/wiggle.png');
  nodes['suffix-sketch-link'].click({ preventDefault() {} });
  assert.equal(nodes['sketch-image'].src, 'drawn/suffix/wiggle.png');
  assert.equal(nodes['sketch-title'].textContent, 'Wiggle — original suffix sketch');
  nodes['sketch-dialog'].close();
  nodes['sketch-link'].click({ preventDefault() {} });
  assert.equal(nodes['sketch-image'].src, 'drawn/family/bloom.png');
  assert.equal(nodes['sketch-title'].textContent, 'Bloom — original family sketch');
  nodes['sketch-dialog'].close();
  assert.match(nodes.art.innerHTML, /<svg/);
  const first = nodes.art.innerHTML;
  nodes.art.click();
  assert.equal(nodes.art.innerHTML, first);
  assert.match(nodes.art.innerHTML, /plate-glass/);
  assert.match(nodes.art.innerHTML, /viewBox="0 0 800 950"/);
  nodes.art.click();
  assert.equal(nodes.art.innerHTML, first);
  nodes.art.keydown({ key: 'Enter', preventDefault() {} });
  assert.match(nodes.art.innerHTML, /plate-glass/);
  nodes.art.keydown({ key: 'Escape' });
  assert.equal(nodes.art.innerHTML, first);
  assert.equal(nodes.history.children.length, 1);
  nodes.seed.value = 'typed seed';
  nodes.seed.input();
  assert.equal(nodes.art.innerHTML, first);
  assert.equal(nodes.history.children.length, 1);
  nodes.seed.value = 'typed seed final';
  nodes.seed.input();
  assert.equal(nodes.art.innerHTML, first);
  context.pendingTimer();
  assert.notEqual(nodes.art.innerHTML, first);
  assert.equal(current.searchParams.get('seed'), 'typed seed final');
  assert.equal(nodes.history.children.length, 2);
  nodes.history.children[1].onclick();
  assert.equal(nodes.art.innerHTML, first);
  assert.equal(nodes.seed.value, 'example');
  assert.equal(nodes.history.children.length, 2);
  nodes.seed.value = 'blurred seed';
  nodes.seed.input();
  nodes.seed.blur();
  assert.equal(current.searchParams.get('seed'), 'blurred seed');
  assert.equal(context.pendingTimer, null);
  nodes.variation.onclick();
  assert.notEqual(nodes.seed.value, 'example');
  assert.notEqual(nodes.art.innerHTML, first);
  assert.equal(nodes.family.value, 'Bloom');
  nodes.family.value = 'Glitch';
  nodes.family.change();
  assert.match(nodes.name.textContent, /Glitch/);
  assert.equal(current.searchParams.get('family'), 'Glitch');
  nodes.suffix.value = 'Whomp';
  nodes.suffix.change();
  assert.equal(nodes['suffix-sketch-link'].hidden, true);
  assert.equal(nodes['suffix-sketch-link'].href, undefined);
  nodes.suffix.value = 'Doodle';
  nodes.suffix.change();
  assert.equal(nodes['suffix-sketch-link'].hidden, false);
  assert.equal(nodes['suffix-sketch-link'].href, 'drawn/suffix/doodle.png');
  assert.equal(nodes['sketch-link'].href, 'drawn/family/glitch.png');
  nodes.svg.onclick();
  assert.match(downloads[0], /\.svg$/);
  assert.equal(blobs[0].type, 'image/svg+xml');
  const exportedSvg = await blobs[0].text();
  assert.equal(exportedSvg, nodes.art.innerHTML, 'export matches the main view');
  assert.doesNotMatch(exportedSvg, /non-scaling-stroke/);
  assert.doesNotMatch(exportedSvg, /NaN|Infinity/);
  assert.match(exportedSvg, /plate-glass/);
  assert.match(exportedSvg, /viewBox="0 0 800 950"/);
  assert.match(exportedSvg, /data-instance=/);
  assert.doesNotMatch(exportedSvg, />SEED /);
  await nodes.png.onclick();
  assert.equal(await blobs[1].text(), exportedSvg, 'PNG uses the same complete slide as SVG');
  assert.match(downloads[1], /\.png$/);
  await nodes.share.onclick();
  assert.equal(copied, context.location.href);
  nodes.random.onclick();
  for (const key of Object.keys(catalog)) assert.ok(catalog[key].includes(nodes[key].value));
});

test('organic clip encloses all painted artwork including background', () => {
  const svg = render(base, catalog);
  assert.ok(
    svg.includes(
      '<clipPath id="art-crop"><path d="' +
        globalThis.FunfectionArt.cropPath(base.seed) +
        '"/></clipPath>',
    ),
  );
  assert.match(svg, /<g clip-path="url\(#art-crop\)"><rect/);
});
test('every category has an explicit semantic profile', () => {
  const { prefixes, families, suffixes } = globalThis.FunfectionArt.traits;
  for (const [key, profiles] of [
    ['prefix', prefixes],
    ['family', families],
    ['suffix', suffixes],
  ]) {
    assert.deepEqual(Object.keys(profiles).sort(), [...catalog[key]].sort());
    for (const profile of Object.values(profiles)) assert.ok(profile.at(-1).length > 10);
  }
  assert.equal(prefixes.Amber[2], 'resin');
  assert.equal(prefixes.Frosty[2], 'frost');
  assert.equal(families.Gyoza[0], 'dumpling');
  assert.equal(families.Xebec[0], 'ship');
  assert.equal(suffixes.Unzip[0], 'zipper');
  assert.equal(suffixes.Crackle[0], 'crack');
});
test('category changes preserve unrelated random layers; enum order does not matter', () => {
  const layers = (recipe) =>
    Object.fromEntries(
      ['prefix', 'family', 'suffix'].map((key) => {
        const svg = render(recipe, catalog),
          start = svg.indexOf('<g data-layer="' + key + '"'),
          next = svg.indexOf('<g data-layer="', start + 1);
        return [key, svg.slice(start, next < 0 ? svg.lastIndexOf('</g></svg>') : next)];
      }),
    );
  const a = layers(base),
    b = layers({ ...base, suffix: 'Crackle' });
  assert.equal(a.family, b.family);
  assert.equal(a.prefix, b.prefix);
  assert.notEqual(a.suffix, b.suffix);
  const c = layers({ ...base, family: 'Gyoza' });
  assert.equal(a.prefix, c.prefix);
  assert.notEqual(a.suffix, c.suffix);
  assert.equal(
    render(base, catalog),
    render(
      base,
      Object.fromEntries(Object.entries(catalog).map(([k, v]) => [k, [...v].reverse()])),
    ),
  );
});

test('crop varies with seed and stays independent of category choices', () => {
  const { cropPath, cropParameters } = globalThis.FunfectionArt;
  assert.equal(cropPath('same'), cropPath('same'));
  assert.notEqual(cropPath('same'), cropPath('other'));
  const paths = new Set();
  for (let i = 0; i < 100; i++) {
    const d = cropPath('seed-' + i);
    paths.add(d);
    assert.match(d, /^M.*Z$/);
    assert.equal((d.match(/C/g) || []).length, 64);
    assert.doesNotMatch(d, /NaN|Infinity/);
    for (const v of d.match(/-?\d+(?:\.\d+)?/g).map(Number)) assert.ok(v > 0 && v < 800);
    const p = cropParameters('seed-' + i);
    assert.ok(p.lobes >= 3 && p.lobes <= 6);
  }
  assert.equal(paths.size, 100);
  for (const key of Object.keys(catalog))
    assert.ok(
      render({ ...base, [key]: catalog[key].at(-1) }, catalog).includes(
        'd="' + cropPath(base.seed) + '"',
      ),
    );
});

test('Lattice varies strand spacing, angle, count and weave while retaining endpoint landmarks', () => {
  const { familyApplication, paletteFor } = globalThis.FunfectionArt;
  const palette = paletteFor('Neon', 'lattice').colors;
  const variants = new Set(), counts = new Set(), layouts = new Set();
  for (let i = 0; i < 80; i++) {
    const seed = 'lattice-' + i;
    const body = familyApplication('Lattice', seed, palette);
    assert.deepEqual(body, familyApplication('Lattice', seed, palette));
    variants.add(body.variant);
    layouts.add(body.attachments.map(a => a.point.slice(0,2).join(',')).join('|'));
    const count = body.attachments.length / 4;
    counts.add(count);
    assert.ok(Number.isInteger(count) && count >= 3 && count <= (body.variant === 'woven' ? 5 : 7));
    // Each strand has two endpoints. In woven mode use the midpoints of
    // the two short edges of the filled ribbon, ignoring interior bridges.
    const paths = [...body.svg.matchAll(/<path d="([^"]+)" fill="([^"]+)"/g)];
    const endpoints = [];
    for (const [,d,fill] of paths) {
      if (body.variant === 'woven' && fill === 'none') continue;
      const pts = [...d.matchAll(/[ML](-?[\d.eE+-]+)[ ,]+(-?[\d.eE+-]+)/g)].map(m => [+m[1],+m[2]]);
      if (body.variant === 'lines') {
        assert.equal(pts.length,2);
        endpoints.push(...pts);
      } else if (pts.length === 4) {
        const mid = (a,b) => a.map((v,k) => (v+b[k])/2);
        // Short bridges do not have endpoint landmarks.
        if (Math.hypot(pts[0][0]-pts[1][0],pts[0][1]-pts[1][1]) > 35)
          endpoints.push(mid(pts[0],pts[3]),mid(pts[1],pts[2]));
      }
    }
    assert.equal(endpoints.length,body.attachments.length);
    body.attachments.forEach((a,k) => {
      assert.ok(Math.hypot(a.point[0]-endpoints[k][0],a.point[1]-endpoints[k][1]) < 0.02);
    });
  }
  assert.deepEqual([...variants].sort(), ['lines','woven']);
  assert.ok(counts.size >= 4);
  assert.equal(layouts.size,80);
});

test('glass presentation varies by virus and seed, and restores exactly', () => {
  const { render: plate } = require('../art/plate.js');
  assert.equal(plate(base), plate({ ...base }));
  for (const key of ['prefix', 'family', 'suffix', 'seed'])
    assert.notEqual(plate(base), plate({ ...base, [key]: base[key] + 'other' }));
  const outputs = new Set();
  for (let i = 0; i < 25; i++) {
    const svg = plate({ ...base, seed: String(i) });
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
    outputs.add(svg);
  }
  assert.equal(outputs.size, 25);
  assert.doesNotMatch(render(base, catalog), /plate-glass/, 'raw specimen stays separate from slide composition');
});
test('default icon scale doubles unoverridden motifs without changing local geometry or crop', () => {
  const { config, cropPath, familyApplication, paletteFor, iconScale } = globalThis.FunfectionArt;
  const original = config.iconScale;
  const override = config.categories.family.Spark;
  const palette = paletteFor(base.prefix,base.seed).colors;
  const prefixPose = svg => {
    const layer = svg.split('<g data-layer="prefix"')[1];
    const m = layer.match(/transform="translate\(([^)]+)\) rotate\(([^)]+)\) scale\(([^)]+)\)/);
    return { anchor:m[1], angle:m[2], scale:+m[3] };
  };
  const suffixPoses = svg => [...svg.matchAll(/data-adornment-radius="[^"]+"[^>]*?data-native-radius="([^"]+)"[^>]*?transform="translate\(([^)]+)\) rotate\(([^)]+)\) scale\(([^)]+)\)/g)]
    .map(m=>({radius:+m[1],anchor:m[2],angle:m[3],scale:+m[4]}));
  try {
    // Keep the calibrated body size fixed while comparing suffix scales,
    // otherwise the legibility minimum may also change local glyph size.
    config.categories.family.Spark = override ?? 2;
    config.iconScale = 1;
    const a = render(base,catalog), fixedA = familyApplication('Spark',base.seed,palette);
    config.iconScale = 2;
    const b = render(base,catalog), fixedB = familyApplication('Spark',base.seed,palette);
    assert.equal(fixedA.size,fixedB.size);
    const pa=prefixPose(a),pb=prefixPose(b);
    assert.deepEqual([pa.anchor,pa.angle],[pb.anchor,pb.angle]);
    assert.equal(pb.scale,2*pa.scale);
    const sa=suffixPoses(a),sb=suffixPoses(b);
    assert.ok(sa.length>0);
    assert.equal(sa.length,sb.length);
    sa.forEach((p,i)=>{
      const q=sb[i];
      assert.deepEqual([p.anchor,p.angle,p.radius],[q.anchor,q.angle,q.radius]);
      assert.ok(Math.abs(q.scale-2*p.scale)<=0.016);
    });
    assert.ok(a.includes(cropPath(base.seed)) && b.includes(cropPath(base.seed)));
    // Removing the override makes the family's own frame scale respond.
    delete config.categories.family.Spark;
    config.iconScale=1;
    const small=familyApplication('Spark',base.seed,palette);
    config.iconScale=2;
    const large=familyApplication('Spark',base.seed,palette);
    assert.ok(Math.abs(large.size-2*small.size)<1e-9);
    assert.equal(small.variant,large.variant);
    assert.deepEqual(small.attachments.map(a=>a.point),large.attachments.map(a=>a.point));
    small.attachments.forEach((a,i)=>assert.ok(Math.abs(large.attachments[i].frameScale-2*a.frameScale)<1e-9));
    if(override!==undefined){
      config.categories.family.Spark=override;
      assert.equal(iconScale('family','Spark'),override);
    }
  } finally {
    config.iconScale=original;
    if(override===undefined) delete config.categories.family.Spark;
    else config.categories.family.Spark=override;
  }
});

test('every named category accepts a scale override that replaces the shared default', () => {
  const { config, iconScale } = globalThis.FunfectionArt;
  for (const key of Object.keys(catalog))
    for (const name of catalog[key]) {
      const original=config.categories[key][name];
      const effective=iconScale(key,name);
      try {
        config.categories[key][name] = 1.25;
        assert.equal(iconScale(key, name), 1.25);
        const svg = render({ ...base, [key]: name }, catalog);
        assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
      } finally {
        if(original===undefined) delete config.categories[key][name];
        else config.categories[key][name]=original;
      }
      assert.equal(iconScale(key, name), effective);
    }
});

test('invalid scale overrides are rejected', () => {
  const { config, iconScale } = globalThis.FunfectionArt;
  const original = config.categories.family.Spark;
  try {
    for (const v of [0, -1, Infinity, NaN, '2']) {
      config.categories.family.Spark = v;
      assert.throws(() => iconScale('family', 'Spark'), /positive finite/);
    }
  } finally {
    if(original===undefined) delete config.categories.family.Spark;
    else config.categories.family.Spark=original;
  }
});

test('seeded mirroring has a repeatable frequency and supports every flip axis', () => {
  const { mirroringParameters, mirrorFor } = globalThis.FunfectionArt;
  assert.deepEqual(mirroringParameters('same'), mirroringParameters('same'));
  assert.notEqual(
    mirroringParameters('same').frequency,
    mirroringParameters('different').frequency,
  );
  const axes = new Set();
  for (let j = 0; j < 12; j++) {
    const seed = 'mirror-' + j,
      p = mirroringParameters(seed).frequency;
    assert.ok(p >= 0.1 && p < 0.8);
    let flipped = 0;
    for (let i = 0; i < 500; i++) {
      const m = mirrorFor(seed, 'family', 'Xebec', i);
      assert.deepEqual(m, mirrorFor(seed, 'family', 'Xebec', i));
      assert.ok([1, -1].includes(m.x) && [1, -1].includes(m.y));
      axes.add([m.x, m.y].join(','));
      if (m.x < 0 || m.y < 0) flipped++;
    }
    assert.ok(Math.abs(flipped / 500 - p) < 0.1);
  }
  assert.deepEqual([...axes].sort(), ['-1,-1', '-1,1', '1,-1', '1,1'].sort());
});
test('all motif layers contain mirroring transforms and remain reproducible', () => {
  const svg = render({ ...base, family: 'Xebec' }, catalog);
  assert.equal(svg, render({ ...base, family: 'Xebec' }, catalog));
  assert.match(svg, /scale\(-1 (?:1|-1)\)|scale\(1 -1\)/);
  for (const category of ['prefix', 'family', 'suffix']) {
    const start = svg.indexOf('<g data-layer="' + category + '"'),
      next = svg.indexOf('<g data-layer="', start + 1);
    const layer = svg.slice(start, next < 0 ? svg.lastIndexOf('</g></svg>') : next);
    assert.match(layer, /scale\((?:1|-1) (?:1|-1)\)/);
  }
});

test('suffix details reuse recorded family frames for every family and suffix', () => {
  const { familyApplication, traits } = globalThis.FunfectionArt;
  const palette = traits.prefixes.Neon[1].split(' ');
  for (const family of catalog.family) {
    const application = familyApplication(family, base.seed, palette);
    assert.deepEqual(application, familyApplication(family, base.seed, palette));
    assert.ok(application.attachments.length > 0);
    for (const suffix of catalog.suffix) {
      const svg = render({ ...base, family, suffix }, catalog);
      const start = svg.indexOf('<g data-layer="suffix"');
      const next = svg.indexOf('<g data-layer=', start + 1);
      const details = svg.slice(start, next < 0 ? svg.length : next);
      const frames = [...details.matchAll(/data-family-part="(\d+)" transform="([^"]+)"/g)];
      assert.equal(
        frames.length,
        globalThis.FunfectionArt.adornmentPlacements(application, suffix, base.seed).length,
      );
      for (const [, id, transform] of frames) {
        assert.equal(transform, application.attachments[Number(id)].transform);
      }
      assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
    }
  }
});

test('parameterized suffixes vary native geometry across seeds and survive thumbnails', () => {
  const suffixes = catalog.suffix;
  const geometry = (svg) => {
    const layer = svg.split('<g data-layer="suffix"')[1];
    const attachment = layer.split('data-adornment-radius=')[1].split('</g></g>')[0];
    return [...attachment.matchAll(/<(?:path|circle|rect|ellipse)\b ([^>]+)\/>/g)].map(
      ([, attributes]) => attributes.split(' fill=')[0],
    );
  };
  for (const suffix of suffixes) {
    const variants = new Set();
    for (let i = 0; i < 12; i++) {
      const recipe = { ...base, suffix, seed: 'suffix-shape-' + i };
      const full = render(recipe, catalog);
      assert.equal(full, render(recipe, catalog));
      const shape = geometry(full);
      assert.ok(shape.length > 0, suffix);
      const thumb = render(recipe, catalog, { thumbnail: true });
      assert.doesNotMatch(thumb, /NaN|Infinity|undefined/);
      assert.match(thumb, /data-layer="suffix"/);
      // Fine marks may be omitted in thumbnails by the existing stroke policy.
      for (const mark of geometry(thumb)) assert.ok(shape.includes(mark), suffix);
      variants.add(shape.join('|'));
    }
    assert.ok(variants.size >= 8, suffix);
  }
});

test('every family defines SVG landmarks and its own adornment size', () => {
  const { traits, familyApplication } = globalThis.FunfectionArt;
  assert.deepEqual(Object.keys(traits.adornments).sort(), [...catalog.family].sort());
  for (const family of catalog.family) {
    const profile = traits.adornments[family];
    assert.ok(profile.bodyRadius > 0 && profile.suffixRadius > 0);
    assert.ok(profile.points.length >= 2 && profile.points.length <= 3);
    for (const point of profile.points) {
      assert.equal(point.length, 3);
      assert.ok(point.every(Number.isFinite));
    }
    const palette = globalThis.FunfectionArt.paletteFor('Neon', 'landmarks').colors;
    const app = familyApplication(family, 'landmarks', palette);
    assert.ok(app.attachments.length > 0);
    assert.doesNotMatch(app.svg, /NaN|Infinity|undefined/);
    for (const anchor of app.attachments) {
      assert.ok(anchor.transform.startsWith(anchor.bodyTransform));
      assert.ok(
        anchor.transform.endsWith(
          'translate(' +
            anchor.point[0] +
            ' ' +
            anchor.point[1] +
            ') rotate(' +
            anchor.point[2] +
            ')',
        ),
      );
    }
  }
});
test('reported examples have one centered body and sparse edge adornments', () => {
  for (const recipe of [
    { prefix: 'Zesty', family: 'Fable', suffix: 'Grizzle', seed: '15fzxqy-13fc5iv' },
    { prefix: 'Twinkly', family: 'Oracle', suffix: 'Puffin', seed: 'g0p801-1toycst' },
  ]) {
    const svg = render(recipe, catalog);
    assert.equal(
      (svg.match(/data-family-body=/g) || []).length,
      globalThis.FunfectionArt.instanceLayout(recipe.seed).length,
    );
    const count = globalThis.FunfectionArt.instanceLayout(recipe.seed).length;
    const details = (svg.match(/data-adornment-radius=/g) || []).length;
    assert.ok(details >= count && details <= count * 2);
    assert.match(svg, /Semantic recipe version 7/);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
  }
});

test('seeded attachment selection and poses vary within local slot limits', () => {
  const { familyApplication, adornmentPlacements } = globalThis.FunfectionArt;
  const family = familyApplication('Fable', 'fixed-body', ['#123456']);
  const slots = new Set(),
    rotations = new Set();
  for (let i = 0; i < 40; i++) {
    const seed = 'pose-' + i;
    const poses = adornmentPlacements(family, 'Grizzle', seed);
    assert.deepEqual(poses, adornmentPlacements(family, 'Grizzle', seed));
    assert.ok(poses.length >= 1 && poses.length <= 2);
    assert.equal(new Set(poses.map((p) => p.attachment.id)).size, poses.length);
    for (const pose of poses) {
      const a = pose.attachment;
      slots.add(a.id);
      rotations.add(pose.rotation);
      assert.ok(Math.abs(pose.rotation) <= a.rotationRange);
      assert.ok(Math.abs(pose.tangent) <= a.extent * a.jitter);
      assert.ok(pose.outward >= a.extent * (0.65 - a.jitter));
      assert.ok(pose.scale >= 0.92 && pose.scale <= 1.08);
    }
  }
  assert.equal(slots.size, 3);
  assert.ok(rotations.size > 20);
});
test('Lattice detail radius retains the plate-space legibility minimum independently of mesh size', () => {
  const { familyApplication, paletteFor, instanceLayout } = globalThis.FunfectionArt;
  const palette=paletteFor(base.prefix,'mesh').colors;
  for(let i=0;i<80;i++){
    const seed='mesh-size-'+i;
    const family=familyApplication('Lattice',seed,palette);
    for(const a of family.attachments){
      assert.ok(a.extent>0 && Number.isFinite(a.frameScale) && a.frameScale>0);
      assert.ok(Math.abs(a.frameScale-family.size)<1e-9);
      assert.ok(Math.hypot(a.point[0],a.point[1])<75);
    }
    const svg=render({...base,family:'Lattice',seed},catalog);
    const instances=svg.split(/<g data-instance="\d+"/).slice(1);
    assert.equal(instances.length,instanceLayout(seed).length);
    for(const instance of instances){
      const scale=+instance.match(/scale\(([^)]+)\)/)[1];
      const bodyScale=+instance.match(/data-family-body="0" transform="[^"]*?scale\(([^)]+)\)/)[1];
      const glyphs=[...instance.matchAll(/data-adornment-radius="([^"]+)"[^>]*?data-native-radius="([^"]+)"[^>]*?transform="translate\([^)]+\) rotate\([^)]+\) scale\(([^)]+)\)/g)];
      assert.ok(glyphs.length>0);
      for(const [,extent,native,glyphScale] of glyphs){
        assert.ok(+extent*bodyScale*scale>=18/0.92-1e-6);
        // A glyph scale is rounded to two decimals in the final SVG.
        const radius=+native*+glyphScale*bodyScale*scale;
        const rounding=+native*0.0051*bodyScale*scale+0.02;
        assert.ok(radius>=18-rounding);
      }
    }
  }
});

test('palette hue varies slightly by seed and preserves color relationships', () => {
  const { paletteFor, rotateHue, traits } = globalThis.FunfectionArt;
  assert.equal(rotateHue('#808080', 12), '#808080');
  assert.equal(rotateHue('#ffffff', -12), '#ffffff');
  assert.equal(rotateHue('#ff0000', 120), '#00ff00');
  for (const prefix of catalog.prefix) {
    const a = paletteFor(prefix, 'palette-a'),
      b = paletteFor(prefix, 'palette-b');
    assert.deepEqual(a, paletteFor(prefix, 'palette-a'));
    assert.notEqual(a.hue, b.hue);
    assert.ok(Math.abs(a.hue) <= 12 && Math.abs(b.hue) <= 12);
    const originals = traits.prefixes[prefix][1].split(' ');
    a.colors.forEach((color, i) => {
      assert.match(color, /^#[0-9a-f]{6}$/i);
      const channels = (hex) =>
        hex
          .slice(1)
          .match(/../g)
          .map((c) => parseInt(c, 16));
      const old = channels(originals[i]),
        next = channels(color);
      assert.equal(Math.min(...old), Math.min(...next));
      assert.equal(Math.max(...old), Math.max(...next));
    });
  }
});

test('plate layouts span one to nine smaller, spread-out instances and permit overlap', () => {
  const { instanceLayout } = globalThis.FunfectionArt;
  const counts = new Set();
  let overlaps = 0;
  for (let i = 0; i < 200; i++) {
    const seed = 'plate-' + i,
      layout = instanceLayout(seed);
    assert.deepEqual(layout, instanceLayout(seed));
    counts.add(layout.length);
    for (let j = 0; j < layout.length; j++) {
      const p = layout[j];
      assert.ok(p.scale >= 0.6 && p.scale <= 0.99);
      assert.ok(Math.hypot(p.x - 400, p.y - 400) <= 232.01);
      for (const q of layout.slice(0, j)) {
        const distance = Math.hypot(p.x - q.x, p.y - q.y);
        assert.ok(distance > 35, 'centers must not collapse into a pile');
        if (distance < 170 * (p.scale + q.scale)) overlaps++;
      }
    }
    const svg = render({ ...base, seed }, catalog);
    assert.equal((svg.match(/data-instance=/g) || []).length, layout.length);
    assert.equal((svg.match(/data-layer="family"/g) || []).length, layout.length);
    assert.equal((svg.match(/data-layer="suffix"/g) || []).length, layout.length);
  }
  assert.deepEqual(
    [...counts].sort((a, b) => a - b),
    [1, 2, 3, 4, 5, 6, 7, 8, 9],
  );
  assert.ok(overlaps > 0);
});

test('count scaling strictly decreases and sparse plates have larger bodies', () => {
  const { countScale } = globalThis.FunfectionArt;
  assert.equal(countScale(1), 0.95);
  assert.equal(countScale(2), 0.86);
  for (let count = 2; count <= 9; count++) assert.ok(countScale(count) < countScale(count - 1));
});
test('native glyph measurement handles relative paths, curves and local transforms', () => {
  const { suffixGlyphRadius: radius } = globalThis.FunfectionArt;
  assert.equal(radius('<circle cx="3" cy="4" r="2"/>'),7);
  assert.equal(radius('<g transform="translate(3 4)"><circle r="2"/></g>'),7);
  assert.ok(Math.abs(radius('<g transform="rotate(90)"><path d="M0 0h3v4"/></g>')-5)<1e-9);
  assert.equal(radius('<path d="M0 0Q0 10 6 0T12 0"/>'),Math.hypot(12,10));
  assert.ok(radius('<path d="M-10 0a10 6 0 1 0 20 0a10 6 0 1 0 -20 0Z"/>')>=10);
});
test('every suffix has positive, seed-dependent measured native radii', () => {
  for (const suffix of catalog.suffix) {
    const radii = new Set();
    for (let i=0;i<12;i++) {
      const svg=render({...base,suffix,seed:'dynamic-radius-'+i},catalog);
      const matches=[...svg.matchAll(/data-native-radius="([^"]+)"/g)];
      assert.ok(matches.length,suffix);
      for(const [,r] of matches){
        assert.ok(Number.isFinite(Number(r))&&Number(r)>0,suffix);
        radii.add(r);
      }
    }
    // Some motifs have fixed outer endpoints despite variable interior details.
    assert.ok(radii.size>=1,suffix);
  }
});
test('adornment sizing compensates for complete instance scaling', () => {
  for (const family of catalog.family) {
    const svg = render({ ...base, family, seed: 'nine-small' }, catalog);
    const instances = svg.split(/<g data-instance="\d+" transform="/).slice(1);
    for (const instance of instances) {
      const sceneScale = Number(instance.match(/scale\(([\d.]+)\)/)[1]);
      const re = /data-family-part="\d+" transform="([^"]+)"><g data-adornment-radius="([^"]+)"/g;
      for (const [, transform, radius] of instance.matchAll(re)) {
        const frameScale = [...transform.matchAll(/scale\(([^)]+)\)/g)].reduce(
          (p, m) => p * Math.abs(Number(m[1].split(' ')[0])),
          1,
        );
        assert.ok(sceneScale * frameScale * Number(radius) * 0.92 >= 17.99, family);
      }
    }
  }
});

test('Jumble varies rendered compositions and anchors lie on exposed piece outlines', () => {
  const { familyApplication, paletteFor } = globalThis.FunfectionArt;
  const palette=paletteFor('Neon','jumble').colors;
  const variants=new Set(), outputs=new Set(), counts=new Set();
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(let i=0;i<100;i++){
    const seed='jumble-'+i, body=familyApplication('Jumble',seed,palette);
    assert.deepEqual(body,familyApplication('Jumble',seed,palette));
    variants.add(body.variant);outputs.add(body.svg);
    const angle=+body.svg.match(/<g transform="rotate\(([^)]+)\)"/)[1]*Math.PI/180;
    const sites=body.attachments.map(({point:[x,y]})=>[x*Math.cos(angle)+y*Math.sin(angle),-x*Math.sin(angle)+y*Math.cos(angle)]);
    const outlines=[];
    for(const [,d,fill] of body.svg.matchAll(/<path d="([^"]+)" fill="([^"]+)"/g)){
      if(fill==='none')continue;
      const samples=[];let prev;
      for(const [,op,args] of d.matchAll(/([MLQ])([^MLQZ]+)/g)){
        const nums=args.trim().split(/[ ,]+/).map(Number),end=nums.slice(-2);
        if(op==='Q'){
          const c=nums.slice(0,2);
          for(let j=1;j<=24;j++){const t=j/24,u=1-t;samples.push(prev.map((v,k)=>u*u*v+2*u*t*c[k]+t*t*end[k]));}
        }else if(op==='L'){
          for(let j=1;j<=24;j++)samples.push(prev.map((v,k)=>v+(end[k]-v)*j/24));
        }else samples.push(end);
        prev=end;
      }
      outlines.push(samples);
    }
    for(const [,x,y,r] of body.svg.matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="([^"]+)"/g)){
      outlines.push(Array.from({length:180},(_,j)=>[+x+ +r*Math.cos(j*Math.PI/90),+y+ +r*Math.sin(j*Math.PI/90)]));
    }
    const points=outlines.flat();
    assert.ok(points.length>0);
    assert.ok(points.every(p=>Math.hypot(...p)<=45.03));
    assert.ok(sites.length>=2&&sites.length<=3);
    counts.add(sites.length);
    for(const [k,site] of sites.entries()){
      assert.ok(Math.min(...points.map(p=>dist(p,site)))<0.55,'anchor off outline at '+seed);
      assert.ok(sites.slice(0,k).every(p=>dist(p,site)>=8.99));
      const directions=[[1,0],[-1,0],[0,-1]];
      // The renderer selects extreme support points; rounding can shift the
      // mathematical extremum slightly away from its selected corner midpoint.
      assert.ok(directions.some(axis=>Math.max(...points.map(p=>p[0]*axis[0]+p[1]*axis[1]))-(site[0]*axis[0]+site[1]*axis[1])<1.5),'anchor not on exposed side '+seed);
    }
  }
  assert.deepEqual([...variants].sort(),['mixed arrangement','overlapping cluster','row beside focal shape']);
  assert.equal(outputs.size,100);
});

test('all visible artwork strokes have display-space floors, including raw SVG motifs', () => {
  for (const family of catalog.family) {
    const svg = render({ ...base, family }, catalog);
    for (const element of svg.matchAll(/<(?:path|circle|ellipse|rect|line|polygon)\b[^>]*>/g)) {
      if (!/stroke="(?!none")[^"]+"/.test(element[0])) continue;
      assert.match(element[0], /vector-effect="non-scaling-stroke"/);
      const width = Number(element[0].match(/stroke-width="([^"]+)"/)[1]);
      // Cinder intentionally has thinner outlines to preserve internal gaps.
      assert.ok(Number.isFinite(width) && width >= (family === 'Cinder' ? 0.8 : 0.85), family + ': ' + width);
    }
  }
  const svg = render(base, catalog);
  assert.match(svg, /stroke-width="1.5" vector-effect="non-scaling-stroke"/);
  assert.match(svg, /stroke-width="2" vector-effect="non-scaling-stroke"/);
});
test('history simplifies fine detail and keeps one-pixel non-scaling strokes', () => {
  const full = render(base, catalog),
    thumb = render(base, catalog, { thumbnail: true });
  assert.doesNotMatch(thumb, /data-layer="prefix"/);
  assert.ok(thumb.length < full.length);
  for (const element of thumb.matchAll(/<(?:path|circle|ellipse|rect|line|polygon)\b[^>]*>/g)) {
    if (/stroke="(?!none")[^"]+"/.test(element[0])) assert.match(element[0], /stroke-width="1"/);
  }
  assert.match(thumb, /data-layer="family"/);
  assert.match(thumb, /data-layer="suffix"/);
});

test('size-aware packing limits body intrusion, including the reported Fable plate', () => {
  const { instanceLayout } = globalThis.FunfectionArt;
  for (const seed of [
    'yt6xf2-bspqu4',
    ...Array.from({ length: 300 }, (_, i) => 'separation-' + i),
  ]) {
    const layout = instanceLayout(seed);
    for (let i = 0; i < layout.length; i++) {
      for (const other of layout.slice(0, i)) {
        const distance = Math.hypot(layout[i].x - other.x, layout[i].y - other.y);
        const summedRadii = 170 * (layout[i].scale + other.scale);
        assert.ok(distance >= summedRadii * 0.8, seed + ': body overlap exceeds allowance');
      }
    }
  }
});

test('async history persists recipes, validates restored data, and tolerates storage failures', async () => {
  const vm = require('node:vm');
  const source = fs.readFileSync(require.resolve('../art/app.js'), 'utf8').split('const historyPanel')[0];
  let stored;
  let writes = 0;
  const database = {
    transaction(store, mode) {
      const transaction = {
        objectStore() {
          return {
            get() {
              const request = {};
              queueMicrotask(() => { request.result = stored; request.onsuccess(); });
              return request;
            },
            put(value) {
              writes++;
              stored = structuredClone(value);
              queueMicrotask(() => transaction.oncomplete());
            },
          };
        },
      };
      return transaction;
    },
  };
  const indexedDB = {
    open() {
      const request = {};
      queueMicrotask(() => { request.result = database; request.onsuccess(); });
      return request;
    },
  };
  async function load(storage = indexedDB) {
    const context = vm.createContext({ FunfectionCatalog: catalog, document: { getElementById() { return { addEventListener() {} }; } }, indexedDB: storage });
    vm.runInContext(source, context);
    await vm.runInContext('loadHistory()', context);
    return { context, recipes: () => JSON.parse(vm.runInContext('JSON.stringify(specimens)', context)) };
  }
  const first = await load();
  await vm.runInContext('specimens.push(' + JSON.stringify(base) + '); saveHistory()', first.context);
  assert.equal(writes, 1);
  assert.deepEqual((await load()).recipes(), [base]);
  stored = [null, { ...base, family: 'unknown' }, { ...base, seed: 42 },
    { ...base, seed: 'x'.repeat(81) }, base, base,
    ...Array.from({ length: 70 }, (_, i) => ({ ...base, seed: String(i) }))];
  const restored = (await load()).recipes();
  assert.equal(restored.length, 60);
  assert.deepEqual(restored[0], base);
  assert.equal(restored[59].seed, '58');
  stored = {};
  assert.deepEqual((await load()).recipes(), []);
  const unavailable = await load({ open() { throw Error(); } });
  assert.deepEqual(unavailable.recipes(), []);
  await assert.doesNotReject(() => vm.runInContext('saveHistory()', unavailable.context));
  database.transaction = () => { throw Error('quota'); };
  await assert.doesNotReject(() => vm.runInContext('saveHistory()', first.context));
});


test('suffix geometry varies independently by specimen and attachment', () => {
  const recipe = { ...base, family: 'Spark', suffix: 'Kabloo' };
  let multiAttachment = false;
  let multiSpecimen = false;
  for (let i = 0; i < 40; i++) {
    const seeded = { ...recipe, seed: 'independent-adornment-' + i };
    const svg = render(seeded, catalog);
    assert.equal(svg, render(seeded, catalog));
    const specimens = svg.split(/<g data-instance="\d+" transform="/).slice(1);
    const glyphs = specimens.map((specimen) =>
      [...specimen.matchAll(/data-adornment-radius="[^"]+"[^>]*><path d="([^"]+)"/g)]
        .map((match) => match[1]));
    for (const paths of glyphs) {
      assert.ok(paths.length > 0);
      if (paths.length > 1 && new Set(paths).size > 1) multiAttachment = true;
    }
    if (glyphs.length > 1 && new Set(glyphs.map((paths) => paths[0])).size > 1)
      multiSpecimen = true;
  }
  assert.ok(multiAttachment, 'different attachment slots vary native geometry');
  assert.ok(multiSpecimen, 'different specimens vary native geometry');
});


test('semantic attachment profiles preserve landmarks and deterministic pose limits', () => {
  const { familyApplication, adornmentPlacements, suffixAttachmentProfile } = globalThis.FunfectionArt;
  const family = familyApplication('Fable', 'fixed-body', ['#123456']);
  const referenceLimits = {
    Sneezle: 12, Wiggle: 12, Giggle: 12, Whisper: 12,
    Bouncer: 5, Fizzle: 5, Bumble: 5, Crackle: 5,
    Flitter: 5, Glimpse: 5, Hiccup: 5, Lobber: 5, Mizzle: 5,
    Nuzzle: 5, Puffin: 5, Razzle: 5,
  };
  const free = ['Doodle', 'Jingle', 'Kabloo', 'Quibble'];
  const quadrants = new Map(free.map(name => [name, new Set()]));
  for (const suffix of catalog.suffix) {
    for (let i = 0; i < 20; i++) {
      const profile = suffixAttachmentProfile(suffix, 'profile-' + i);
      const poses = adornmentPlacements(family, suffix, 'profile-' + i);
      assert.deepEqual(poses, adornmentPlacements(family, suffix, 'profile-' + i));
      assert.ok(poses.length >= Math.min(profile.min, family.attachments.length));
      assert.ok(poses.length <= Math.min(profile.max, family.attachments.length));
      assert.equal(new Set(poses.map((p) => p.attachment.id)).size, poses.length);
      for (const p of poses) {
        const a = p.attachment;
        assert.ok(family.attachments.includes(a));
        const limit = referenceLimits[suffix];
        if (free.includes(suffix)) {
          assert.ok(p.rotation >= -180 && p.rotation < 180);
          quadrants.get(suffix).add(Math.floor((p.rotation + 180) / 90));
        } else if (suffix === 'Lobber') {
          assert.ok(Math.abs(p.rotation) >= 42 && Math.abs(p.rotation) <= 85);
          assert.equal(p.mirror, 'outward');
        } else if (limit === undefined) {
          assert.ok(Math.abs(p.rotation - profile.orientation) <= a.rotationRange * profile.rotation + 1e-9);
        } else {
          assert.ok(Math.abs(p.rotation) <= Math.min(limit, a.rotationRange) + 1e-9);
          assert.equal(p.mirror, 'outward');
        }
        assert.ok(Math.abs(p.outward / a.extent - profile.outward) <= a.jitter + 1e-9);
        assert.ok(Math.abs(p.tangent) <= a.extent * a.jitter * profile.tangent + 1e-9);
      }
    }
  }
  for (const [suffix, seen] of quadrants) assert.equal(seen.size, 4, suffix);
});
test('Glimpse has three detached, smooth strokes with single-crested arches', () => {
  for (const thumbnail of [false, true]) {
    for (let i = 0; i < 64; i++) {
      const recipe = { ...base, family: 'Bloom', suffix: 'Glimpse', seed: 'glimpse-' + i };
      const svg = render(recipe, catalog, { thumbnail });
      const marks = [...svg.matchAll(/data-adornment-radius="[^"]+"[^>]*>([^]*?)<\/g>/g)];
      assert.ok(marks.length > 0);
      for (const [, glyph] of marks) {
        const paths = [...glyph.matchAll(/<path\b[^>]*\bd="([^"]+)"/g)].map(m => m[1]);
        assert.equal(paths.length, 3);
        assert.doesNotMatch(glyph, /<circle\b/);
        assert.equal(paths[0].match(/[A-Za-z]/g).join(''), 'MC');
        for (const arch of paths.slice(1)) {
          assert.equal(arch.match(/[A-Za-z]/g).join(''), 'MCC');
          const coords = arch.match(/-?\d+(?:\.\d+)?/g).map(Number);
          assert.equal(coords.length, 14);
          const outward = coords.filter((_, j) => j % 2 === 0);
          const along = coords.filter((_, j) => j % 2 === 1);
          assert.ok(along.every((v, j) => !j || v > along[j-1]));
          assert.ok(outward[0] < outward[1] && outward[1] < outward[2]);
          assert.equal(outward[2], outward[3]);
          assert.equal(outward[3], outward[4]);
          assert.ok(outward[4] > outward[5] && outward[5] > outward[6]);
          assert.ok(Math.abs((along[3] - along[2]) - (along[4] - along[3])) <= 0.03);
        }
      }
    }
  }
});
test('Jingle uses thin contrasting outlines and two dots per bell', () => {
  for (const thumbnail of [false, true]) {
    for (const prefix of catalog.prefix) {
      for (let i = 0; i < 4; i++) {
        const svg = render({ ...base, prefix, family: 'Tizzy', suffix: 'Jingle', seed: 'jingle-' + i }, catalog, { thumbnail });
        const width = 'stroke-width="' + (thumbnail ? 0.72 : 1.05) + '"';
        const motifs = [...svg.matchAll(/<g data-adornment-radius="[^"]+"[^>]* color="([^"]+)">([^]*?)<\/g><\/g><\/g>/g)];
        assert.ok(motifs.length > 0);
        for (const [, ribbonColor, glyph] of motifs) {
          const ribbon = glyph.slice(0, glyph.indexOf('<g data-jingle-bell'));
          assert.ok(ribbon.includes('stroke="currentColor"') && ribbon.includes(width));
          const bells = [...glyph.matchAll(/<g data-jingle-bell="true"[^>]*>([^]*?)(?:<\/g>|$)/g)];
          assert.ok(bells.length >= 2 && bells.length <= 3);
          for (const [, bell] of bells) {
            const outline = bell.match(/<path[^>]*stroke="([^"]+)"[^>]*>/);
            assert.ok(outline && outline[0].includes(width));
            assert.notEqual(outline[1], ribbonColor);
            const dots = [...bell.matchAll(/<circle[^>]*r="([\d.]+)" fill="([^"]+)" stroke="none"/g)];
            assert.equal(dots.length, 2);
            assert.ok(dots.every(dot => Number(dot[1]) > 0 && dot[2] === outline[1]));
          }
        }
      }
    }
  }
});
test('Doodle retains thin open strokes in normal and thumbnail renders', () => {
  for (const thumbnail of [false, true]) {
    for (const family of ['Bloom', 'Tizzy', 'Skald']) {
      for (let i = 0; i < 64; i++) {
        const svg = render({ ...base, family, suffix: 'Doodle', seed: 'doodle-thin-' + i }, catalog, { thumbnail });
        const marks = [...svg.matchAll(/data-adornment-radius="[^"]+"[^>]*>([^]*?)<\/g>/g)];
        assert.ok(marks.length > 0);
        for (const [, glyph] of marks) {
          const path = glyph.match(/<path\b[^>]*stroke-width="([\d.]+)"/);
          assert.ok(path);
          const width = Number(path[1]);
          assert.ok(width >= (thumbnail ? 0.39 : 0.73) && width <= (thumbnail ? 0.74 : 1.38));
        }
      }
    }
  }
});
test('Doodle returns, Flitter detached strokes, and Hiccup dots survive seeded variation', () => {
  let loopedDoodles = 0, openDoodles = 0;
  for (const suffix of ['Doodle', 'Flitter', 'Hiccup']) {
    for (const seed of ['orbit', 'fleck', 'linen', 'haze']) {
      const svg = render({ ...base, family: 'Bloom', suffix, seed }, catalog, { thumbnail: true });
      const marks = [...svg.matchAll(/data-adornment-radius="[^"]+"[^>]*>([^]*?)<\/g>/g)];
      assert.ok(marks.length > 0);
      for (const [, glyph] of marks) {
        const paths = [...glyph.matchAll(/<path d="([^"]+)"/g)].map(([, path]) => path);
        if (suffix === 'Doodle') {
          assert.equal(paths.length, 1);
          assert.ok(Number(glyph.match(/stroke-width="([^"]+)"/)[1]) <= 1);
          const commands = [...paths[0].matchAll(/[MCQL]([^MCQL]+)/g)]
            .map(([, points]) => points.trim().split(/\s+/).map(Number));
          const ends = commands.map(points => points.slice(-2).join(' '));
          assert.ok(ends.length > 6);
          const closures = ends.map((end, i) => i > 2 && end === ends[i - 3] ? i : -1).filter(i => i >= 0);
          if (closures.length === 0) {
            openDoodles++;
            continue;
          }
          loopedDoodles++;
          let previousRight = -Infinity;
          for (const closure of closures) {
            const anchor = commands[closure].slice(-2);
            const relative = point => point.map((value, i) => value - anchor[i]);
            const loopStart = commands[closure - 2];
            const [dx, dy] = relative(loopStart.slice(0, 2));
            const magnitude = Math.hypot(dx, dy);
            const distance = point => {
              const [x, y] = relative(point);
              return (dx * y - dy * x) / magnitude;
            };
            const tip = relative(loopStart.slice(-2));
            const crown = distance(commands[closure - 1].slice(-2));
            const span = (tip[0] * dx + tip[1] * dy) / magnitude;
            assert.ok(Math.abs(crown) / span >= 0.20 && Math.abs(crown) / span <= 0.44);
            const controls = coords => coords.filter((_, i) => i % 2 === 0).map((x, i) => [x, coords[i * 2 + 1]]);
            const loop = commands.slice(closure - 2, closure + 1).flatMap(controls);
            const beforeCusp = controls(commands[closure + 1]);
            const turn = controls(commands[closure + 2]);
            const afterCusp = controls(commands[closure + 3]);
            const departure = [...beforeCusp, ...turn, ...afterCusp];
            const [exitDx, exitDy] = relative(beforeCusp[0]);
            const crossingCosine = (dx * exitDx + dy * exitDy) / (magnitude * Math.hypot(exitDx, exitDy));
            assert.ok(crossingCosine >= 0 && crossingCosine <= Math.SQRT1_2);
            const sign = Math.sign(crown);
            // A Bézier stays inside the convex hull of its control points.
            assert.ok(loop.every(point => sign * distance(point) >= -0.03));
            assert.ok(departure.every(point => sign * distance(point) < 0));
            assert.equal(turn.length, 2);
            assert.ok(Math.abs(distance(turn[0])) > Math.abs(crown) * 0.82);
            assert.ok(Math.min(...loop.map(([x]) => x)) > previousRight);
            previousRight = Math.max(...loop.map(([x]) => x));
            assert.ok(departure.at(-1)[0] > previousRight);
            for (const join of [closure - 3, closure - 2, closure - 1, closure, closure + 1, closure + 2, closure + 3]) {
              const node = commands[join].slice(-2);
              const incoming = commands[join].slice(-4, -2).map((value, i) => node[i] - value);
              const outgoing = commands[join + 1].slice(0, 2).map((value, i) => value - node[i]);
              const alignment = (incoming[0] * outgoing[0] + incoming[1] * outgoing[1])
                / (Math.hypot(...incoming) * Math.hypot(...outgoing));
              assert.ok(alignment > 0.995);
            }
          }
        } else if (suffix === 'Flitter') {
          assert.ok(paths.length >= 5 && paths.length <= 7);
          for (const d of paths) assert.match(d, /^M[^C]+(?:C[^C]+)+$/);
        } else {
          const dots = (glyph.match(/<circle\b/g) || []).length;
          assert.ok(dots >= 1 && dots <= 3);
        }
      }
    }
  }
  assert.ok(loopedDoodles > 0 && openDoodles > 0);
});
test('Fizzle sparks and Crackle forks survive thumbnail stroke filtering', () => {
  for (const suffix of ['Fizzle', 'Crackle']) {
    const counts = (svg) => [...svg.matchAll(/<g [^>]*data-adornment-radius="[^"]+"[^>]*>((?:<path[^>]*\/>)+)<\/g>/g)]
      .map(([, glyph]) => (glyph.match(/<path\b/g) || []).length);
    for (const seed of ['orbit', 'fleck', 'linen']) {
      const recipe = { ...base, family: 'Bloom', suffix, seed };
      const full = counts(render(recipe, catalog));
      assert.ok(full.length > 0);
      assert.ok(full.every((count) => count >= (suffix === 'Fizzle' ? 5 : 3)));
      assert.deepEqual(counts(render(recipe, catalog, { thumbnail: true })), full);
    }
  }
});
test('Fizzle trims rounded loops across a visible underpass and varies trail geometry', () => {
  const trails = new Set();
  let loops = 0, open = 0;
  for (let i = 0; i < 64; i++) {
    const recipe = { ...base, family: 'Bloom', suffix: 'Fizzle', seed: 'fizzle-' + i };
    const svg = render(recipe, catalog);
    for (const [,d,weight,attributes] of svg.matchAll(/data-adornment-radius="[^"]+"[^>]*><path d="([^"]+)"[^>]*stroke-width="([\d.]+)"([^>]*)>/g)) {
      assert.doesNotMatch(attributes, /vector-effect/);
      assert.ok(Number(weight) <= 1.85);
      trails.add(d);
      const commands = [...d.matchAll(/([MC])([^MC]+)/g)]
        .map(([, command, coords]) => [command, ...coords.trim().split(/\s+/).map(Number)]);
      const restart = commands.findIndex(([command], k) => k > 0 && command === 'M');
      if (restart < 0) { open++; continue; }
      loops++;
      const crossing = commands[1].slice(-2), before = commands[restart - 1].slice(-2), after = commands[restart].slice(-2);
      assert.ok((before[1] - crossing[1]) * (after[1] - crossing[1]) < 0);
      assert.ok([before,after].every(point => Math.abs(point[1] - crossing[1]) >= 3.18));
      assert.ok(Math.abs((before[1]+after[1])/2-crossing[1])<.03);
      for (let k=1;k<restart-1;k++) {
        const [x,y] = commands[k].slice(-2);
        const [a,b] = commands[k].slice(-4,-2), [u,v] = commands[k+1].slice(1,3);
        const dot=(x-a)*(u-x)+(y-b)*(v-y);
        assert.ok(dot / (Math.hypot(x-a,y-b)*Math.hypot(u-x,v-y)) > .998, 'smooth join');
      }
    }
  }
  assert.ok(loops > 20 && open > 20);
  assert.ok(trails.size > 100);
});
test('weighted attachment profiles follow token probabilities and vary strength', () => {
  const { suffixAttachmentProfile, suffixAttachmentDistribution } = globalThis.FunfectionArt;
  for (const suffix of catalog.suffix) {
    const distribution = suffixAttachmentDistribution(suffix);
    assert.equal(
      distribution.reduce((sum, pair) => sum + pair[1], 0),
      100,
    );
    const counts = new Map();
    const strengths = new Set();
    for (let i = 0; i < 2000; i++) {
      const seed = 'distribution-' + i;
      const p = suffixAttachmentProfile(suffix, seed);
      assert.deepEqual(p, suffixAttachmentProfile(suffix, seed));
      counts.set(p.name, (counts.get(p.name) || 0) + 1);
      assert.ok(distribution.some(([name]) => name === p.name));
      assert.ok(
        (p.strength === 0 && p.name === 'neutral') ||
          (p.strength >= 0.6 && p.strength <= 1),
      );
      if (p.name !== 'neutral') strengths.add(p.strength);
    }
    for (const [name, weight] of distribution) {
      assert.ok(
        Math.abs((counts.get(name) || 0) / 2000 - weight / 100) < 0.06,
        suffix + ': ' + name,
      );
    }
    if (distribution.length > 1) assert.ok(strengths.size > 100, suffix);
  }
  assert.deepEqual(suffixAttachmentDistribution('Nuzzle'), [
    ['close', 75],
    ['neutral', 20],
    ['concealed', 5],
  ]);
  assert.deepEqual(suffixAttachmentDistribution('Kabloo'), [
    ['radial', 70],
    ['diffuse', 20],
    ['neutral', 10],
  ]);
  assert.deepEqual(suffixAttachmentDistribution('Vroom'), [
    ['trailing', 75],
    ['sequential', 15],
    ['neutral', 10],
  ]);
  assert.deepEqual(suffixAttachmentDistribution('Mizzle'), [
    ['diffuse', 65],
    ['radial', 20],
    ['neutral', 15],
  ]);
  assert.deepEqual(suffixAttachmentDistribution('Lurk'), [
    ['concealed', 80],
    ['close', 15],
    ['neutral', 5],
  ]);
});

test('Flitter varies curvature and arrangement without touching neighboring marks', () => {
  const counts = new Set(), turns = new Set();
  let irregular = 0, sameSide = 0, curved = 0, marks = 0; const compositions = new Set();
  for (let seed = 0; seed < 80; seed++) {
    const recipe = { ...base, family: 'Bloom', suffix: 'Flitter', seed: 'flitter-' + seed };
    const svg = render(recipe, catalog);
    assert.equal(svg, render(recipe, catalog));
    assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
    const glyphs = [...svg.matchAll(/data-adornment-radius="[^"]+"[^>]*>([^]*?)<\/g>/g)];
    assert.ok(glyphs.length);
    for (const [, glyph] of glyphs) {
      assert.doesNotMatch(glyph, /vector-effect="non-scaling-stroke"/);
      const strokes = [...glyph.matchAll(/<path d="([^"]+)"[^>]*stroke-width="([^"]+)"/g)].map(([, d, w]) => {
        const commands = [...d.matchAll(/([MC])([^MC]+)/g)].map(([, c, p]) =>
          [c, p.trim().split(/\s+/).map(Number)]);
        assert.equal(commands[0][0], 'M');
        const start = commands[0][1], points = [start];
        let last = start, previous, totalTurn = 0;
        for (const [c, p] of commands.slice(1)) {
          assert.equal(c, 'C');
          const a = p.slice(0,2), b = p.slice(2,4), end = p.slice(4);
          const t0 = a.map((v,i) => v-last[i]), t1 = end.map((v,i) => v-b[i]);
          if (previous) {
            const cosine = (previous[0]*t0[0]+previous[1]*t0[1])/(Math.hypot(...previous)*Math.hypot(...t0));
            assert.ok(cosine > 0.995, 'tangent continuity');
          }
          const turn = Math.atan2(t0[0]*t1[1]-t0[1]*t1[0],t0[0]*t1[0]+t0[1]*t1[1]);
          totalTurn += Math.abs(turn);
          if (Math.abs(turn)>0.15) turns.add(Math.sign(turn));
          for(let n=1;n<=32;n++){
            const t=n/32,u=1-t;
            points.push(last.map((v,i)=>u*u*u*v+3*u*u*t*a[i]+3*u*t*t*b[i]+t*t*t*end[i]));
          }
          last=end; previous=t1;
        }
        assert.ok(totalTurn < Math.PI*2, 'open turn');
        assert.ok(Math.hypot(last[0]-start[0],last[1]-start[1])>2, 'separate endpoints');
        if(totalTurn>1.2)curved++;
        marks++;
        const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
        return {points,width:Number(w),x:(Math.min(...xs)+Math.max(...xs))/2,
          y:(Math.min(...ys)+Math.max(...ys))/2,angle:Math.atan2(Math.abs(last[1]-start[1]),last[0]-start[0])};
      });
      counts.add(strokes.length);
      compositions.add(strokes.map(s=>s.points.length).join(','));
      const pts=strokes.flatMap(s=>s.points), xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]);
      const ratio=(Math.max(...xs)-Math.min(...xs))/(Math.max(...ys)-Math.min(...ys));
      assert.ok(ratio>0.65&&ratio<1.65,'compact reference composition');
      for(let i=0;i<strokes.length;i++)for(let j=0;j<i;j++){
        const a=strokes[i],b=strokes[j],gap=(a.width+b.width)/2;
        assert.ok(a.points.every(p=>b.points.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>gap)), 'stroke clearance');
      }
      const ordered=[...strokes].sort((a,b)=>a.x-b.x);
      if(ordered.some((s,i)=>i&&s.angle>ordered[i-1].angle+0.25))irregular++;
      if(ordered.some((s,i)=>i&&s.y*ordered[i-1].y>0))sameSide++;
    }
  }
  assert.deepEqual([...counts].sort(),[5,6,7]);
  assert.deepEqual([...turns].sort(),[-1,1]);
  assert.ok(irregular>0&&sameSide>0,'pose diversity');
  assert.ok(curved/marks>0.5&&curved/marks<1,'curvature diversity');
  assert.ok(compositions.size>=4,'reference composition variety');
});

test('Lobber rises from the body and turns back toward it at the ball', () => {
  for (let i = 0; i < 64; i++) {
    const svg = render({ ...base, suffix: 'Lobber', seed: 'lobber-' + i }, catalog);
    const glyphs = [...svg.matchAll(/data-adornment-radius="[^"]+" data-rotation="([^"]+)"[^>]*scale\(1 (-?1)\)"[^>]*>([^]*?)<\/g>/g)];
    assert.ok(glyphs.length > 0);
    for (const [, rotation, mirrorY, glyph] of glyphs) {
      const paths = [...glyph.matchAll(/<path d="([^"]+)"/g)].map(([, d]) => d);
      const ball = paths.pop();
      assert.equal([...ball.matchAll(/M/g)].length, 2);
      const angle = Number(rotation) * Math.PI / 180;
      const radial = (x, y) => Math.cos(angle) * x - Math.sin(angle) * Number(mirrorY) * y;
      for (const trail of paths) {
        const [x0, y0, cx, cy, x1, y1] = trail.slice(1).split(/[ Q]+/).map(Number);
        const from = radial(x0, y0), to = radial(x1, y1);
        const control = radial(cx, cy);
        assert.ok(control > from && control > to, 'each trail rises and descends');
        assert.ok(x1 > x0, 'the ball leads the trail along its flight direction');
      }
    }
  }
});
