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

test('Fable covers the alphabet and Yonder separates terrain from route', () => {
  const letters = new Set(), routes = new Set();
  for (let i = 0; i < 500; i++) {
    letters.add(specimen('Fable', i).variant);
    const yonder = specimen('Yonder', i);
    routes.add(yonder.variant);
    const lanes = [...yonder.svg.matchAll(/<path d="([^"]+)"/g)]
      .filter(m => m[1].split('L').length === 31);
    assert.equal(lanes.length, 2, 'Yonder foreground lanes: seed '+i);
  }
  assert.equal([...letters].sort().join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.deepEqual(routes, new Set([
    '0-road', '0-trail', '1-road', '1-trail', '2-road', '2-trail',
  ]));
});

test('Spark varies crosshatching inside its open perimeter', () => {
  const counts = new Set();
  for (let i=0; i<250; i++) {
    const { svg, variant } = specimen('Spark', i);
    const paths = [...svg.matchAll(/<path d="([^"]+)"/g)].map(m => m[1]);
    const hatching = paths.slice(variant);
    counts.add(hatching.length);
    assert.ok(hatching.length >= 4 && hatching.length <= 10);
    assert.ok(paths.every(d => !/[zZ]/.test(d)));
    // Sample each quadratic or cubic and bound the entire hatch by its
    // farthest endpoint. Each straight chord then lies inside that disk.
    let clearance = Infinity;
    for (const outline of paths.slice(0, variant)) {
      let start;
      for (const command of outline.match(/[MQC][^MQC]+/g)) {
        const values = command.slice(1).trim().split(/[ ,]+/).map(Number);
        const points = start ? [start] : [];
        for (let j=0; j<values.length; j+=2) points.push(values.slice(j,j+2));
        start = points.at(-1);
        for (let k=0; k<=40; k++) {
          const t=k/40;
          let row=points;
          while (row.length>1) {
            row=row.slice(1).map((p,j)=>p.map((v,d)=>v*t+row[j][d]*(1-t)));
          }
          clearance=Math.min(clearance, Math.hypot(...row[0]));
        }
      }
    }
    for (const stroke of hatching) {
      const [x,y,u,v]=stroke.slice(1).split(/[,L]/).map(Number);
      assert.ok(Math.max(Math.hypot(x,y),Math.hypot(u,v)) < clearance-1.8);
    }
  }
  assert.ok(counts.size >= 4);
});

test('Sprocket grooves share one circular root and the outline advances continuously', () => {
  for (let i=0; i<2000; i++) {
    const { svg, variant } = specimen('Sprocket', i);
    const d = svg.match(/<path d="([^"]+)"/)[1];
    const commands = [...d.matchAll(/([MLQA])([^MLQAZ]+)/g)];
    const count = Number(variant.split('-')[0]);
    assert.equal(commands.filter(m => m[1]==='A').length,count);
    assert.equal(commands[0][1],'M');
    assert.equal(commands.at(-1)[1],'A');
    assert.ok(d.endsWith('Z'));
    const points=[];
    let radius;
    for (const [_,cmd,args] of commands) {
      const v=args.trim().split(/\s+/).map(Number);
      if (cmd==='A') {
        const [rx,ry,rotation,large,sweep,x,y]=v;
        radius ??= rx;
        assert.equal(rx,radius);
        assert.equal(ry,radius);
        assert.ok(radius>=28 && radius<=31);
        assert.deepEqual([rotation,large,sweep],[0,0,1]);
        assert.ok(Math.abs(Math.hypot(...points.at(-1))-radius)<0.015);
        assert.ok(Math.abs(Math.hypot(x,y)-radius)<0.015);
        points.push([x,y]);
      } else {
        for (let j=0;j<v.length;j+=2) points.push(v.slice(j,j+2));
      }
    }
    assert.deepEqual(points.at(-1),points[0]);
    let rotation=0;
    for (let j=1;j<points.length;j++) {
      const [x,y]=points[j-1], [u,v]=points[j];
      const delta=Math.atan2(x*v-y*u,x*u+y*v);
      assert.ok(delta>0,'outline must not reverse: seed '+i+' point '+j);
      rotation+=delta;
    }
    assert.ok(Math.abs(rotation-2*Math.PI)<1e-8);
  }
});

test('Sprocket chains close at uniform pitch or leave the plate at both ends', () => {
  let loops = 0, exits = 0;
  for (let i = 0; i < 100; i++) {
    const svg = art.render({ family:'Sprocket', prefix:'Neon', suffix:'Crackle', seed:String(i) }, catalog);
    const chain = svg.split('data-chain="')[1];
    if (!chain) continue;
    const joints = [...chain.matchAll(/<circle cx="([^"]+)" cy="([^"]+)"/g)]
      .map(m => [Number(m[1]), Number(m[2])]);
    const links = chain.match(/<path /g).length;
    if (chain.startsWith('pair')) {
      loops++;
      assert.equal(joints.length, links);
      const lengths = joints.map(([x,y], j) => {
        const next = joints[(j+1) % joints.length];
        return Math.hypot(x-next[0], y-next[1]);
      });
      // Circle coordinates are rounded to two decimal places.
      assert.ok(Math.max(...lengths)-Math.min(...lengths) < 0.04);
    } else {
      exits++;
      assert.equal(joints.length, links + 1);
      for (const [x,y] of [joints[0], joints.at(-1)]) assert.ok(Math.hypot(x-400,y-400)>500);
    }
  }
  assert.ok(loops && exits);
});

test('Fable varies intrinsic geometry and keeps ornamentation on eligible strokes', () => {
  const outlines = new Map(), positions = new Map();
  for (let i = 0; i < 3000; i++) {
    const { svg, variant } = specimen('Fable', i);
    const paths = [...svg.matchAll(/<path d="([^"]+)"/g)].map(m => m[1]);
    if (!outlines.has(variant)) outlines.set(variant, new Set());
    outlines.get(variant).add(paths[0]);
    if (variant === 'O') continue;
    if (variant === 'Q') {
      assert.equal(paths.length, 1);
      const tail = paths[0].split('M').at(-1);
      const [x,y,u,v] = tail.split('Q')[1].split(/[ ,]/).map(Number);
      assert.ok(u > x && v < y, 'Q tail turns outward and up');
      continue;
    }
    if (paths.length === 1) continue;
    const [,x,y,angle] = svg.match(/translate\(([^ ]+) ([^)]+)\) rotate\(([^)]+)\) scale\(1 /);
    if (variant === 'J') assert.equal(+y, -38);
    if (paths[1].startsWith('M0 0Q')) {
      const [cx,cy,end] = paths[1].slice(5).split(' ').map(Number);
      assert.ok(cx > 0 && cy === 0 && end > cx);
    } else {
      assert.match(paths[1], /^M0 0H[0-9.]+/);
    }
    if (!positions.has(variant)) positions.set(variant,new Set());
    positions.get(variant).add([Math.sign(+x),Math.sign(+y),Math.round(+angle/45)].join(','));
  }
  assert.equal(outlines.size, 26);
  for (const shapes of outlines.values()) assert.ok(shapes.size > 10);
  assert.equal(positions.size, 24);
  for (const [letter,sites] of positions) assert.ok(sites.size >= 2,letter);
});

test('Eddy keeps the simple coil and varies the nested contours', () => {
  const counts=new Set();
  for (let i=0; i<120; i++) {
    const { svg, variant }=specimen('Eddy',i);
    const paths=[...svg.matchAll(/<path d="([^"]+)"/g)];
    if (variant===0) assert.equal(paths.length,1);
    if (variant===2) counts.add(paths.length);
    assert.ok(paths.every(m=>!/[zZ]/.test(m[1])));
  }
  assert.ok(counts.size > 1);
});

test('Fable O can carry a top curl and a second outward curl at the bottom', () => {
  const counts = new Set();
  for (let i=0; i<2000; i++) {
    const { svg, variant } = specimen('Fable', i);
    if (variant !== 'O') continue;
    const count = svg.match(/<path /g).length - 1;
    counts.add(count);
    if (count) assert.match(svg, / -38\) rotate\(0\) scale\(1 -1\)/);
    if (count === 2) assert.match(svg, / 38\) rotate\(180\) scale\(1 -1\)/);
  }
  assert.deepEqual(counts, new Set([0,1,2]));
  assert.match(specimen('Fable', 259).svg, /M0 0H7\.744589/);
});

test('Fable flourishes share the main stroke color across all three treatments', () => {
  const seen = new Set();
  for (let i=0; i<1000; i++) {
    const { svg, variant } = specimen('Fable', i);
    const strokes = [...svg.matchAll(/<path [^>]*stroke="([^"]+)"/g)].map(m => m[1]);
    if (strokes.length < 2) continue;
    for (const color of strokes.slice(1)) assert.equal(color, strokes[0]);
    if (variant === 'O' && strokes.length === 3) seen.add('double curl');
    else if (svg.includes('M0 0Q')) seen.add('curved extension');
    else seen.add('curl');
  }
  assert.equal(seen.size, 3);
});

test('Fable B leaves a gap between its bowl flourishes', () => {
  let pairs=0;
  for (let i=0; i<1500; i++) {
    const { svg, variant }=specimen('Fable', i);
    if (variant!=='B') continue;
    const outline=svg.match(/<path d="([^"]+)"/)[1];
    const flourishes=outline.split('M').slice(4);
    if (flourishes.length!==2) continue;
    const points = stroke => stroke.match(/-?\d+(?:\.\d+)?/g).map(Number)
      .filter((_,i)=>i%2===1);
    const [lower,upper]=flourishes.map(points);
    assert.ok(Math.min(...lower)-Math.max(...upper)>=13.9);
    pairs++;
  }
  assert.ok(pairs>10);
});

test('Fable S alternates between a doubled waist and two inset side bars', () => {
  const forms = new Set();
  for (let i=0; i<1600; i++) {
    const { svg, variant } = specimen('Fable', i);
    if (variant !== 'S') continue;
    const [,upper,lower] = svg.match(/<path d="([^"]+)"/)[1].split('M').slice(1);
    if (!lower) {
      assert.ok(upper.split('L').length > 2);
      forms.add('waist');
      continue;
    }
    for (const [bar,sign] of [[upper,-1],[lower,1]]) {
      const [x,y,u,v] = bar.split(/[L,]/).map(Number);
      assert.ok(Math.abs(x-u) <= Math.abs(y-v)*8/76 + 1e-8);
      assert.ok(sign*x>0 && sign*u>0 && sign*(y-v)>0);
    }
    forms.add('sides');
  }
  assert.equal(forms.size,2);
});

test('Fable double strokes can converge, diverge or stay parallel without detaching the crossbar', () => {
  const angles = new Set();
  for (let i=0; i<1500; i++) {
    const { svg, variant } = specimen('Fable', i);
    if (variant !== 'H') continue;
    const strokes = svg.match(/<path d="([^"]+)"/)[1].split('M').slice(1);
    const [top, y0, bottom, y1] = strokes[1].split(/[,L]/).map(Number);
    const [x, y] = strokes[3].split(/[,L]/).map(Number);
    assert.ok(Math.min(top, bottom) - (-25) >= 5);
    assert.ok(Math.abs(x - (top + (bottom-top)*(y-y0)/(y1-y0))) < 1e-8);
    angles.add(Math.sign(bottom-top));
  }
  assert.deepEqual(angles, new Set([-1, 0, 1]));
});

test('Bramble keeps its crown open between the two outer fronds', () => {
  for (let i = 0; i < 100; i++) {
    const { svg } = specimen('Bramble', i);
    const paths = [...svg.matchAll(/<path d="([^"]+)" fill="([^"]+)" stroke="([^"]+)"/g)];
    const [,outline,fill,stroke] = paths.pop();
    const [,body,tissue,border] = paths.pop();
    assert.equal(fill, 'none');
    assert.notEqual(stroke, 'none');
    assert.notEqual(tissue, 'none');
    assert.equal(border, 'none');
    assert.ok(body.startsWith(outline) && body.endsWith('Z'));
    assert.ok(!outline.includes('Z'));
    const roots = paths.map(([,d]) => d.slice(1,d.indexOf('Q')));
    assert.ok(roots.includes(outline.slice(1,outline.indexOf('C')).trim()));
    assert.ok(outline.endsWith(' '+roots[0]));
  }
});

test('Krait retains its original postures and joins the dense coil head seamlessly', () => {
  const variants=new Set();
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const sample=d=>{
    const points=[];
    let previous;
    for (const [,command,args] of d.matchAll(/([MLQC])([^MLQC]+)/g)) {
      const values=args.trim().split(/[ ,]+/).map(Number), controls=[];
      for (let i=0;i<values.length;i+=2) controls.push(values.slice(i,i+2));
      if (command==='M'||command==='L') points.push(controls[0]);
      else {
        const steps=command==='Q'?2:8;
        for (let i=1;i<=steps;i++) {
          const t=i/steps;
          let row=[previous,...controls];
          while (row.length>1) row=row.slice(1).map((r,j)=>r.map((v,k)=>row[j][k]*(1-t)+v*t));
          points.push(row[0]);
        }
      }
      previous=controls.at(-1);
    }
    return points;
  };
  const contains=(p,x,y)=>{
    let inside=false;
    for (let i=0,j=p.length-1;i<p.length;j=i++) {
      const [a,b]=p[i], [c,d]=p[j];
      if ((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a) inside=!inside;
    }
    return inside;
  };
  const hull=points=>{
    const p=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const half=ordered=>{
      const h=[];
      for (const q of ordered) {
        while (h.length>=2 && cross(h.at(-2),h.at(-1),q)<=0) h.pop();
        h.push(q);
      }
      return h.slice(0,-1);
    };
    return [...half(p),...half(p.reverse())];
  };
  for (let i=0;i<400;i++) {
    const {svg,variant,attachments}=specimen('Krait',i);
    variants.add(variant);
    if (!variant.startsWith('tight-coil-')) continue;
    const paths=[...svg.matchAll(/<path d="([^"]+)"/g)].map(m=>m[1]);
    const bodyPath=paths[0], headPath=paths.at(-1);
    assert.ok(!/[Zz]/.test(bodyPath+headPath),'neck must not be closed with a stroke');
    const body=sample(bodyPath), head=sample(headPath);
    assert.deepEqual(body[0],head[0]);
    assert.deepEqual(body.at(-1),head.at(-1));
    for (const points of [body,head]) {
      assert.ok(points.every(p=>p.every(Number.isFinite)));
      assert.ok(Math.max(...points.map(p=>Math.hypot(...p)))<50);
      for (let j=0;j<points.length;j++) {
        const a=points[j], b=points[(j+1)%points.length];
        for (let k=j+2;k<points.length;k++) {
          const c=points[k], d=points[(k+1)%points.length];
          assert.ok(!(cross(a,b,c)*cross(a,b,d)<-1e-8 &&
            cross(c,d,a)*cross(c,d,b)<-1e-8),'crossing at seed '+i);
        }
      }
    }
    // Check both joins approach the head in the same tangent direction.
    const control=headPath.split('C').map(s=>s.slice(s.startsWith('M')?1:0).trim().split(/ +/).map(Number));
    // The neck must remain substantial relative to the widest head section.
    const neckWidth=Math.hypot(...body[0].map((v,k)=>v-body.at(-1)[k]));
    const headWidth=Math.hypot(...control[1].slice(-2).map((v,k)=>v-control[3].slice(-2)[k]));
    assert.ok(neckWidth/headWidth>=0.44,'pinched neck at seed '+i);
    for (const [join,bodyNeighbor,headControl] of [
      [body[0],body[1],control[1].slice(0,2)],
      [body.at(-1),body.at(-2),control.at(-1).slice(2,4)]
    ]) {
      const incoming=join.map((v,k)=>v-bodyNeighbor[k]), outgoing=headControl.map((v,k)=>v-join[k]);
      const cosine=(incoming[0]*outgoing[0]+incoming[1]*outgoing[1])/(Math.hypot(...incoming)*Math.hypot(...outgoing));
      assert.ok(cosine>0.97,'neck tangent mismatch at seed '+i);
    }
    const outline=hull([...body,...head]);
    let total=0,filled=0;
    for (let x=-48;x<=48;x+=2) for (let y=-48;y<=48;y+=2) {
      if (!contains(outline,x,y)) continue;
      total++;
      if (contains(body,x,y)||contains(head,x,y)) filled++;
    }
    assert.ok(filled/total>=0.85,'too much negative space at seed '+i);
    const eyes=[...svg.matchAll(/<circle cx="([^"]+)" cy="([^"]+)"/g)].slice(-2);
    assert.equal(eyes.length,2);
    for (const [,x,y] of eyes) assert.ok(contains(head,+x,+y));
    assert.equal(attachments.length,4);
    for (const {point:[x,y]} of attachments) assert.ok(Math.hypot(x,y)>24);
  }
  assert.deepEqual(variants,new Set(
    ['extended','wave','coil','tight-coil'].flatMap(p=>[0,1,2].map(n=>p+'-'+n))
  ));
});


test('Jingle, Kabloo, Lobber and Mizzle render deterministically with their orientation rules', () => {
  for (const suffix of ['Jingle','Kabloo','Lobber','Mizzle']) {
    const angles=[];
    for (const family of catalog.family) {
      for (const seed of ['11','58','190','632','orbit','haze']) {
        const recipe={family,prefix:'Brisk',suffix,seed};
        for (const thumbnail of [false,true]) {
          const svg=art.render(recipe,catalog,{thumbnail});
          assert.equal(svg,art.render(recipe,catalog,{thumbnail}));
          assert.doesNotMatch(svg,/NaN|Infinity|undefined/);
          assert.match(svg,/data-family-part=/);
          const suffixMarkup=[...svg.matchAll(/data-rotation="([^"]+)"/g)];
          angles.push(...suffixMarkup.map(m=>+m[1]));
        }
      }
    }
    assert.ok(angles.length);
    if(suffix==='Mizzle')assert.ok(angles.every(a=>Math.abs(a)<=5));
    else assert.ok(angles.some(a=>a>150)&&angles.some(a=>a< -150));
  }
});


test('Kabloo has exactly two burst overlays and Jingle does not curl back', () => {
  for (const suffix of ['Kabloo','Jingle']) {
    let checked=0;
    for (let i=0;i<120;i++) {
      const svg=art.render({family:'Bramble',prefix:'Brisk',suffix,seed:String(i)},catalog);
      for (const match of svg.matchAll(/<g data-adornment-radius="[^"]+"[^>]*>([\s\S]*?)<\/g>/g)) {
        const marks=[...match[1].matchAll(/<path d="([^"]+)"/g)];
        if (suffix==='Kabloo') {
          assert.equal(marks.length,2);
          assert.ok((match[1].match(/<circle\b/g)||[]).length>=3);
        } else {
          // First path is the ribbon. Its two sampled offset edges have
          // corresponding points; their midpoints recover its centerline.
          const ops=[...marks[0][1].matchAll(/([MQL])([^MQLZ]+)/g)].map(m=>[
            m[1],m[2].trim().split(/\s+/).map(Number)
          ]);
          const first=[ops[0][1],...ops.slice(1,32).map(op=>op[1].slice(0,2)),ops[32][1]];
          const second=[ops[35][1],...ops.slice(36,67).map(op=>op[1].slice(0,2)),ops[67][1]].reverse();
          assert.equal(first.length,33);
          assert.equal(second.length,33);
          const center=first.map((q,k)=>q.map((v,j)=>(v+second[k][j])/2));
          const directions=center.slice(1).map((q,k)=>Math.atan2(q[1]-center[k][1],q[0]-center[k][0]));
          let straight=0;
          for(let k=1;k<directions.length;k++){
            const d=directions[k]-directions[k-1];
            if(Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<0.025)straight++;
          }
          assert.ok(straight>=10,'ribbon must contain long straight runs');
          const sign=Math.sign(center.at(-1)[0]-center[0][0]);
          for (let k=1;k<center.length;k++) {
            assert.ok(sign*(center[k][0]-center[k-1][0])>=-0.03);
            assert.ok(center[k][1]-center[k-1][1]>=-0.03);
          }
        }
        checked++;
      }
    }
    assert.ok(checked>0);
  }
});

test('Nuzzle, Puffin, Quibble and Razzle retain sketch geometry and orientation', () => {
  for(const suffix of ['Nuzzle','Puffin','Quibble','Razzle']){
    const angles=[],shapes=new Set();
    for(const family of catalog.family)for(const seed of ['11','58','190','632','orbit','haze']){
      const recipe={family,prefix:'Brisk',suffix,seed};
      for(const thumbnail of [false,true]){
        const svg=art.render(recipe,catalog,{thumbnail});
        assert.equal(svg,art.render(recipe,catalog,{thumbnail}));
        assert.doesNotMatch(svg,/NaN|Infinity|undefined/);
        for(const m of svg.matchAll(/<g data-adornment-radius="[^"]+"[^>]*>([\s\S]*?)<\/g>/g)){
          const marks=[...m[1].matchAll(/<path d="([^"]+)"/g)].map(p=>p[1]);
          const dots=[...m[1].matchAll(/<circle\b[^>]*>/g)].map(p=>p[0]);
          shapes.add(m[1]);
          assert.ok(marks.every(d=>!/[Zz]/.test(d)),suffix+' open paths');
          if(suffix==='Nuzzle'){
            assert.equal(marks.length,1);
            assert.equal(dots.length,0);
            const ops=[...marks[0].matchAll(/([MC])([^MC]+)/g)].map(p=>p[2].trim().split(/\s+/).map(Number));
            assert.equal(ops.length,6);
            assert.deepEqual(ops[2].slice(-2),ops[4].slice(-2));
            assert.ok(ops[5].at(-2)<ops[4].at(-2),'Nuzzle inward tail');
          }else if(suffix==='Puffin'){
            assert.ok(marks.length>=3&&marks.length<=5,'Puffin '+marks.length);
            assert.equal(dots.length,0);
          }else if(suffix==='Quibble'){
            assert.ok(marks.length>=6&&marks.length<=8,'Quibble '+marks.length);
            assert.equal(dots.length,0);
          }else{
            assert.ok(marks.length>=5&&marks.length<=8,'Razzle '+marks.length);
            assert.equal(dots.length,2);
            const strokes=[...m[1].matchAll(/<path\b[^>]*?\sstroke="([^"]+)"/g)];
            const accent=strokes.at(-1)[1];
            assert.notEqual(accent,'currentColor');
            assert.ok(dots.every(d=>d.includes('fill="'+accent+'"')),'Razzle matching colors');
          }
        }
        angles.push(...[...svg.matchAll(/data-rotation="([^"]+)"/g)].map(m=>+m[1]));
      }
    }
    assert.ok(shapes.size>20,suffix+' variation');
    assert.ok(angles.length,suffix+' angles');
    if(suffix==='Quibble')assert.ok(angles.some(a=>a>150)&&angles.some(a=>a< -150),'Quibble rotation');
    else assert.ok(angles.every(a=>Math.abs(a)<=5),suffix+' rotation');
  }
});

test('Puffin interior geometry varies structurally, not just by affine scaling', () => {
  const lobes=new Set(),styles=new Set(),stems=new Set(),counts=new Set();
  let checked=0;
  for(let i=0;i<160;i++){
    const recipe={family:'Bramble',prefix:'Brisk',suffix:'Puffin',seed:String(i)};
    const svg=art.render(recipe,catalog);
    assert.equal(svg,art.render(recipe,catalog));
    assert.doesNotMatch(svg,/NaN|Infinity|undefined/);
    for(const m of svg.matchAll(/<g data-adornment-radius="[^"]+"[^>]*>([\s\S]*?)<\/g>/g)){
      const paths=[...m[1].matchAll(/<path d="([^"]+)"/g)].map(p=>p[1]);
      const interior=paths.slice(1);
      const isScallop=d=>Number(d.match(/^M(-?[\d.]+)/)[1])>0;
      const fan=interior.filter(d=>!isScallop(d));
      counts.add(fan.length);
      assert.ok(fan.length===2||fan.length===3);
      for(const d of fan){
        styles.add(d.replace(/[^MLQC]/g,''));
        stems.add(d);
      }
      const scallops=interior.filter(isScallop);
      assert.ok(scallops.length<=1);
      if(scallops.length){
        const d=scallops[0],segments=(d.match(/[QC]/g)||[]).length;
        lobes.add(segments);
        assert.ok(segments>=1&&segments<=4);
      }
      checked++;
    }
  }
  assert.ok(checked>160);
  assert.deepEqual([...counts].sort(),[2,3]);
  assert.deepEqual([...lobes].sort(),[1,2,3,4]);
  assert.ok(styles.has('MC')&&styles.has('MQQ')&&styles.has('MLLL')&&styles.has('MLML'));
  assert.ok(stems.size>100);
});

test('final five drawn suffixes preserve sketch structure and orientation', () => {
  for (const suffix of ['Snicker','Tizzy','Uproar','Vizzle','Wobble']) {
    const shapes=new Set(),counts=new Set();
    for(const family of ['Bramble','Bloom','Fable','Tizzy','Wobble'])for(let i=0;i<40;i++){
      const recipe={family,prefix:'Brisk',suffix,seed:String(i)};
      for(const thumbnail of [false,true]){
        const svg=art.render(recipe,catalog,{thumbnail});
        assert.equal(svg,art.render(recipe,catalog,{thumbnail}));
        assert.doesNotMatch(svg,/NaN|Infinity|undefined/);
        for(const m of svg.matchAll(/<g data-adornment-radius="[^"]+"[^>]*>([\s\S]*?)<\/g>/g)){
          const paths=[...m[1].matchAll(/<path d="([^"]+)"/g)].map(p=>p[1]);
          const dots=[...m[1].matchAll(/<circle\b[^>]*>/g)].map(p=>p[0]);
          const label=suffix+' '+family+' '+i+' thumbnail='+thumbnail;
          assert.ok(Math.abs(+m[0].match(/data-rotation="([^"]+)"/)[1])<=5,label);
          assert.ok(paths.every(d=>(d.match(/M/g)||[]).length===1),label);
          shapes.add(paths.join('|'));counts.add(paths.length);
          if(suffix==='Snicker'){
            assert.equal(paths.length,1,label);assert.equal(dots.length,2,label);
            const outer=Math.max(...paths[0].match(/-?\d+(?:\.\d+)?/g).map(Number).filter((_,k)=>k%2===0));
            for(const dot of dots)assert.ok(+dot.match(/cx="([^"]+)"/)[1]>outer,label);
          }else if(suffix==='Tizzy'){
            assert.equal(paths.length,1,label);assert.equal(dots.length,0,label);
            assert.ok((paths[0].match(/[LQ]/g)||[]).length>=5,label);
          }else if(suffix==='Uproar'){
            assert.ok(paths.length===4||paths.length===5,label);assert.equal(dots.length,3,label);
            assert.match(paths[0],/Z$/);assert.equal((paths[0].match(/C/g)||[]).length,9,label);
            const accent=dots[0].match(/fill="([^"]+)"/)[1];
            assert.notEqual(accent,'currentColor');
            assert.ok(dots.every(d=>d.includes('fill="'+accent+'"')),label);
          }else if(suffix==='Vizzle'){
            assert.ok(paths.length>=4&&paths.length<=6,label);assert.equal(dots.length,paths.length-1,label);
            for(let j=1;j<paths.length;j++){
              const coords=paths[j].match(/-?\d+(?:\.\d+)?/g).map(Number);
              assert.ok(coords.at(-2)>coords[0],label);
              assert.ok(+dots[j-1].match(/cx="([^"]+)"/)[1]>coords.at(-2),label);
            }
          }else{
            assert.ok(paths.length>=2&&paths.length<=4,label);assert.ok(dots.length>=1&&dots.length<=3,label);
            assert.ok(paths.every(d=>/^M[^MQ]+Q[^MQ]+$/.test(d)),label);
          }
          assert.ok(paths.slice(suffix==='Uproar'?1:0).every(d=>!/[Zz]/.test(d)),label);
        }
      }
    }
    assert.ok(shapes.size>100,suffix+' geometry variation');
    if(suffix==='Vizzle'||suffix==='Wobble')assert.equal(counts.size,3);
  }
});

test('Snicker arms, Tizzy radial taper and Uproar outward-only bolts',()=>{
  for(const suffix of ['Snicker','Tizzy','Uproar'])for(const family of ['Bramble','Bloom','Fable','Tizzy','Wobble'])for(let i=0;i<80;i++){
    const svg=art.render({family,prefix:'Brisk',suffix,seed:String(i)},catalog);
    for(const m of svg.matchAll(/<g data-adornment-radius="[^"]+"[^>]*>([\s\S]*?)<\/g>/g)){
      const paths=[...m[1].matchAll(/<path d="([^"]+)"/g)].map(p=>p[1]);
      const points=d=>{const a=d.match(/-?\d+(?:\.\d+)?/g).map(Number);return Array.from({length:a.length/2},(_,j)=>a.slice(j*2,j*2+2));};
      const p=points(paths[0]),label=suffix+' '+family+' '+i;
      if(suffix==='Snicker'){
        assert.ok(p[0][0]>p[1][0]&&p.at(-1)[0]>p.at(-2)[0],label+' arms');
        const bends=[...paths[0].matchAll(/Q(-?[\d.]+) /g)].map(m=>+m[1]);
        assert.ok(Math.min(p[0][0],p.at(-1)[0])>=Math.max(...bends)+7.9,label+' height');
      }else if(suffix==='Tizzy'){
        assert.ok(p[0][0]<0&&p.at(-1)[0]>0,label+' axis');
        assert.ok(p.every((q,k)=>!k||q[0]>=p[k-1][0]),label+' progression '+paths[0]);
        assert.ok(Math.abs(p.at(-1)[1])>Math.abs(p[0][1])+7,label+' taper');
      }else{
        for(const d of paths.slice(1)){
          const q=points(d);
          assert.ok(q.every((v,k)=>v[0]>0&&(!k||v[0]>q[k-1][0])),label+' bolt');
        }
      }
    }
  }
});

test('Uproar bolts cross the actual filled silhouette on every seed',()=>{
  const numbers=d=>d.match(/-?\d+(?:\.\d+)?/g).map(Number);
  const inside=(q,poly)=>{
    let hit=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [x,y]=poly[i],[u,v]=poly[j];
      if((y>q[1])!==(v>q[1])&&q[0]<(u-x)*(q[1]-y)/(v-y)+x)hit=!hit;
    }
    return hit;
  };
  for(const family of ['Bramble','Bloom','Fable','Tizzy','Wobble'])for(let i=0;i<120;i++){
    const svg=art.render({family,prefix:'Brisk',suffix:'Uproar',seed:String(i)},catalog);
    for(const m of svg.matchAll(/<g data-adornment-radius="[^"]+"[^>]*>([\s\S]*?)<\/g>/g)){
      const paths=[...m[1].matchAll(/<path d="([^"]+)"/g)].map(p=>p[1]);
      const poly=[];
      let a;
      for(const [,cmd,args] of paths[0].matchAll(/([MC])([^MCZ]+)/g)){
        const n=numbers(args);
        if(cmd==='M'){a=n;poly.push(a);continue;}
        const b=n.slice(0,2),c=n.slice(2,4),d=n.slice(4,6);
        for(let j=1;j<=100;j++){
          const t=j/100,u=1-t;
          poly.push(a.map((x,k)=>u*u*u*x+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k]));
        }
        a=d;
      }
      for(const bolt of paths.slice(1)){
        const n=numbers(bolt),start=n.slice(0,2),end=n.slice(-2),label=family+' '+i+' '+bolt;
        assert.ok(inside(start,poly),label+' root inside');
        assert.ok(!inside(end,poly),label+' end outside');
        assert.ok(start[0]>0&&end[0]>start[0],label+' outward');
        const second=n.slice(2,4);
        assert.ok(inside(start.map((v,k)=>(v+second[k])/2),poly),label+' interior segment');
      }
    }
  }
});
