/* Semantic renderer v7. Family geometry drives suffix attachment; enum order has no visual meaning. */
(function (root) {
  'use strict';
  const traits =
    root.FunfectionTraits || (typeof require === 'function' ? require('./traits.js') : null);
  const config =
    root.FunfectionArtConfig || (typeof require === 'function' ? require('./config.js') : null);
  // Configuration and deterministic random streams.
  function iconScale(category, name) {
    const value = config.categories?.[category]?.[name] ?? config.iconScale;
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0)
      throw Error('Icon scale must be a positive finite number: ' + category + '/' + name);
    return value;
  }
  function hash(text) {
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  }
  function random(seed) {
    let a = hash(seed);
    return () => {
      a += 0x6d2b79f5;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // A shared hue offset preserves each prefix palette's internal relationships.
  // HSL rotation leaves saturation and lightness (including neutral colors) intact.
  function rotateHue(hex, degrees) {
    const rgb = hex
      .slice(1)
      .match(/../g)
      .map((c) => parseInt(c, 16) / 255);
    const max = Math.max(...rgb),
      min = Math.min(...rgb),
      delta = max - min;
    if (delta === 0) return hex;
    const lightness = (max + min) / 2;
    const saturation = delta / (1 - Math.abs(2 * lightness - 1));
    let hue =
      max === rgb[0]
        ? (rgb[1] - rgb[2]) / delta
        : max === rgb[1]
          ? (rgb[2] - rgb[0]) / delta + 2
          : (rgb[0] - rgb[1]) / delta + 4;
    hue = (((hue * 60 + degrees) % 360) + 360) % 360;
    const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
    const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1)),
      m = lightness - chroma / 2;
    const sector = Math.floor(hue / 60);
    const channels = [
      [chroma, x, 0],
      [x, chroma, 0],
      [0, chroma, x],
      [0, x, chroma],
      [x, 0, chroma],
      [chroma, 0, x],
    ][sector];
    return (
      '#' +
      channels
        .map((c) =>
          Math.round((c + m) * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  }
  function mixHex(a, b, t) {
    const channels = (hex) => hex.slice(1).match(/../g).map((c) => parseInt(c, 16));
    const from = channels(a), to = channels(b);
    return '#' + from.map((c, i) =>
      Math.round(c + (to[i] - c) * t).toString(16).padStart(2, '0')
    ).join('');
  }
  function relativeLuminance(color) {
    const [r, g, b] = color.slice(1).match(/../g).map(channel => {
      const value = parseInt(channel, 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function paletteFor(prefix, seed) {
    const [background, colors] = traits.prefixes[prefix];
    const hue = (random('palette:v1:' + prefix + ':' + seed)() * 2 - 1) * 12;
    return {
      hue,
      background: rotateHue(background, hue),
      colors: colors.split(' ').map((color) => rotateHue(color, hue)),
    };
  }
  // Slot selection and pose have their own stream, leaving body and gesture
  // geometry untouched. Jitter is in the landmark's local outward/tangent frame.
  // Profiles describe attachment behavior in the family's local landmark frame.
  // [minimum count, maximum count, outward offset, rotation multiplier,
  //  tangent jitter multiplier, slot selection, orientation offset, mirror mode]
  const suffixAttachmentProfiles = {
    neutral:    [1,2,0.65,1,1,'random',0,'free'],
    close:      [1,2,0.23,0.35,0.55,'random',90,'free'],
    concealed:  [1,1,-0.22,0.35,0.45,'random',0,'free'],
    radial:     [2,3,0.92,0.45,0.65,'spread',0,'outward'],
    diffuse:    [2,3,1.05,1.35,1.8,'spread',0,'free'],
    trailing:   [1,2,1.05,0.25,0.55,'cluster',0,'outward'],
    sequential: [2,3,0.78,0.35,0.65,'cluster',0,'outward'],
    grounded:   [1,2,0.48,0.4,0.65,'random',90,'free'],
    expressive: [1,2,0.78,0.65,0.85,'random',0,'outward'],
  };
  const suffixAttachmentKinds = {
    Nuzzle:'close', Mump:'close', Glimpse:'close', Flitter:'close',
    Lurk:'concealed',
    Kabloo:'radial', Crackle:'radial', Razzle:'radial', Klaxon:'radial',
    Uproar:'radial', Whomp:'radial', Xizzle:'radial', Rumpus:'radial',
    Mizzle:'diffuse', Sneezle:'diffuse', Tizzy:'diffuse', Fizzle:'diffuse',
    Vroom:'trailing', Zinger:'trailing', Bumble:'trailing', Yowl:'trailing',
    Whisper:'trailing', Vizzle:'trailing',
    Skitter:'sequential', Jounce:'sequential', Bouncer:'sequential', Hiccup:'sequential',
    Flump:'grounded', Plonk:'grounded', Thunk:'grounded', Doink:'grounded',
    Honk:'expressive', Chirp:'expressive', Jingle:'expressive', Yapper:'expressive',
    Quibble:'expressive', Babble:'expressive',
  };
  // Percent weights are token-specific where specified; related tokens inherit
  // a semantic distribution rather than being locked to a single profile.
  const suffixAttachmentWeights = {
    Nuzzle: [['close',75],['neutral',20],['concealed',5]],
    Kabloo: [['radial',70],['diffuse',20],['neutral',10]],
    Vroom: [['trailing',75],['sequential',15],['neutral',10]],
    Mizzle: [['diffuse',65],['radial',20],['neutral',15]],
    Lurk: [['concealed',80],['close',15],['neutral',5]],
  };
  const attachmentAlternatives = {
    close:'concealed', concealed:'close', radial:'diffuse', diffuse:'radial',
    trailing:'sequential', sequential:'trailing', grounded:'close',
    expressive:'radial',
  };
  // Sketch-driven motifs use +x for outward and preserve that axis when mirrored.
  const suffixReferenceRotation = {
    Sneezle: 12, Wiggle: 12, Giggle: 12, Whisper: 12,
    Bouncer: 5, Fizzle: 5, Bumble: 5, Crackle: 5,
    Flitter: 5, Glimpse: 5, Hiccup: 5, Mizzle: 5,
    Nuzzle: 5, Puffin: 5, Razzle: 5,
    Snicker: 5, Tizzy: 5, Uproar: 5, Vizzle: 5, Wobble: 5,
  };
  function suffixAttachmentDistribution(suffix) {
    const primary = suffixAttachmentKinds[suffix] || 'neutral';
    if (suffixAttachmentWeights[suffix]) return suffixAttachmentWeights[suffix].map(pair=>[...pair]);
    if (primary === 'neutral') return [['neutral',100]];
    return [[primary,70],[attachmentAlternatives[primary],15],['neutral',15]];
  }
  function suffixAttachmentProfile(suffix, seed) {
    // A separate stream means profile selection does not consume slot/pose RNG.
    const rng = random(JSON.stringify(['attachment-profile:v1',suffix,seed]));
    let roll = rng()*100;
    const distribution = suffixAttachmentDistribution(suffix);
    let name = distribution[distribution.length-1][0];
    for (const [candidate,weight] of distribution) {
      roll -= weight;
      if (roll < 0) {name=candidate;break;}
    }
    const [min,max,outward,rotation,tangent,selection,orientation,mirror] =
      suffixAttachmentProfiles[name];
    // One continuous affinity per specimen. Even the dominant behavior can
    // range from a mild tendency to its full authored profile.
    const strength = name === 'neutral' ? 0 : 0.6 + rng()*0.4;
    const blend = (neutral,target) => neutral + (target-neutral)*strength;
    return {name,min,max,strength,outward:blend(0.65,outward),
      rotation:blend(1,rotation),tangent:blend(1,tangent),selection,
      orientation:orientation*strength,mirror};
  }
  function adornmentPlacements(family, suffix, seed) {
    const rng = random('attachments:v1:' + family.name + ':' + suffix + ':' + seed);
    const profile = suffixAttachmentProfile(suffix, seed);
    const slots = [...family.attachments];
    for (let i = slots.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [slots[i], slots[j]] = [slots[j], slots[i]];
    }
    const count = Math.min(slots.length, profile.min + Math.floor(rng() * (profile.max-profile.min+1)));
    // Use actual specimen-space landmarks, including body transforms.
    const positions = new Map();
    const position = (slot) => {
      if (positions.has(slot.id)) return positions.get(slot.id);
      let x=0,y=0;
      const transforms=[...slot.transform.matchAll(/(translate|rotate|scale)\(([^)]*)\)/g)];
      for (const [,kind,args] of transforms.reverse()) {
        const [a,b]=args.trim().split(/[ ,]+/).map(Number);
        if(kind==='translate'){x+=a;y+=b??0;}
        else if(kind==='scale'){x*=a;y*=b??a;}
        else {const c=Math.cos(a*Math.PI/180),d=Math.sin(a*Math.PI/180);[x,y]=[x*c-y*d,x*d+y*c];}
      }
      const landmark = [x,y];
      positions.set(slot.id, landmark);
      return landmark;
    };
    const distance = (a,b) => {
      const p=position(a),q=position(b);
      return Math.hypot(p[0]-q[0],p[1]-q[1]);
    };
    const chosen=slots.splice(0,Math.min(1,count));
    while(chosen.length<count){
      if(profile.selection!=='random'){
        const score=(slot)=>Math.min(...chosen.map(other=>distance(slot,other)));
        slots.sort((a,b)=>profile.selection==='spread'?score(b)-score(a):score(a)-score(b));
      }
      chosen.push(slots.shift());
    }
    const referenceRotation = suffixReferenceRotation[suffix];
    return chosen.map((attachment) => {
      const turn = rng() * 2 - 1;
      return {
        attachment,
        profile: profile.name,
        strength: profile.strength,
        rotation: suffix === 'Lobber' ? (turn < 0 ? -1 : 1) * (42 + Math.abs(turn) * 43)
          : referenceRotation !== undefined
          ? turn * Math.min(referenceRotation, attachment.rotationRange)
          : ['Doodle', 'Jingle', 'Kabloo', 'Quibble'].includes(suffix) ? turn * 180
          : profile.orientation + turn * attachment.rotationRange * profile.rotation,
        outward: attachment.extent * (profile.outward + (rng() * 2 - 1) * attachment.jitter),
        tangent: attachment.extent * (rng() * 2 - 1) * attachment.jitter * profile.tangent,
        scale: 0.92 + rng() * 0.16,
        mirror: referenceRotation !== undefined || suffix === 'Lobber' ? 'outward' : profile.mirror,
      };
    });
  }
  // Mirroring uses a separate stream: it cannot perturb placement, scale, or crop.
  function mirroringParameters(seed) {
    const rng = random('mirror-frequency:v1:' + String(seed));
    return { frequency: 0.1 + rng() * 0.7 };
  }
  function mirrorFor(seed, category, name, index) {
    const rng = random(JSON.stringify(['mirror:v1', String(seed), category, name, index]));
    if (rng() >= mirroringParameters(seed).frequency) return { x: 1, y: 1 };
    const axis = Math.floor(rng() * 3);
    if (category === 'family' && (name === 'Icicle' ||
      (name === 'Fjord' && random('family:Fjord:' + seed)() >= 1 / 3)))
      return { x: axis === 1 ? 1 : -1, y: 1 };
    return { x: axis === 1 ? 1 : -1, y: axis === 0 ? 1 : -1 };
  }
  function mirrorTransform(seed, category, name, index) {
    const { x, y } = mirrorFor(seed, category, name, index);
    return `scale(${x} ${y})`;
  }
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c],
    );
  const fmt = (n) => Number(n.toFixed(2));
  function layer(seed, draw) {
    const rng = random(seed),
      bits = [];
    return { bits, rng, n: (a, b) => a + rng() * (b - a), draw };
  }
  // Shared SVG drawing primitives.
  function tools(bits) {
    const path = (d, fill = 'none', stroke = 'currentColor', w = 2, opacity = 1) =>
      bits.push(
        `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" opacity="${opacity}"/>`,
      );
    const circle = (x, y, r, fill = 'none', stroke = 'currentColor', w = 2, opacity = 1) =>
      bits.push(
        `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" opacity="${opacity}"/>`,
      );
    const line = (x, y, a, b, w = 2) =>
      path(`M${fmt(x)} ${fmt(y)}L${fmt(a)} ${fmt(b)}`, 'none', 'currentColor', w);
    const rect = (x, y, w, h, fill = 'currentColor', opacity = 1) =>
      bits.push(
        `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${fill}" opacity="${opacity}"/>`,
      );
    const star = (r = 30, points = 5, inner = 0.4) => {
      let d = '';
      for (let i = 0; i < points * 2; i++) {
        const a = (i * Math.PI) / points - Math.PI / 2,
          rr = i % 2 ? r * inner : r;
        d += (i ? 'L' : 'M') + fmt(Math.cos(a) * rr) + ' ' + fmt(Math.sin(a) * rr);
      }
      path(d + 'Z', 'currentColor', 'none');
    };
    const spiral = (r = 45, turns = 2, w = 2) => {
      let d = '';
      for (let i = 0; i <= 90; i++) {
        const t = i / 90,
          a = t * Math.PI * 2 * turns;
        d += (i ? 'L' : 'M') + fmt(Math.cos(a) * r * t) + ' ' + fmt(Math.sin(a) * r * t);
      }
      path(d, 'none', 'currentColor', w);
    };
    const leaf = (x, y, r) =>
      path(
        `M${x} ${y}q${r} ${-r * 1.8} ${r * 1.5} 0q${-r} ${r * 0.5} ${-r * 1.5} 0Z`,
        'currentColor',
        'none',
      );
    return { path, circle, line, rect, star, spiral, leaf };
  }
  // A compact, overlapping cluster whose pieces and arrangement are seed-driven.
  function jumbleGeometry(seed) {
    const rng = random('jumble-geometry:v1:' + seed);
    const kinds = ['circle', 'rectangle', 'triangle', 'diamond', 'pentagon', 'hexagon'];
    const count = 3 + Math.floor(rng() * 3),
      phase = rng() * Math.PI * 2;
    return Array.from({ length: count }, (_, index) => {
      const angle = phase + (index * Math.PI * 2) / count + (rng() - 0.5) * 0.45;
      const distance = 14 + rng() * 12;
      return {
        kind: kinds[Math.floor(rng() * kinds.length)],
        x: fmt(Math.cos(angle) * distance),
        y: fmt(Math.sin(angle) * distance),
        radius: fmt(15 + rng() * 8),
        aspect: fmt(0.65 + rng() * 0.55),
        rotation: fmt(rng() * 360),
        filled: rng() < 0.45,
      };
    });
  }
  // Family geometry: whole compositions and repeated silhouettes.
  // Illustrated families share a 50-unit radius. Landmarks are expressed
  // in the same local coordinates as the paths, before rotation and mirroring.
  function polar(angle, radius) {
    const radians = angle * Math.PI / 180;
    return [Math.cos(radians) * radius, Math.sin(radians) * radius];
  }

  function pointAt(angle, radius) {
    return polar(angle, radius).map(fmt).join(' ');
  }

  // Rollers sit in the gaps between teeth. Each engaged link straddles
  // one tooth. Work in plate coordinates after applying both mirror axes.
  function sprocketChain(wheels, mode, palette, prefix = null) {
    if (mode === 'bare') return '';
    const bits = [], { path, circle } = tools(bits);
    const [a,b] = wheels;
    const joint = (wheel, index) => {
      const [dx,dy] = polar(wheel.phase + (index+0.5)*wheel.step, wheel.radius);
      return [wheel.x+dx,wheel.y+dy];
    };
    const indexAt = (wheel, angle) => Math.round((angle-wheel.phase)/wheel.step-0.5);
    const points=[];
    const wrap = (wheel, start, count) => {
      for (let i=0;i<=count;i++) points.push(joint(wheel,start+i));
    };
    const run = (start,end,pitch) => {
      const dx=end[0]-start[0], dy=end[1]-start[1];
      const count=Math.max(1,Math.round(Math.hypot(dx,dy)/pitch));
      for (let i=1;i<count;i++) points.push([start[0]+i*dx/count,start[1]+i*dy/count]);
    };
    const pitch = wheel => 2*wheel.radius*Math.sin(wheel.step*Math.PI/360);
    if (mode === 'pair') {
      // Quantize the two external tangencies to the nearest roller on
      // each gear, then close both straight runs back onto those rollers.
      const dx=b.x-a.x, dy=b.y-a.y, heading=Math.atan2(dy,dx)*180/Math.PI;
      const tangent=Math.acos((a.radius-b.radius)/Math.hypot(dx,dy))*180/Math.PI;
      const a0=indexAt(a,heading+tangent), a1=indexAt(a,heading+360-tangent);
      const b0=indexAt(b,heading-tangent), b1=indexAt(b,heading+tangent);
      const straightPitch=(pitch(a)+pitch(b))/2;
      wrap(a,a0,a1-a0);
      run(points.at(-1),joint(b,b0),straightPitch);
      wrap(b,b0,b1-b0);
      run(points.at(-1),points[0],straightPitch);
      points.push(points[0]);
    } else {
      const count=Math.floor(180/a.step);
      const exit=(index,side) => {
        const [x,y]=joint(a,index);
        const [dx,dy]=polar(a.phase+(index+0.5)*a.step+side*90,1400);
        return [x+dx,y+dy];
      };
      const start=exit(0,-1), end=exit(count,1);
      points.push(start);
      run(start,joint(a,0),pitch(a));
      wrap(a,0,count);
      run(points.at(-1),end,pitch(a));
      points.push(end);
    }
    const ink=prefix === 'Static' ? '#101923' : mixHex(palette[0],'#000000',0.55), width=a.radius*0.073;
    bits.push(`<g data-chain="${mode}" stroke-linejoin="round">`);
    for (let i=1;i<points.length;i++) {
      const [x,y]=points[i-1], [u,v]=points[i];
      const [nx,ny]=polar(Math.atan2(v-y,u-x)*180/Math.PI+90,width);
      path(`M${x+nx} ${y+ny}L${u+nx} ${v+ny} ${u-nx} ${v-ny} ${x-nx} ${y-ny}Z`,palette[i%2],ink);
    }
    for (const [x,y] of points.slice(mode==='pair'?1:0)) circle(x,y,width*1.22,palette[1],ink);
    bits.push('</g>');
    return bits.join('');
  }

  // Round corners locally, retaining long stretches between narrow tips.
  function contour(points, softness = 0.42) {
    const between = (a,b,t) => a.map((v,i) => fmt(v+(b[i]-v)*t)).join(' ');
    return points.map((p,i) => {
      const before = points[(i+points.length-1)%points.length];
      const after = points[(i+1)%points.length];
      const t = typeof softness === 'function' ? softness(i) : softness;
      return (i ? 'L' : 'M') + between(p,before,t) + 'Q' + p.join(' ') + ' ' + between(p,after,t);
    }).join('') + 'Z';
  }

  function rotatePoint(angle, x, y) {
    const [c,s] = polar(angle,1);
    return [x*c-y*s, x*s+y*c];
  }

  function oriented(angle, group, anchor, draw) {
    const pin = (x,y) => anchor(...rotatePoint(angle,x,y));
    group(`rotate(${angle})`, () => draw(pin));
  }

  const svgPoint = point => point.map(fmt).join(' ');

  // Interpolate anatomical landmarks using the same tangent on both
  // sides of each point. Lower tension keeps angular outlines angular.
  function closedSplineSegments(points, tension) {
    const at = i => points[(i + points.length) % points.length];
    const control = (i, direction) => at(i).map((v, axis) =>
      v + direction * tension * (at(i + 1)[axis] - at(i - 1)[axis]));
    return points.map((point, i) => [point, control(i, 1), control(i + 1, -1), at(i + 1)]);
  }

  function closedSplinePath(segments) {
    return 'M' + svgPoint(segments[0][0]) +
      segments.map(segment => 'C' + segment.slice(1).map(svgPoint).join(' ')).join('') + 'Z';
  }

  function closedSpline(points, tension) {
    return closedSplinePath(closedSplineSegments(points, tension));
  }

  function rippleReflects(seed) {
    return random('ripple-reflection:v1:' + seed)() < 0.1;
  }

  function reflectingRipple({ angle, distance, shared }, { n, integer, group, anchor, path, circle, base, light, accent, ink }) {
    const count = integer(3,4), phase = n(0,Math.PI*2), outer = n(37,42), step = n(6.1,7.6);
    const wall = -distance;
    const waves = Array.from({length:count}, (_,i) => {
      const radius = outer - (count-1-i)*step;
      const ring = Array.from({length:96}, (_,j) => {
        const heading = -180 + j*360/96, a = heading*Math.PI/180;
        return polar(heading,radius*(1+0.037*Math.cos(3*a+phase)+0.032*Math.sin(2*a-phase)));
      });
      const left = ring.reduce((outer,p,i) => p[0]<ring[outer][0] ? i : outer,0);
      const points = [...ring.slice(left),...ring.slice(0,left+1)];
      const first = points.findIndex(([x])=>x>=wall);
      const last = points.findLastIndex(([x])=>x>=wall);
      if (first===0 || first===-1) return { points:ring, closed:true, echoes:[] };
      const contact = (inside,outside) => {
        const t = (wall-inside[0])/(outside[0]-inside[0]);
        return [wall,inside[1]+t*(outside[1]-inside[1])];
      };
      const top = contact(points[first],points[first-1]);
      const bottom = contact(points[last],points[last+1]);
      const echo = (hit,inside,outside,sign) => {
        const dx = inside[0]-outside[0], dy = outside[1]-inside[1];
        const length = sign<0 ? 13 : 8.5;
        const handle = length*0.29/Math.hypot(dx,dy);
        return [hit,[hit[0]+dx*handle,hit[1]+dy*handle],
          [wall+length*0.72,hit[1]+sign*length*0.53],
          [wall+length*0.77,hit[1]+sign*length]];
      };
      return {
        points:[top,...points.slice(first,last+1),bottom],
        closed:false,
        echoes:[echo(top,points[first],points[first-1],-1),echo(bottom,points[last],points[last+1],1)],
      };
    });
    oriented(angle,group,anchor,pin=>{
      if (!shared) {
        path(`M${fmt(wall)} -47L${fmt(wall)} 47`,'none',accent,2.5,0.77);
      }
      for (const [i,wave] of waves.entries()) {
        for (const [side,[hit,...controls]] of wave.echoes.entries()) {
          path('M'+svgPoint(hit)+'C'+controls.map(svgPoint).join(' '),'none',base,2.4,side?0.56:0.71);
        }
        const d = wave.closed ? closedSpline(wave.points,0.14) : 'M'+wave.points.map(svgPoint).join('L');
        path(d,'none',i===count-1?base:light,i===count-1?3.6:2.6);
      }
      circle(0,0,n(2.4,3.8),accent,ink,2.5);
      const outline = waves.at(-1).points;
      for (const fraction of [0.24,0.5,0.76]) pin(...outline[Math.floor(outline.length*fraction)]);
    });
    return waves.some(wave=>!wave.closed) ? 'one-sided waves' : 'closed rings';
  }

  const illustrated = {
    Zymic({n,integer,turn,base,light,accent,ink,path,anchor,group}) {
      const form=integer(0,2), r=n(13,15), tilt=n(-10,10), side=n(0,1)<.5?-1:1;
      // Avoid an upright dominant body centered over a symmetrical pair.
      const centers=form===0
        ? (n(0,1)<.5
          ? [[side*r*.48,15,r],[-side*r*.85,24,r*n(.72,.83)],[side*r*.60,35,r*n(.58,.70)]]
          : [[side*r*.63,30,r],[-side*r*.85,20,r*n(.72,.83)],[-side*r*.18,7,r*n(.58,.70)]])
        : form===1?[[0,32,r],[side*r*.22,8,r*n(.73,.86)]]
        : [[-side*r*.48,14,r],[side*r*.76,30,r*n(.72,.86)]];
      const blob=(x,y,s,aspect,jitter=.14)=>{
        const count=integer(6,9),phase=n(0,Math.PI*2);
        const pts=Array.from({length:count},(_,i)=>{
          const a=phase+i*Math.PI*2/count,rad=s*n(1-jitter,1+jitter);
          return [x+rad*Math.cos(a)*aspect,y+rad*Math.sin(a)/aspect];
        });
        let d='M'+pts[0].join(' ');
        for(let i=0;i<count;i++){
          const a=pts[(i+count-1)%count],b=pts[i],c=pts[(i+1)%count],e=pts[(i+2)%count];
          d+='C'+[b.map((v,k)=>v+(c[k]-a[k])*.14),c.map((v,k)=>v-(e[k]-b[k])*.14),c].map(p=>p.join(' ')).join(' ');
        }
        return d+'Z';
      };
      const bodies=centers.map(([x,y,s])=>({x,y,s,aspect:n(.91,1.13)}));
      const count=integer(2,4),trail=[];
      let radius=r*n(.32,.39);
      let ceiling=Math.min(...bodies.map(b=>b.y-1.22*b.s/b.aspect));
      let x=side*n(1,4);
      for(let i=0;i<count;i++){
        const aspect=n(.94,1.07),extent=1.15*radius/aspect;
        const y=ceiling-extent-n(4,6);
        x=(i%2===0?side:-side)*n(3,8)+n(-1.5,1.5);
        trail.push({x,y,s:radius,aspect});
        ceiling=y-extent;
        radius*=n(.60,.67);
      }
      // Uniform fit keeps the entire cluster and bubble trail in the specimen disk.
      const all=bodies.concat(trail);
      const minY=Math.min(...all.map(b=>b.y-1.25*b.s/b.aspect));
      const maxY=Math.max(...all.map(b=>b.y+1.25*b.s/b.aspect));
      const cy=(minY+maxY)/2;
      const scale=Math.min(1,48/Math.max(...all.map(b=>Math.hypot(b.x,b.y-cy)+1.28*b.s*Math.max(b.aspect,1/b.aspect))));
      const mapped=b=>({...b,x:b.x*scale,y:(b.y-cy)*scale,s:b.s*scale});
      group(`rotate(${tilt})`,()=>{
        for(let i=bodies.length-1;i>=0;i--){
          const {x,y,s,aspect}=mapped(bodies[i]);
          path(blob(x,y,s,aspect),i===0?light:accent,ink,2.2);
          if(i===0&&form===1)path(blob(x+.04*s,y,s*.48,n(.94,1.06),.08),base,ink,1.8);
          else if(n(0,1)<.85)path(`M${x-s*.44} ${y+s*.03} Q${x-s*.48} ${y-s*.35} ${x-s*.13} ${y-s*.49}`,'none',ink,1.9);
        }
        for(const [i,b] of trail.entries()){
          const {x,y,s,aspect}=mapped(b);
          path(blob(x,y,s,aspect,.06),i%2?accent:light,ink,Math.min(1.8,s*.45));
        }
      });
      const a=tilt*Math.PI/180;
      for(const body of bodies){const {x,y}=mapped(body);anchor(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a));}
      return ['asymmetric triangular cluster','stacked nested pair','diagonal pair'][form];
    },

    Zephyr({ n, integer, turn, base, light, anchor, group, path }) {
      const form = integer(0, 2);
      // Rotate the whole bundle independently of its stem and curl layout.
      const angle = [n(66, 103), n(-9, 9), n(-25, 25)][form] + turn * 180;
      const gap = n(7.2, 8.9);
      const radii = Array.from({length:3}, () => n(4.7, 7.2));
      const make = (i, x, end, side, departure, arrival, bend, curlAngle, sweep) => {
        const lane = (i - 1) * gap;
        const start = [x, lane + departure], join = [end, lane + arrival];
        const length = x - end, [dx,dy] = polar(curlAngle, length*0.25);
        const first = [x-length*0.34, lane+departure+bend], last = [join[0]+dx, join[1]+dy];
        const stem = Array.from({length:33}, (_,j) => {
          const t = j/32, u = 1-t;
          return start.map((v,k)=>v*u**3+3*first[k]*u*u*t+3*last[k]*u*t*t+join[k]*t**3);
        });
        const r = radii[i];
        const curl = Array.from({length:42}, (_,j) => {
          const t = (j+1)/42, a = t*sweep, radius = r*(1-0.46*t*t);
          const point = rotatePoint(curlAngle,-radius*Math.sin(a),side*(r-radius*Math.cos(a)));
          return point.map((v,k)=>v+join[k]);
        });
        return {start, first, last, join, curl, stem, points:stem.concat(curl)};
      };
      const clear = (a,b) => a.every(([x,y]) => b.every(([u,v]) => (x-u)**2+(y-v)**2 >= 3.8**2));
      const compact = form===2;
      let strokes;
      for (let attempt=0; attempt<90; attempt++) {
        const side = form===1 ? [-1,n(0,1)<0.5?-1:1,1] : [-1,1].map(v=>v*(n(0,1)<0.5?-1:1));
        const candidates = radii.map((_,i) => {
          const x = compact?n(13,19):n(24,33);
          const end = compact ? [n(-6,0),n(-16,-9),n(-9,-2)][i] : [n(-18,-8),n(-34,-20),n(-17,-7)][i];
          const direction = i===1&&form!==1 ? (n(0,1)<0.5?-1:1) : side[form===1?i:Number(i===2)];
          const departure = n(-3.4,3.4)+(i-1)*n(-2,2);
          const arrival = n(-2.5,2.5);
          return make(i,x,end,direction,departure,arrival,n(-4.6,4.6),n(-18,18),n(4.02,4.9));
        });
        if (clear(candidates[0].points,candidates[1].points)
            &&clear(candidates[0].points,candidates[2].points)
            &&clear(candidates[1].points,candidates[2].points)) {
          strokes = candidates;
          break;
        }
      }
      // Separate the middle curl by starting it farther upwind.
      if (!strokes) strokes = radii.map((_,i) => make(i,compact?16:28,
        (compact?[-3,-20,-4]:[-10,-29,-12])[i],i===0?-1:1,(i-1)*1.5,0,(i-1)*2.6,(i-1)*7,4.5));
      const points = strokes.flatMap(stroke=>stroke.points);
      const center = [0,1].map(i=>(Math.min(...points.map(p=>p[i]))+Math.max(...points.map(p=>p[i])))/2);
      const fit = p=>p.map((v,i)=>v-center[i]);
      const plot = p=>svgPoint(fit(p));
      oriented(angle,group,anchor,pin=>{
        for (const [i,stroke] of strokes.entries()) {
          path('M'+plot(stroke.start)+'C'+[stroke.first,stroke.last,stroke.join].map(plot).join(' ')
            +'L'+stroke.curl.map(plot).join('L'),'none',i===1?base:mixHex(base,light,0.27),n(2.2,3));
          pin(...fit(stroke.stem[8]));
        }
      });
      return ['upright staggered','long horizontal','compact'][form];
    },

    Xebec({n,integer,turn,base,light,accent,ink,path,anchor,group}) {
  const form=integer(0,2), w=n(38,43), bottom=31, tilt=n(-9,9);
  const masts=form===0?[[-19,n(29,40),n(20,27)],[12,n(58,66),n(30,38)]]:form===1?[[-17,n(54,64),n(19,25)],[23,n(62,72),n(23,30)]]:[[-25,n(39,48),n(17,23)],[0,n(62,70),n(29,34)],[25,n(42,51),n(17,23)]];
  const points=[];
  const triangular=masts.map(()=>n(0,1)<.45);
  group(`rotate(${tilt})`,()=>{
   const order=form===2?[0,2,1]:[0,1];
   for(const i of order){const [x,h,s]=masts[i], top=bottom-h, low=bottom-n(11,17), l=x-s/2,r=x+s/2, bulge=n(1,4), skew=n(-3,3);
    path(`M${x} ${bottom+2} L${x+skew} ${top-5}`,'none',ink,2.5);
    if(triangular[i]){const sign=i===0?1:-1, width=Math.min(s*.78,masts.length===3?21:27), mid=(top+low)/2;path(`M${x+skew} ${top} Q${x+sign*width*.48} ${mid-8} ${x+sign*width} ${mid} Q${x+sign*width*.45} ${mid+8} ${x} ${low}Z`,i===1?light:accent,ink,2.1);points.push([x+sign*width*.3,mid]);}
    else {path(`M${l+skew} ${top} Q${x} ${top+n(-2,4)} ${r+skew} ${top+n(-2,2)} Q${r+bulge} ${(top+low)/2} ${r-1} ${low} Q${x} ${low+n(-2,4)} ${l+1} ${low} Q${l-bulge} ${(top+low)/2} ${l+skew} ${top}Z`,i===1?light:accent,ink,2.2);
      if(i===1&&form!==1){const count=integer(1,4);for(let j=0;j<count;j++){if(form===2){let v=top+6+j*4;path(`M${l+5} ${v} Q${x} ${v+n(-2,2)} ${r-5} ${v}`,'none',base,1.8);}else{let u=x+3+j*3;path(`M${u} ${top+6} Q${u+2} ${(top+low)/2} ${u+1} ${low-7}`,'none',base,1.8);}}}
      if(n(0,1)<.7)path(`M${x} ${low} L${x+skew*.4} ${top+(low-top)*.38}`,'none',ink,1.8);points.push([x-4,(top+low)/2]);}
   }
   path(`M${-w} ${bottom-5} Q${-w*.48} ${bottom+8} ${w} ${bottom-7} Q${w*.67} ${bottom+5} ${w*.16} ${bottom+8} Q${-w*.64} ${bottom+10} ${-w} ${bottom-5}Z`,base,ink,2.3);
  }); const a=tilt*Math.PI/180;for(const [x,y] of points)anchor(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a));
  return triangular.map(v=>v?'T':'Q').join('');
 },

    Wobble({ seed, n, integer, base, light, accent, ink, path, anchor, group }) {
      const form = integer(0, 2), baseWidth = n(19, 24);
      const rimWidth = baseWidth * [n(0.72, 0.90), n(0.68, 0.84), n(0.56, 0.76)][form];
      const height = baseWidth * [n(2.8, 3.4), n(1.9, 2.3), n(2.3, 2.8)][form];
      const top = -height / 2, bottom = height / 2;
      const lip = rimWidth * n(0.26, 0.48), foot = baseWidth * n(0.19, 0.28);
      const tilt = [n(-28, -12), n(-6, 6), n(13, 28)][form];
      const sides = random('wobble:side-profile:' + seed);
      const inwardSide = sides() < 0.125 ? (sides() < 0.5 ? -1 : 1) : 0;
      const middle = (baseWidth + rimWidth) / 2;
      const sideControl = side => side * (middle + baseWidth *
        (side === inwardSide ? -(0.09 + sides() * 0.12) : 0.22 + sides() * 0.14));
      const left = sideControl(-1), right = sideControl(1);
      const drop = foot * 1.3, tangent = drop / bottom;
      const shell = `M${-rimWidth} ${top} Q${left} 0 ${-baseWidth} ${bottom}`
        + `C${-baseWidth + (-baseWidth-left)*tangent} ${bottom+drop} `
        + `${baseWidth + (baseWidth-right)*tangent} ${bottom+drop} ${baseWidth} ${bottom}`
        + `Q${right} 0 ${rimWidth} ${top}Z`;
      oriented(tilt, group, anchor, pin => {
        path(shell, light, ink, 2.6);
        path(`M${-rimWidth} ${top} C${-rimWidth*0.87} ${top-lip*1.3} `
          + `${rimWidth*0.77} ${top-lip*1.1} ${rimWidth} ${top} C${rimWidth*0.84} ${top+lip*1.08} `
          + `${-rimWidth*0.85} ${top+lip*1.35} ${-rimWidth} ${top}Z`, accent, ink, 2.6);
        for (const side of (form === 0 ? [1] : [-1, 1])) {
          const count = integer(2, 3), control = side === -1 ? left : right;
          const point = (y, offset) => {
            const t = (y - top) / height, u = 1 - t;
            const x = side * (u*u*rimWidth + t*t*baseWidth + offset) + 2*u*t*control;
            return svgPoint([x, y]);
          };
          for (let i = 0; i < count; i++) {
            const offset = 5 + i * 4, y = -side * height * 0.17 - i * 5, length = n(8, 19);
            path('M' + point(y-length/2, offset) + 'Q' + point(y, offset+n(1, 3))
              + ' ' + point(y+length/2, offset+n(-1, 1)), 'none', base, 2.5);
          }
        }
        pin(-baseWidth*0.65, 5);
        pin(baseWidth*0.65, 8);
        pin(0, top);
      });
      return ['narrow leaning', 'squat flared', 'tapered leaning'][form];
    },

    Drizzle({ n, integer, turn, base, light, ink, anchor, group, path }) {
      const form = integer(0, 2);
      const droplets = form === 2;
      // Sample a bounded Poisson count; the field stays denser for fine rain.
      const mean = [16, 13, 11][form];
      let product = n(0, 1), count = 0;
      while (product > Math.exp(-mean) && count < 22) {
        count++;
        product *= n(0, 1);
      }
      count = Math.max(droplets ? 7 : 8, Math.min(droplets ? 15 : 22, count));
      const tilt = turn * 17 + n(-9, 9);
      const marks = [];
      // Pack the long marks first. A convex control hull gives each mark a
      // conservative exclusion box including its stroke and local drift.
      const lengths = Array.from({ length: count }, () => {
        const roll = n(0, 1);
        if (form === 0) return 4 + 31 * roll ** 2.4;
        if (form === 1) return 6 + 35 * roll ** 0.9;
        return 6 + 24 * roll ** 1.8;
      }).sort((a, b) => b - a);
      for (const length of lengths) {
        for (let attempt = 0; attempt < 240; attempt++) {
          const h = attempt < 100 ? length : Math.max(4, length * 0.6);
          const w = droplets ? n(1.1, 2.5) : 0;
          const drift = h * n(-0.19, 0.19);
          const bow = h * n(-0.11, 0.11) * (form === 1 ? 0.55 : 1);
          const x = n(-30, 30), y = n(-43 + h / 2, 43 - h / 2);
          const top = [x - drift / 2, y - h / 2];
          const bottom = [x + drift / 2, y + h / 2];
          const left = Math.min(top[0], bottom[0], x + bow - w * 1.4, x - bow * 0.6) - 1;
          const right = Math.max(top[0], bottom[0], x + bow + w * 1.4, x - bow * 0.6) + 1;
          const box = [left, top[1] - 1, right, bottom[1] + 1];
          if (Math.hypot(Math.max(Math.abs(left), Math.abs(right)), Math.abs(y) + h / 2) > 47)
            continue;
          if (marks.some(({ box: b }) =>
            box[0] < b[2] + 2.6 && box[2] > b[0] - 2.6 &&
            box[1] < b[3] + 3 && box[3] > b[1] - 3
          )) continue;
          marks.push({ top, bottom, x, y, h, bow, w, box, bend: n(-0.14, 0.14) });
          break;
        }
      }
      group(`rotate(${tilt})`, () => {
        for (const { top, bottom, x, y, h, bow, w, bend } of marks) {
          const middle = x + bow;
          const up = y - h * 0.24, down = y + h * 0.27;
          if (!droplets) {
            path('M' + svgPoint(top) + 'C'
              + [[middle, up], [x - bow * 0.6, down], bottom].map(svgPoint).join(' '),
              'none', base, 2);
            continue;
          }
          // Both sides follow the same vertical progression and centerline.
          // Positive widths keep their Bézier curves ordered across the drop.
          const swell = y + h * bend;
          const flank = (side, width) => [
            top, [middle + side * width * 0.85, up],
            [middle + side * width * 0.52, swell - h * 0.12],
            [middle + side * width * 0.58, swell],
            [middle + side * width * 0.64, swell + h * 0.12],
            [middle + side * width * 1.2, y + h * 0.38], bottom,
          ];
          const [start, ...right] = flank(1, w * n(0.65, 1.15));
          const [, ...left] = flank(-1, w * n(0.65, 1.15)).reverse();
          const cubicPair = nodes => 'C' + nodes.map(svgPoint).join(' ');
          path('M' + svgPoint(start) + cubicPair(right) + cubicPair(left) + 'Z', light, ink, 2);
        }
        const selected = [];
        for (const angle of [-90, -20, 90, 160]) {
          const axis = polar(angle, 1);
          const projected = (point) => point[0] * axis[0] + point[1] * axis[1];
          const tip = marks.flatMap(({ top, bottom }) => [top, bottom])
            .reduce((outer, point) => projected(point) > projected(outer) ? point : outer);
          if (selected.some(point => Math.hypot(point[0] - tip[0], point[1] - tip[1]) < 16))
            continue;
          selected.push(tip);
          anchor(...rotatePoint(tilt, ...tip), angle + tilt);
        }
      });
      return ['scattered strokes', 'long streaks', 'outlined droplets'][form];
    },
    Ember({ n, integer, turn, base, light, ink, anchor, group, path }) {
      const form=integer(0,2), count=integer(8,10), phase=n(0,360);
      const width=n(28,35), height=n(35,43), lean=n(-5,5), taper=n(-0.12,0.12);
      const shell=Array.from({length:count},(_,i)=>{
        const a=phase+360*i/count+n(-8,8), [x,y]=polar(a,1);
        const r=1+0.09*polar(2*a+phase,1)[0]+0.06*polar(3*a-phase,1)[1];
        return [x*width*r*(1+taper*y)+lean*y,y*height*r];
      });
      // A single radial contour, with independent lobes and neck depths.
      const lobes=form===0?2:form===1?3:integer(2,3);
      const axis=n(-105,-65), depth=n(0.40,0.60), offset=[n(-4,1),n(-3,3)];
      const peaks=Array.from({length:lobes},(_,i)=>({
        a:axis+i*360/lobes+n(-13,13), r:n(16,23), spread:n(0.55,0.85)
      }));
      const steps=36, stretch=form===0?n(1.05,1.22):n(0.92,1.07);
      const core=Array.from({length:steps},(_,i)=>{
        const a=i*360/steps;
        const r=Math.max(...peaks.map(p=>p.r*(depth+(1-depth)*Math.exp(-Math.pow((1-polar(a-p.a,1)[0])/p.spread,2)*4))));
        const [x,y]=polar(a,r);
        return [offset[0]+x*n(0.98,1.02),offset[1]+y*stretch];
      });
      const nearest=(pts,a)=>pts.reduce((best,p)=>polar(a-Math.atan2(p[1],p[0])*180/Math.PI,1)[0]>polar(a-Math.atan2(best[1],best[0])*180/Math.PI,1)[0]?p:best);
      oriented(turn*20+(form===0?n(10,24):n(-9,9)),group,anchor,pin=>{
        path(closedSpline(shell,form===1?0.075:0.18),light,mixHex(base,ink,0.32),2.5);
        if(form===2){
          const a=n(-15,5), b=a+n(35,48);
          for(const angle of [a,b]){
            const start=nearest(core,angle), end=nearest(shell,angle);
            const dx=end[0]-start[0],dy=end[1]-start[1], bend=n(2,5);
            path('M'+svgPoint(start)+'C'+svgPoint([start[0]+dx*0.33,start[1]+dy*0.33+bend])+' '+svgPoint([start[0]+dx*0.67,start[1]+dy*0.67+bend])+' '+svgPoint(end),'none',ink,2);
          }
        }
        path(closedSpline(core,0.16),base,ink,4);
        for(const a of [90,180,270,...(form===2?[]:[0])])pin(...nearest(shell,a));
      });
      return ['bilobed core','three-pronged core','paired connectors'][form];
    },
    Glimmer({ n, integer, turn, light, ink, base, accent, anchor, group, path, circle }) {
      const form = integer(0, 2);
      const tilt = [0, 23, 43][form] + turn * 10;
      const bearings = [n(-6, 6), n(79, 101), n(173, 189), n(261, 279)];
      const lengths = bearings.map(() => n(30, form === 0 ? 43 : 37));
      const neck = n(6.7, 9.1);
      const rays = bearings.map((angle, i) => {
        const next = bearings[i + 1] ?? bearings[0] + 360;
        const valleyAngle = (angle + next) / 2;
        const tipAngle = angle + n(-6, 6);
        const radius = lengths[i];
        return {
          tip: polar(tipAngle, radius),
          tipTangent: polar(tipAngle + 90, n(0.55, 0.8)),
          angle: tipAngle,
          radius,
          valley: polar(valleyAngle, neck * n(0.88, 1.1)),
          valleyTangent: polar(valleyAngle + 90, n(2.7, 4.3)),
        };
      });
      const shifted = (point, vec, factor) => point.map((v, i) => v + vec[i] * factor);
      let outline = 'M' + svgPoint(rays[0].tip);
      rays.forEach((ray, i) => {
        const next = rays[(i + 1) % rays.length];
        const shaft = (r, side) => shifted(polar(r.angle, r.radius * n(0.44, 0.58)),
          polar(r.angle + 90, n(0.8, 1.65)), side);
        const outShaft = shaft(ray, 1), inShaft = shaft(next, -1);
        const outAxis = polar(ray.angle, ray.radius * 0.17);
        const inAxis = polar(next.angle, next.radius * 0.17);
        // Share tangents across the shafts and the concave valleys.
        const segments = [
          [shifted(ray.tip, ray.tipTangent, 1), shifted(outShaft, outAxis, 1), outShaft],
          [shifted(outShaft, outAxis, -1), shifted(ray.valley, ray.valleyTangent, -1), ray.valley],
          [shifted(ray.valley, ray.valleyTangent, 1), shifted(inShaft, inAxis, -1), inShaft],
          [shifted(inShaft, inAxis, 1), shifted(next.tip, next.tipTangent, -1), next.tip],
        ];
        // Store both outer flanks from tip to shaft so their offset tracks
        // start at the same tip. The incoming flank reverses winding.
        ray.outgoing = [ray.tip, ...segments[0]];
        next.incoming = [next.tip, ...segments[3].slice(0, 2).reverse(), inShaft];
        ray.valleyFlanks = [
          [ray.valley, ...segments[1].slice(0, 2).reverse(), outShaft],
          [ray.valley, ...segments[2]],
        ];
        outline += segments.map(points => 'C' + points.map(svgPoint).join(' ')).join('');
      });
      oriented(tilt, group, anchor, pin => {
        path(outline + 'Z', light, ink, 2.5);
        if (n(0, 1) < 0.47) circle(0, 0, n(1.6, 2.55), base, ink, 2);
        else path(contour([[0, -2.7], [2.1, 0], [0, 2.7], [-2.1, 0]], 0.24), base, ink, 2);
        // Favor the reference's accent near its matching pose, then
        // distribute the other mark types independently around the rays.
        const styles = [form, form, (form + integer(1, 2)) % 3, integer(0, 2)];
        for (let i = styles.length - 1; i > 0; i--) {
          const j = integer(0, i);
          [styles[i], styles[j]] = [styles[j], styles[i]];
        }
        const track = (flank, gap, side, start, end, checkBend = false) => {
          const [a, b, c, d] = flank;
          const points = [];
          for (let i = 0; i <= 24; i++) {
            // Extra samples near the tip resolve the tight turn of a hook.
            const progress = (i / 24) ** 2;
            const t = start + (end - start) * progress, u = 1 - t;
            const point = a.map((v, axis) =>
              u ** 3 * v + 3 * u ** 2 * t * b[axis] + 3 * u * t ** 2 * c[axis] + t ** 3 * d[axis]);
            const [dx, dy] = a.map((v, axis) =>
              u ** 2 * (b[axis] - v) + 2 * u * t * (c[axis] - b[axis]) + t ** 2 * (d[axis] - c[axis]));
            const speed = Math.hypot(dx, dy);
            if (checkBend) {
              const [ddx, ddy] = a.map((v, axis) => 2 * (
                u * (c[axis] - 2 * b[axis] + v) + t * (d[axis] - 2 * c[axis] + b[axis])));
              // A concave offset folds over when its gap reaches the
              // local radius of curvature. Keep space before that limit.
              if (1.2 * gap * side * (dy * ddx - dx * ddy) >= 3 * speed ** 3)
                return null;
            }
            points.push(shifted(point, [dy, -dx], gap * side / speed));
          }
          return points;
        };
        const stroke = points => path('M' + points.map(svgPoint).join('L'), 'none', base, 2);
        const joinTracks = (incoming, outgoing) => [...incoming.slice(1).reverse(), ...outgoing];
        // Sweep a single open valley when it has enough room for an offset.
        // It takes the place of one of the four outer marks.
        let sweepIndex = -1, sweep;
        if (n(0, 1) < [0.75, 0.6, 0.5][form]) {
          const first = integer(0, rays.length - 1);
          for (let i = 0; i < rays.length; i++) {
            const index = (first + i) % rays.length;
            const [before, after] = rays[index].valleyFlanks;
            const gap = n(3.15, 3.65);
            const incoming = track(before, gap, -1, 0, n(0.46, 0.7), true);
            const outgoing = track(after, gap, 1, 0, n(0.46, 0.7), true);
            if (incoming && outgoing) {
              sweepIndex = index;
              sweep = joinTracks(incoming, outgoing);
              break;
            }
          }
        }
        rays.forEach((ray, i) => {
          if (i === sweepIndex) {
            stroke(sweep);
            return;
          }
          const style = styles[i];
          if (style === 0) {
            const gap = n(3.9, 5.6);
            const side = n(0, 1) < 0.5 ? -1 : 1;
            const flank = side === 1 ? ray.outgoing : ray.incoming;
            stroke(track(flank, gap, side, n(0.14, 0.34), n(0.78, 0.98)));
          } else if (style === 1) {
            const gap = n(4.1, 5.4);
            const long = n(0.37, 0.65), short = n(0.015, 0.2);
            const longerIncoming = n(0, 1) < 0.5;
            const incoming = track(ray.incoming, gap, -1, 0, longerIncoming ? long : short);
            const outgoing = track(ray.outgoing, gap, 1, 0, longerIncoming ? short : long);
            stroke(joinTracks(incoming, outgoing));
          } else {
            const [x, y] = polar(ray.angle, ray.radius + n(4.6, Math.min(5.8, 48 - ray.radius)));
            if (n(0, 1) < 0.6) circle(x, y, n(1.25, 1.75), accent, 'none');
            else {
              const half = polar(ray.angle + n(-38, 38), n(1.1, 1.7));
              path('M' + svgPoint(shifted([x, y], half, -1)) + 'L' + svgPoint(shifted([x, y], half, 1)),
                'none', accent, 2);
            }
          }
          // A close suffix has room on the open side of each root.
          pin(...ray.valley);
        });
      });
      return ['upright cross', 'skewed cross', 'diagonal X'][form];
    },
    Hyrax({ n, integer, turn, base, light, ink, anchor, group, path }) {
      const form=integer(0,2);
      const w=n(...[[30,37],[25,33],[34,41]][form]), h=n(...[[22,30],[32,40],[22,29]][form]);
      const brow=n(0.38,0.72), muzzle=n(0.87,1.02), nose=n(0.02,0.30), jaw=n(0.45,0.78);
      const cheek=n(0.65,0.93), crown=n(-0.25,0.15), lean=n(-0.14,0.14);
      const p=(x,y)=>[x*w+y*h*lean,y*h];
      const head=[p(-n(0.88,1),n(0.25,0.65)),p(-n(0.84,0.98),-n(0.35,0.65)),
        p(-n(0.38,0.68),-n(0.77,0.97)),p(crown,-1),p(brow,-n(0.60,0.87)),
        p(muzzle,-n(0.12,0.42)),p(muzzle,nose),p(cheek,n(0.46,0.65)),
        p(jaw,n(0.69,0.92)),p(n(-0.10,0.23),n(0.88,1)),p(-n(0.38,0.68),n(0.75,0.97)),
        p(-n(0.74,0.91),n(0.53,0.82))];
      const eye=p(n(0.20,0.43),-n(0.35,0.57)), ew=n(2.7,4.2),eh=ew*(form===0?n(0.55,0.85):n(1.05,1.45));
      const start=p(n(-0.24,-0.03),n(0.10,0.22));
      const end=form!==0||n(0,1)<0.24?head[6]:[head[6][0]-n(6,9),head[6][1]-2];
      const bend=[(start[0]+end[0])/2,Math.max(start[1],end[1])+n(4,8)];
      const lip=t=>start.map((v,i)=>(1-t)**2*v+2*(1-t)*t*bend[i]+t*t*end[i]);
      const t=n(0.36,0.58), half=n(0.045,0.075),left=lip(t-half),right=lip(t+half);
      const tip=[(left[0]+right[0])/2,Math.max(left[1],right[1])+n(4,6)];
      oriented((form===2?n(23,40):n(-6,6))+turn*9,group,anchor,pin=>{
        path(closedSpline(head,0.15),light,ink,4);
        const [x,y]=eye;
        path(contour([[x-ew,y],[x-ew*0.1,y-eh],[x+ew,y-eh*0.1],[x+ew*0.35,y+eh]],0.35),base,ink,2);
        path('M'+svgPoint(left)+'Q'+svgPoint([left[0]+0.6,tip[1]-0.8])+' '+svgPoint(tip)+'Q'+svgPoint([right[0],tip[1]-2])+' '+svgPoint(right),'none',ink,2);
        path('M'+svgPoint(start)+'Q'+svgPoint(bend)+' '+svgPoint(end),'none',ink,2.5);
        for(const i of [0,2,4,9])pin(...head[i]);
      });
      return ['squat head','tall head','elongated profile'][form];
    },
    Ibex({ n, integer, turn, light, base, ink, anchor, group, path }) {
      // Integrate a continuously varying heading along an arc-length sampled spine.
      const length = n(65, 125), sweep = n(12, 295), bias = n(0.65, 2);
      const handed = integer(0, 1) ? 1 : -1;
      const reversal = n(0, 1) < 0.2 ? n(0, 0.95) : 0;
      const rootWidth = n(8, 13), taper = n(0.75, 1.5);
      const swell = n(0, 0.35), cap = n(1.7, 2.6);
      const steps = 120;
      const heading = t => handed * sweep * Math.PI / 180 *
        (t ** bias - reversal * Math.sin(Math.PI * t) / Math.PI);
      const spine = [[0, 0]];
      for (let i = 1; i <= steps; i++) {
        const h = heading((i - 0.5) / steps), p = spine[i - 1];
        spine.push([p[0] + Math.cos(h) * length / steps,
          p[1] + Math.sin(h) * length / steps]);
      }
      const station = t => {
        const f = t * steps, i = Math.min(steps - 1, Math.floor(f)), u = f - i;
        const p = spine[i].map((v, j) => v + (spine[i + 1][j] - v) * u);
        const h = heading(t);
        const tangent = [Math.cos(h), Math.sin(h)], normal = [-tangent[1], tangent[0]];
        // Limit thickness in sharply bent sections to prevent local offset cusps.
        const lo = Math.max(0, t - 0.005), hi = Math.min(1, t + 0.005);
        const curvature = Math.abs(heading(hi) - heading(lo)) / ((hi - lo) * length);
        const width = Math.min(rootWidth * (1 - t) ** taper *
          (1 + swell * Math.sin(Math.PI * t)) + cap * t ** 3,
          0.82 / Math.max(curvature, 0.00001));
        return { p, tangent, normal, width };
      };
      const at = (t, across, along = 0) => {
        const { p, tangent, normal, width } = station(t);
        return p.map((v, i) => v + normal[i] * width * across + tangent[i] * along);
      };
      const samples = Array.from({ length: steps + 1 }, (_, i) => i / steps);
      const near = samples.map(t => at(t, -1));
      const far = samples.slice().reverse().map(t => at(t, 1));
      const count = integer(4, 8);
      const teeth = Array.from({ length: count }, (_, i) =>
        at(0, 1 - 2 * (i + n(0.35, 0.85)) / count, -n(1, 6) * (i % 2 ? 0.2 : 1)));
      const tipWidth = station(1).width;
      const capCurve = [at(1, -1, tipWidth * 1.32), at(1, 1, tipWidth * 1.32), far[0]];
      const outline = [...near, ...capCurve, ...far, ...teeth];
      const middle = [0, 1].map(j => (Math.min(...outline.map(p => p[j])) +
        Math.max(...outline.map(p => p[j]))) / 2);
      // Preserve the previous family footprint even for exceptionally long horns.
      const extent = Math.max(...outline.map(p => Math.hypot(p[0] - middle[0], p[1] - middle[1])));
      const scale = Math.min(1, 46 / extent);
      const local = p => p.map((v, j) => (v - middle[j]) * scale);
      const point = p => svgPoint(local(p));
      oriented(n(-180, 180), group, anchor, pin => {
        path('M' + near.map(point).join('L') + 'C' + capCurve.map(point).join(' ')
          + 'L' + [...far.slice(1), ...teeth].map(point).join('L') + 'Z', light, ink, 3);
        const ridges = Math.max(3, Math.min(9, Math.floor(length / 15 + n(-1, 2))));
        const spacing = n(0.8, 1.8);
        for (let i = 0; i < ridges; i++) {
          const t = 0.10 + 0.78 * (1 - (1 - (i + 0.4) / ridges) ** spacing);
          const side = integer(0, 1) ? 1 : -1;
          const end = -side * (n(0, 1) < 0.43 ? n(0.15, 0.65) : 0.88);
          const a = at(t, side * 0.88), c = at(t, end);
          const b = at(t, (side * 0.88 + end) / 2, -station(t).width * n(0.2, 0.65));
          path(`M${point(a)}Q${point(b)} ${point(c)}`, 'none', mixHex(base, ink, 0.7), 2);
        }
        for (const t of [0.12, 0.44, 0.68]) pin(...local(at(t, -handed)));
      });
      return 'procedural horn';
    },
    Jowl({ n, integer, turn, base, light, anchor, group, path }) {
      const form = integer(0, 2);
      const half = n(16, 20) * (form === 2 ? 0.83 : 1);
      const rise = [n(17, 24), n(39, 48), n(12, 19)][form];
      const broader = n(0, 1) < 0.5 ? -1 : 1;
      const stems = [-1, 1].map(side => {
        const x = side * (half + n(-2, 2)), floor = n(14, 24);
        const top = n(-30, -22) + (form === 2 ? 7 : 0);
        const lobeY = Math.max(top + 13, floor - n(12, 24));
        const rake = n(0.5, 3.5);
        return {
          side, x, top, lobeY, floor, rake,
          spread: n(18, 23) * (side === broader ? 1 : 0.77),
          lip: n(3.8, 7),
          droop: n(8, 15),
        };
      });
      const [left, right] = stems;
      const apex = [n(-4, 4), (left.floor + right.floor) / 2 - rise];
      const weight = n(2.3, 3.2);
      oriented(turn * 16, group, anchor, pin => {
        for (const { side, x, top, lobeY, floor, rake, spread, lip, droop } of stems) {
          const foot = [x + side * 2, floor + n(4, 8)];
          const join = [x + side * 1.5, lobeY];
          const lowerTangent = [join[0] - side * 0.65, lobeY + 6];
          const belly = [x + side * spread * 0.65, lobeY + droop];
          const opening = [x + side * (rake + lip), top - n(-1, 5)];
          const edge = x + side * spread;
          // The lobe and the lower stem use the same handle at their join.
          // The lobe travels toward the join while the stem travels away.
          path(`M${svgPoint([x + side * rake, top])}C${svgPoint([x + side * (rake + 1), top + 8])} `
            + `${svgPoint([join[0] + side * 0.65, lobeY - 6])} ${svgPoint(join)}`
            + `C${svgPoint(lowerTangent)} ${svgPoint([x, floor - 7])} ${x} ${floor}`
            + `Q${svgPoint([x, floor + 4])} ${svgPoint(foot)}`, 'none', base, weight);
          path(`M${svgPoint(opening)}C${svgPoint([edge - side * 2, top + 8])} `
            + `${svgPoint([edge + side * 5, belly[1]])} ${svgPoint(belly)}`
            + `C${svgPoint([belly[0] - side * 6, belly[1]])} ${svgPoint(lowerTangent)} ${svgPoint(join)}`,
            'none', base, weight);
          pin(...belly);
        }
        path(`M${left.x} ${left.floor}C${left.x + 7} ${apex[1] + 6} `
          + `${apex[0] - 8} ${apex[1]} ${svgPoint(apex)}`
          + `C${apex[0] + 8} ${apex[1]} ${right.x - 7} ${apex[1] + 6} ${right.x} ${right.floor}`,
          'none', light, weight);
        pin(...apex);
      });
      return ['low arch', 'high arch', 'compact hooks'][form];
    },
    Jumble({ n, integer, turn, light, base, accent, ink, anchor, group, path, circle }) {
      const layout = integer(0, 2);
      const count = integer(3, 4);
      const kinds = ['disk', 'triangle', 'quadrilateral', 'pentagon', 'hexagon'];
      // Shuffle one shape pool for every layout. No token shape belongs
      // exclusively to a row, cluster, or loose arrangement.
      for (let i = kinds.length - 1; i > 0; i--) {
        const j = integer(0, i);
        [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
      }
      const pieces = kinds.slice(0, count).map((kind, i) => {
        const r = layout === 1
          ? (i === 0 ? n(25, 28) : n(8, 11.8))
          : (i === 0 ? n(16, 22) : n(9, 16));
        const angle = n(-62, 62), aspect = n(0.7, 1);
        const sides = { triangle: 3, pentagon: 5, hexagon: 6 };
        let points = [];
        if (kind === 'quadrilateral') {
          const inset = n(0.37, 0.66);
          points = [[-0.89, -inset], [0.74, -inset - 0.1], [0.88, inset], [-0.76, inset]]
            .map(([x, y]) => rotatePoint(angle, x * r, y * r));
        } else if (sides[kind]) {
          points = Array.from({ length: sides[kind] }, (_, j) => {
            const [x, y] = polar(-90 + j * 360 / sides[kind], r);
            return rotatePoint(angle, x * aspect, y);
          });
        }
        return { kind, r, points, at: [0, 0] };
      });
      // A detached rod can replace the smallest item in either open layout.
      if (layout !== 0 && n(0, 1) < 0.42) {
        const rod = pieces.at(-1);
        rod.kind = 'rod';
        rod.points = [];
        rod.ends = [-1, 1].map(sign => polar(turn * 28 + 14, sign * rod.r * 0.77));
        rod.node = rod.r * 0.23;
      }
      const translate = (a, b) => a.map((v, i) => v + b[i]);
      const reach = (piece, heading) => {
        if (piece.kind === 'disk') return piece.r;
        // Intersect the ray with the polygon chords; the deliberate overlap
        // is deep enough to keep clear of the rounded corners.
        const [ux, uy] = polar(heading, 1);
        for (let i = 0; i < piece.points.length; i++) {
          const [x, y] = piece.points[i], [u, v] = piece.points[(i + 1) % piece.points.length];
          const a = x * uy - y * ux, b = u * uy - v * ux;
          if (a * b > 0 || a === b) continue;
          const t = a / (a - b);
          const projection = (x + (u - x) * t) * ux + (y + (v - y) * t) * uy;
          if (projection > 0) return projection;
        }
        return piece.r;
      };
      const overlap = (piece, heading) => {
        const host = pieces[0];
        const distance = (reach(host, heading) + reach(piece, heading + 180)) * n(0.63, 0.79);
        piece.at = polar(heading, distance);
      };
      if (layout === 1) {
        const [focal, ...row] = pieces;
        const rowRadius = Math.max(...row.map(piece => piece.r));
        const side = n(0, 1) < 0.5 ? -1 : 1;
        const offset = side * (focal.r + rowRadius + n(3.5, 6));
        let edge = 0;
        for (const piece of row) {
          piece.at = [edge + piece.r, offset + n(-2.4, 2.4)];
          edge += 2 * piece.r + n(4, 6);
        }
        focal.at = [(edge - 5) / 2 + n(-9, 9), 0];
      } else {
        const heading = n(10, 360);
        overlap(pieces[1], heading);
        if (layout === 0) {
          overlap(pieces[2], heading + n(105, 158));
          if (count === 4) overlap(pieces[3], heading + n(227, 274));
        }
        if (layout === 2) {
          const detached = pieces.slice(2);
          const side = n(0, 1) < 0.5 ? -1 : 1;
          const extent = pieces[1].r + Math.hypot(...pieces[1].at);
          detached.forEach((piece, i) => {
            const direction = heading + side * (i === 0 ? n(113, 146) : n(215, 248));
            piece.at = polar(direction, Math.max(pieces[0].r, extent * 0.87) + piece.r + n(4, 6));
          });
        }
      }
      const center = [0, 1].map(axis => {
        const low = Math.min(...pieces.map(p => p.at[axis] - p.r));
        const high = Math.max(...pieces.map(p => p.at[axis] + p.r));
        return (low + high) / 2;
      });
      const extent = Math.max(...pieces.map(p =>
        Math.hypot(p.at[0] - center[0], p.at[1] - center[1]) + p.r));
      const size = Math.min(1, 45 / extent);
      const at = (piece, point = [0, 0]) => translate(piece.at, point).map((v, i) => (v - center[i]) * size);
      const rounding = 0.16;
      oriented(turn * 66, group, anchor, pin => {
        const colors = [light, accent, base];
        for (const [i, piece] of pieces.entries()) {
          const fill = colors[i % colors.length];
          if (piece.kind === 'disk') circle(...at(piece), piece.r * size, fill, ink, 2.7);
          else if (piece.kind === 'rod') {
            const ends = piece.ends.map(p => at(piece, p));
            path('M' + ends.map(svgPoint).join('L'), 'none', ink, 3);
            for (const p of ends) circle(...p, piece.node * size, fill, ink, 2.5);
          } else path(contour(piece.points.map(p => at(piece, p)), rounding), fill, ink, 3);
        }
        // Take support points on exposed sides of the actual outlines.
        const sites = [];
        for (const direction of [0, 180, -90]) {
          const axis = polar(direction, 1);
          const projected = p => p[0] * axis[0] + p[1] * axis[1];
          const outermost = candidates => candidates.reduce((a, b) => projected(a) > projected(b) ? a : b);
          const candidates = pieces.map(piece => {
            if (piece.kind === 'disk') return at(piece, polar(direction, piece.r));
            if (piece.kind === 'rod') return at(piece, translate(outermost(piece.ends), polar(direction, piece.node)));
            const points = piece.points, corner = outermost(points), i = points.indexOf(corner);
            const previous = points[(i + points.length - 1) % points.length], next = points[(i + 1) % points.length];
            return at(piece, corner.map((v, k) => v * (1 - rounding / 2) + (previous[k] + next[k]) * rounding / 4));
          });
          const site = outermost(candidates);
          if (sites.every(([x, y]) => Math.hypot(x - site[0], y - site[1]) >= 9)) {
            sites.push(site);
            pin(...site);
          }
        }
      });
      return ['overlapping cluster', 'row beside focal shape', 'mixed arrangement'][layout];
    },
    Kindle({ n, integer, turn, base, light, accent, ink, anchor, group, path }) {
      const form = integer(0, 2);
      const width = [n(14, 18), n(15, 20), n(19, 23)][form];
      const height = [n(57, 65), n(64, 72), n(54, 63)][form];
      const foreground = { x: n(-5, 1), y: n(33, 39), w: width, h: height,
        lean: [n(5, 12), n(-22, -16), n(-21, -15)][form], swell: n(0.76, 0.91) };
      const rear = {
        x: [n(6, 11), n(6, 11), n(14, 19)][form], y: [n(12, 21), n(10, 17), n(15, 22)][form],
        w: width * n(0.84, 1.03), h: height * (form === 1 ? n(0.72, 0.8) : n(0.84, 0.93)),
        lean: [n(3, 10), n(7, 16), n(11, 17)][form], swell: n(0.77, 0.91),
      };
      // Limit the rear tip's reach in wide, staggered combinations.
      rear.h = Math.min(rear.h, rear.y + Math.sqrt(48 ** 2 - (rear.x + rear.lean) ** 2));
      const flame = ({ x, y, w, h, lean, swell }) => {
        const a = (u, v) => svgPoint([x + u, y + v]);
        const shoulder = [x + w, y - h * 0.34];
        const tip = a(lean, -h);
        // Both flanks share the same heights on the way down from the
        // tip. Their ordered control points keep the bent tip from crossing.
        const curl = Math.sign(lean) * w * swell;
        const upper = lean - curl, lower = lean * 0.32 - curl * 0.64;
        const curve = `M${a(0, 0)}C${a(w * 0.62, 0)} ${a(w, -h * 0.14)} ${svgPoint(shoulder)}`
          + `C${a(lower + w, -h * 0.64)} ${a(upper + w * 0.25, -h * 0.83)} ${tip}`
          + `C${a(upper - w * 0.25, -h * 0.83)} ${a(lower - w, -h * 0.64)} ${a(-w, -h * 0.34)}`
          + `C${a(-w, -h * 0.14)} ${a(-w * 0.55, 0)} ${a(0, 0)}Z`;
        return { curve, shoulder, heel: [x, y] };
      };
      const back = flame(rear), front = flame(foreground);
      oriented(turn * 16, group, anchor, pin => {
        path(back.curve, accent, ink, 3);
        path(front.curve, light, ink, 3.5);
        const x = foreground.x + n(-2, 1), y = foreground.y - height * n(0.22, 0.26);
        const w = width * n(0.34, 0.47), deep = height * n(0.12, 0.165), slant = n(-3, 4);
        path(`M${svgPoint([x - w, y])}C${svgPoint([x - w, y + deep])} `
          + `${svgPoint([x + w * 0.73, y + deep * 1.12])} ${svgPoint([x + w, y + slant])}`
          + `C${svgPoint([x + w * 0.25, y + deep * 0.7])} ${svgPoint([x - w * 0.45, y + deep * 0.58])} `
          + `${svgPoint([x - w, y])}Z`, base, ink, 2);
        pin(...front.shoulder);
        pin(...front.heel);
        pin(foreground.x - width, foreground.y - height * 0.34);
      });
      return ['nested lean', 'opposing tips', 'staggered pair'][form];
    },
    Oxbow({ n, integer, turn, base, accent, anchor, group, path }) {
      // One continuous two-reversal spline. The return gap is geometric,
      // and the arms themselves curve rather than extending as straight lines.
      const stroke=n(3.6,4.8);
      const candidate=()=>{
      const depth=n(27,43), width=n(19,34), ratio=n(.15,1);
      const smallDepth=Math.max(7,depth*ratio*n(.9,1.1));
      const smallWidth=Math.max(7,width*ratio*n(.9,1.1));
      const gap=width*n(.20,.85), smallGap=smallWidth*n(.20,.85);
      const skew=n(-.10,.10)*width, shoulder=n(.18,.42);
      const x0=-width*.45, neck=x0+gap;
      const joinY=n(-.12,.18)*depth;
      const q=neck+smallWidth*.48;
      const endX=neck+smallGap, endY=joinY+n(.12,.46)*smallDepth;
      const p0=[x0-width*shoulder,-depth*n(.60,.95)];
      const p1=[x0+skew,-depth*.12];
      const p2=[x0-width*.24,depth*.55];
      const p3=[x0+width*.48,depth];
      const p4=[x0+width*1.02,depth*.55];
      const p5=[neck,joinY+depth*.12];
      const p6=[q-smallWidth*.25,joinY-smallDepth*.85];
      const p7=[q+smallWidth*.42,joinY-smallDepth*.90];
      const p8=[endX+smallWidth*.58,endY];
      const points=[p0,p1,p2,p3,p4,p5,p6,p7,p8];
      // Natural parametric cubic spline with chord-length knots.
      // Shared second derivatives remove curvature jumps at landmarks.
      // Consume the former tension draws to retain candidate parameters.
      points.forEach(()=>n(.82,.98));
      const h=points.slice(1).map((p,i)=>Math.max(1e-6,Math.hypot(p[0]-points[i][0],p[1]-points[i][1])));
      const count=points.length;
      const second=[0,1].map(axis=>{
        const diag=Array(count).fill(1), upper=Array(count).fill(0), rhs=Array(count).fill(0);
        for(let k=1;k<count-1;k++){
          const l=h[k-1],r=h[k];
          diag[k]=2*(l+r);upper[k]=r;
          rhs[k]=6*((points[k+1][axis]-points[k][axis])/r-(points[k][axis]-points[k-1][axis])/l);
          const factor=l/diag[k-1];
          diag[k]-=factor*upper[k-1];rhs[k]-=factor*rhs[k-1];
        }
        const m=Array(count).fill(0);
        for(let k=count-2;k>=1;k--)m[k]=(rhs[k]-upper[k]*m[k+1])/diag[k];
        return m;
      });
      const segs=points.slice(0,-1).map((p,k)=>{
        const q=points[k+1],dt=h[k];
        const v0=p.map((v,axis)=>(q[axis]-v)/dt-dt*(2*second[axis][k]+second[axis][k+1])/6);
        const v1=p.map((v,axis)=>(q[axis]-v)/dt+dt*(second[axis][k]+2*second[axis][k+1])/6);
        return [p,p.map((v,axis)=>v+dt*v0[axis]/3),q.map((v,axis)=>v-dt*v1[axis]/3),q];
      });
      const unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);};
      const first=segs[0],last=segs[segs.length-1];
      const startTangent=unit(first[1].map((v,k)=>v-first[0][k]));
      const endTangent=unit(last[3].map((v,k)=>v-last[2][k]));
      const sample=([a,b,c,d],t)=>{
        const u=1-t;
        return a.map((v,i)=>v*u**3+3*b[i]*u*u*t+3*c[i]*u*t*t+d[i]*t**3);
      };
      const extension=(p,t,sign)=>{
        const l=n(13,20), bend=n(-.18,.18), u=t.map(v=>v*sign);
        const normal=[-u[1],u[0]];
        return [p,p.map((v,k)=>v+u[k]*l/3),
          p.map((v,k)=>v+u[k]*l*.67+normal[k]*l*bend*.35),
          p.map((v,k)=>v+u[k]*l+normal[k]*l*bend)];
      };
      const ends=[extension(p0,startTangent,-1),extension(p8,endTangent,1)];
      const all=[...segs,...ends].flatMap(c=>Array.from({length:21},(_,i)=>sample(c,i/20)));
      const mid=[0,1].map(k=>(Math.min(...all.map(p=>p[k]))+Math.max(...all.map(p=>p[k])))/2);
      const scale=46/Math.max(...all.map(p=>Math.hypot(p[0]-mid[0],p[1]-mid[1])));
      const angle=n(-Math.PI,Math.PI),cs=Math.cos(angle),sn=Math.sin(angle);
      const map=p=>{const x=(p[0]-mid[0])*scale,y=(p[1]-mid[1])*scale;return [x*cs-y*sn,x*sn+y*cs];};
      const mapped=segs.map(c=>c.map(map));
      return {mapped,ends:ends.map(c=>c.map(map)),pins:[p1,p3,p7].map(map)};
      };
      // Check the full continuous route, including the dashed portions.
      // Dense arc-length samples and a stroke-width clearance margin
      // catch both crossings and touching nonlocal reaches.
      const clear=({mapped,ends})=>{
        const route=[ends[0].slice().reverse(),...mapped,ends[1]];
        const p=[];let length=0;
        for(const c of route)for(let k=0;k<=48;k++){
          if(k===0&&p.length)continue;
          const t=k/48,u=1-t;
          const v=c[0].map((x,i)=>x*u**3+3*c[1][i]*u*u*t+3*c[2][i]*u*t*t+c[3][i]*t**3);
          if(p.length)length+=Math.hypot(v[0]-p[p.length-1][0],v[1]-p[p.length-1][1]);
          p.push([...v,length]);
        }
        const det=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
        const dist=(p,a,b)=>{
          const x=b[0]-a[0],y=b[1]-a[1],d=x*x+y*y;
          const t=d?Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/d)):0;
          return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y);
        };
        for(let i=0;i<p.length-1;i++)for(let j=i+2;j<p.length-1;j++){
          const a=p[i],b=p[i+1],c=p[j],d=p[j+1];
          if(det(a,b,c)*det(a,b,d)<0&&det(c,d,a)*det(c,d,b)<0)return false;
          if(c[2]-b[2]<stroke*2.5)continue;
          const margin=stroke+0.8;
          if(Math.max(a[0],b[0])+margin<Math.min(c[0],d[0])||Math.max(c[0],d[0])+margin<Math.min(a[0],b[0])||Math.max(a[1],b[1])+margin<Math.min(c[1],d[1])||Math.max(c[1],d[1])+margin<Math.min(a[1],b[1]))continue;
          if(Math.min(dist(a,c,d),dist(b,c,d),dist(c,a,b),dist(d,a,b))<margin)return false;
        }
        return true;
      };
      let shape;
      for(let attempt=0;attempt<40;attempt++){
        const next=candidate();
        if(clear(next)){shape=next;break;}
      }
      // Guaranteed open fallback: monotone horizontal progress, two
      // opposing bends, and outward extensions. Never emit a rejected route.
      if(!shape){
        const h=n(12,19),w=n(30,36),r=n(.35,.7);
        const mapped=[[[-w,0],[-w*.7,-h],[-w*.3,-h], [0,0]],[[0,0],[w*.3,h],[w*.7,h*r],[w,0]]];
        shape={mapped,ends:[[[-w,0],[-w-3,3],[-w-6,6],[-w-9,8]],[[w,0],[w+3,-3],[w+6,-6],[w+9,-8]]],pins:[[-w*.5,-h*.75],[0,0],[w*.5,h*.6]]};
      }
      const {mapped,ends,pins}=shape;
      const sample=([a,b,c,d],t)=>{const u=1-t;return a.map((v,i)=>v*u**3+3*b[i]*u*u*t+3*c[i]*u*t*t+d[i]*t**3);};
      oriented(turn*23,group,anchor,pin=>{
        path('M'+svgPoint(mapped[0][0])+mapped.map(c=>'C'+c.slice(1).map(svgPoint).join(' ')).join(''),'none',base,stroke);
        for(const c of ends){
          for(let j=0;j<2;j++){
            const start=.19+j*.43, stop=start+n(.22,.30);
            const dash=Array.from({length:9},(_,i)=>svgPoint(sample(c,start+(stop-start)*i/8)));
            path('M'+dash.join('L'),'none',j?accent:base,j?2:2.6);
          }
        }
        for(const p of pins)pin(...p);
      });
      return 'two opposing bends';
    },

    Pollen({ n, integer, turn, light, base, accent, ink, anchor, group, path, circle }) {
      const form = integer(0, 3);
      const hub = [n(5.5, 7.4), n(13, 16), n(10.5, 13.5), n(9.5, 12.5)][form];
      const aspect = form === 2 ? n(0.72, 0.86) : n(0.89, 1.1);
      const count = [integer(7, 9), integer(7, 8), integer(5, 6), integer(7, 9)][form];
      const phase = n(0, 360);
      const rim = angle => {
        const [x,y] = polar(angle, hub);
        return [x, y * aspect];
      };
      const stalks = Array.from({length: count}, (_, i) => {
        const angle = phase + 360 * i / count + n(-8, 8);
        const type = i === 0 ? 'polygon' : i === 1 ? 'cup'
          : n(0,1) < 0.18 ? 'bare' : n(0,1) < 0.43 ? 'round' : n(0,1) < 0.6 ? 'polygon' : 'cup';
        const node = n(2.5, form === 0 ? 4.3 : 4.6);
        const reach = form === 3 && i === 0 ? n(39, 43) : n(form === 0 ? 19 : 23, form === 2 ? 35 : 40);
        const detached = type !== 'bare' && (form === 2 ? i % 3 !== 0 : i > 1 && n(0,1) < 0.16);
        const radius = Math.max(reach, Math.hypot(...rim(angle)) + node + (detached ? 10 : 4));
        return {angle, type, node, radius, detached, bend: n(-2.6, 2.6)};
      });
      oriented(turn * 28, group, anchor, pin => {
        const [top,right,bottom,left] = [[0,-hub*aspect],[hub,0],[0,hub*aspect],[-hub,0]];
        const hubOutline = [top,right,bottom,left];
        const k = 0.552285;
        const guide = [[hub*k,0],[0,hub*aspect*k],[-hub*k,0],[0,-hub*aspect*k]];
        const shift = (point, delta, sign) => point.map((v,i) => v + delta[i] * sign);
        const shell = hubOutline.map((p,i) => {
          const j = (i+1)%4, q = hubOutline[j];
          return 'C' + [shift(p,guide[i],1),shift(q,guide[j],-1),q].map(svgPoint).join(' ');
        }).join('');
        path('M' + svgPoint(top) + shell + 'Z', light, ink, 3.4);
        for (const {angle,type,node,radius,detached,bend} of stalks) {
          const root = rim(angle), terminal = polar(angle,radius);
          const end = polar(angle, radius - (type === 'bare' ? 0 : node) - (detached ? n(3.4, 5.5) : 0));
          const control = shift(root.map((v,i) => (v+end[i])/2),polar(angle+90,bend),1);
          path('M' + svgPoint(root) + 'Q' + svgPoint(control) + ' ' + svgPoint(end), 'none', base, 2.5);
          if (type === 'bare') continue;
          if (type === 'round') circle(...terminal,node,accent,ink,2.5);
          else {
            const local = (x,y) => shift(terminal,rotatePoint(angle,x,y),1);
            const back = local(-node,0), edge = local(node * 0.63,-node);
            if (type === 'cup') {
              path('M' + svgPoint(edge) + 'C' + [local(-node,-node), back, back].map(svgPoint).join(' ')
                + 'C' + [back,local(-node,node),local(node*0.7,node)].map(svgPoint).join(' '),
                'none', base, 2.5);
            } else {
              path(contour([back,local(-node*0.25,-node),edge,local(node,node*0.42),local(-node*0.3,node*0.83)],
                i => i === 0 ? 0 : 0.22), accent, ink, 2.5);
            }
          }
        }
        if (form !== 0) {
          const marks = integer(1,3);
          for (let i = 0; i < marks; i++) {
            const [x,y] = polar(phase + i * 360 / marks, hub * n(0.2,0.5));
            path(`M${svgPoint([x-1.5,y*aspect-1.3])}q2.7 ${fmt(n(-2,0.5))} 3.4 2.7`, 'none', ink, 2);
          }
        }
        for (const i of [0,Math.floor(count/3),Math.floor(2*count/3)]) {
          const here = stalks[i].angle, next = stalks[i+1].angle;
          pin(...rim((here + next) / 2));
        }
      });
      return ['small hub','broad grain','detached oval','uneven radial'][form];
    },
    Pulse({ n, integer, turn, base, accent, light, ink, anchor, group, path, circle }) {
      const form=integer(0,2), half=form===1?n(30,37):n(38,43), drift=n(-2.3,2.3);
      const events=[], add=(y,w)=>events.push({y,w});
      add(0,0);
      let nodeIndex, spikeIndex;
      if(form===0){
        add(-n(12,23),n(8,15));add(n(13,23),n(9,17));
        spikeIndex=events.length;add(-n(28,36),n(3,7));nodeIndex=spikeIndex;
        add(n(4,13),n(3,6));
        let amp=n(5,10);
        for(let i=0,count=integer(1,4);i<count;i++){add((i%2?1:-1)*amp,n(3,7));amp*=n(0.40,0.72);}
      }else if(form===1){
        add(n(-1,1),n(13,23));add(n(-2,2),n(4,10));
        spikeIndex=events.length;add(-n(12,22),n(2,5));add(n(13,23),n(4,10));nodeIndex=events.length-1;
        add(n(-1,2),n(2,5));add(n(-1,1),n(7,15));
      }else{
        add(n(-2,2),n(8,15));add(-n(8,17),n(8,14));add(n(17,27),n(3,6));
        spikeIndex=events.length;add(-n(27,35),n(3,6));
        nodeIndex=events.length;let amp=n(19,28);
        for(let i=0,count=integer(2,5);i<count;i++){add((i%2?-1:1)*amp,n(3,7));amp*=n(0.55,0.83);}
      }
      add(0,n(9,17));
      const total=events.reduce((a,e)=>a+e.w,0);let elapsed=0;
      const points=events.map(e=>{elapsed+=e.w;const x=-half+2*half*elapsed/total;return [x,e.y+drift*x/half];});
      const hasNode=n(0,1)<[0.83,0.12,0.78][form], weight=n(3.2,4.5);
      oriented(turn*10,group,anchor,pin=>{
        const start=points[0],end=points.at(-1);
        if(form===2)path('M'+svgPoint(start)+'L'+svgPoint(end),'none',accent,2.3);
        else {const height=n(14,22);for(const [x,y] of [start,end])path('M'+svgPoint([x,y-height])+'L'+svgPoint([x,y+height]),'none',base,3.5);}
        const blend=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
        let trace='M'+svgPoint(start);
        for(let i=1;i<points.length-1;i++){
          const p=points[i],round=i===spikeIndex||hasNode&&i===nodeIndex?0:n(0.12,0.30);
          trace+='L'+svgPoint(blend(p,points[i-1],round))+'Q'+svgPoint(p)+' '+svgPoint(blend(p,points[i+1],round));
          if(i===1||i===points.length-2)pin(...blend(p,points[i===1?0:points.length-1],round));
        }
        path(trace+'L'+svgPoint(end),'none',base,weight);
        if(hasNode)circle(...points[nodeIndex],n(2.7,3.5),light,ink,2.3);
      });
      return ['irregular spike','compact biphasic pulse','oscillation on baseline'][form];
    },
    Pylon({ seed, n, integer, turn, light, base, accent, ink, anchor, group, path }) {
      const form = integer(0, 2);
      const tall = [n(47,57),n(41,51),n(23,31)][form];
      const span = [n(9,12),n(10,15),n(13,17)][form];
      const node = [n(6.6,8.4),n(8,10),n(7,9)][form];
      const halo = node * n(1.65,1.93), bottom = (tall + node + halo) / 2;
      const cy = bottom - tall - node;
      const tilt = [n(-2,3),n(12,17),n(-4,4)][form], cx = -tilt * 0.46;
      const offset = form === 1 ? n(11,15) : n(-1,2);
      const axis = 90-offset;
      const profile = random('pylon:profile:' + seed);
      const phase = profile() * Math.PI * 2, bias = profile() * Math.PI * 2;
      const oval = 0.07 + profile() * 0.035, bulge = 0.017 + profile() * 0.012;
      const corner = 0.004 + profile() * 0.005;
      const profilePoint = angle => {
        const theta = angle * Math.PI / 180, a = theta - phase;
        const support = 1 + oval*Math.cos(2*a) + bulge*Math.sin(3*a+bias) + corner*Math.cos(4*a-bias);
        const slope = -2*oval*Math.sin(2*a) + 3*bulge*Math.cos(3*a+bias) - 4*corner*Math.sin(4*a-bias);
        // The support and its second derivative sum to a positive
        // radius of curvature: 3*oval + 8*bulge + 15*corner < 1.
        return [support*Math.cos(theta) - slope*Math.sin(theta),
          support*Math.sin(theta) + slope*Math.cos(theta)];
      };
      const join = profilePoint(axis);
      const alignment = axis - Math.atan2(join[1],join[0]) * 180 / Math.PI;
      const nodeScale = node / Math.hypot(...join);
      const nodeOutline = Array.from({length: 24}, (_,i) => {
        const [x,y] = rotatePoint(alignment,...profilePoint(axis + i*15));
        return [cx+x*nodeScale,cy+y*nodeScale];
      });
      const apex = nodeOutline[0];
      const west = [tilt - span,bottom + n(-2,2)], east = [tilt + span,bottom + n(-2,2)];
      const side = sign => {
        const foot = sign < 0 ? west : east;
        const bend = form === 1 ? n(1.8,4.8) : n(-0.6,1.5);
        const a = [apex[0] + (foot[0]-apex[0])*0.25 + sign*bend, apex[1]+tall*0.33];
        const b = [apex[0] + (foot[0]-apex[0])*0.65 + sign*bend, apex[1]+tall*0.73];
        const middle = apex.map((v,i) => (v+3*a[i]+3*b[i]+foot[i])/8);
        return {foot,a,b,middle};
      };
      const left = side(-1), right = side(1);
      const center = [cx+n(-0.6,0.6),cy+n(-0.6,0.6)];
      const opening = n(44,53);
      const warp = n(-1,1);
      const haloPoint = angle => {
        const [x,y] = rotatePoint(alignment - 9,...profilePoint(angle + 9));
        return [center[0]+halo*x,center[1]+halo*y*(1+warp*0.045)];
      };
      const flank = ({ a, b, foot }) => Array.from({length: 25}, (_,i) => {
        const t = i / 24, u = 1 - t;
        return apex.map((v,k) => v*u**3 + 3*a[k]*u*u*t + 3*b[k]*u*t*t + foot[k]*t**3);
      });
      const nearFlank = (point, samples) => samples.slice(1).some(([x,y],i) => {
        const [ax,ay] = samples[i], dx = x-ax, dy = y-ay;
        const px = point[0]-ax, py = point[1]-ay;
        const t = Math.max(0,Math.min(1,(px*dx+py*dy)/(dx*dx+dy*dy)));
        return Math.hypot(px-t*dx,py-t*dy) < 3.2;
      });
      // Extend each end independently so the opening follows the actual
      // flanks on a leaning or squat tower as well as a straight one.
      const edge = (sign, side) => {
        const samples = flank(side);
        let gap = opening;
        while (gap > 1 && !nearFlank(haloPoint(axis+sign*(gap-1)),samples)) gap--;
        return gap;
      };
      const start = axis + edge(1,left), finish = axis + 360 - edge(-1,right);
      const haloStroke = Array.from({length: 57}, (_,i) =>
        svgPoint(haloPoint(start+(finish-start)*i/56)));
      oriented(turn * 8, group, anchor, pin => {
        path('M' + svgPoint(apex) + 'C' + [left.a,left.b,left.foot].map(svgPoint).join(' ')
          + 'Q' + svgPoint([tilt,bottom+n(-2,3)]) + ' ' + svgPoint(right.foot)
          + 'C' + [right.b,right.a,apex].map(svgPoint).join(' ') + 'Z', light, ink, 3.4);
        path(closedSpline(nodeOutline,1/6), base, ink, 3.4);
        path('M' + haloStroke.join('L'), 'none', accent, 3.3);
        pin(...left.middle);
        pin(...right.middle);
      });
      return ['tall narrow tower','leaning tower','squat triangle'][form];
    },
    Quiver({ n, integer, turn, light, base, ink, anchor, group, path }) {
      const form = integer(0, 2);
      const width = [n(8,10),n(10,12.7),n(7.5,9.5)][form];
      const top = n(-18,-12), bottom = [n(39,44),n(33,39),n(38,43)][form];
      const hem = width*n(0.21,0.35), spread = form===1 ? n(1.08,1.27) : n(0.74,0.94);
      const shift = n(-2,2), height = bottom-top, tilt = (form===2 ? n(12,19) : n(-6,6)) + turn*7;
      const sides = [-1,1].map(sign => ({
        root: [sign*width,top],
        guide1: [sign*width*(form===0 ? n(1.15,1.29) : n(0.96,1.1)),top+height*0.34],
        guide2: [shift+sign*width*spread*n(0.97,1.16),bottom-height*0.28],
        foot: [shift+sign*width*spread,bottom],
      }));
      const flank = ({root,guide1,guide2,foot},t) => {
        const u=1-t;
        return root.map((v,i)=>v*u**3+3*guide1[i]*u*u*t+3*guide2[i]*u*t*t+foot[i]*t**3);
      };
      const [left,right] = sides;
      const side = form===2 ? 1 : -1;
      const near = flank(sides[side<0?0:1], n(0.21,0.31));
      const far = flank(sides[side<0?0:1], n(0.72,0.93));
      const reach = width*n(0.55,0.95);
      const bend = [((near[0]+far[0])/2)+side*reach, far[1]-height*0.1];
      oriented(tilt,group,anchor,pin => {
        path('M'+svgPoint(near)+'C'+[[near[0]+side*reach*0.85, near[1]+6],
          [bend[0],bend[1]-height*0.22],bend].map(svgPoint).join(' ')
          +'Q'+[[bend[0],far[1]],far].map(svgPoint).join(' '),'none',base,3.3);
        const count = [integer(2,3),integer(3,4),integer(3,5)][form];
        const fan = [n(0.04,0.13),n(0.11,0.25),n(0.19,0.31)][form];
        const rake = n(-0.085,0.085);
        for (let i=0;i<count;i++) {
          const slot = 2*i/(count-1)-1;
          const x = slot*width*0.57, loose = top+n(0.6,hem*0.66);
          const rise = Math.min(n(height*0.31,height*0.67),loose+44);
          path('M'+svgPoint([x,loose])+'L'+svgPoint([x+rise*(rake+slot*fan),loose-rise]),'none',mixHex(base,ink,0.28),2.7);
        }
        const rounded = form===1 ? n(0,1.7) : n(1.8,4);
        path('M'+svgPoint(left.root)+'C'+[left.guide1,left.guide2,left.foot].map(svgPoint).join(' ')
          +'Q'+[[shift,bottom+rounded],right.foot].map(svgPoint).join(' ')
          +'C'+[right.guide2,right.guide1,right.root].map(svgPoint).join(' ')
          +'Q'+svgPoint([0,top-hem*0.6])+' '+svgPoint(left.root)+'Z',light,ink,3.1);
        // The rods sit behind the fabric; a single front seam marks the hem.
        const hemLeft = flank(left,0.095), hemRight = flank(right,0.095);
        path('M'+svgPoint(hemLeft)+'Q'+svgPoint([width*0.12,hemLeft[1]-hem*0.65])
          +' '+svgPoint(hemRight),'none',mixHex(base,ink,0.35),2.3);
        pin(...flank(sides[side<0?1:0],0.56));
        pin(...bend);
      });
      return ['tall strapped case','flared case','leaning fan'][form];
    },
    Ripple(context) {
      const { seed, drive, n, integer, turn, base, light, accent, ink, anchor, group, path, circle } = context;
      const surface = drive ? drive.rippleSurface : rippleReflects(seed)
        ? { angle:turn*23-12, distance:13, shared:false } : null;
      if (surface && surface.distance < 48) return reflectingRipple(surface,context);
      const previous = integer(0,2), count = integer(2,4);
      const form = previous || (random('ripple-open-water:' + seed)() < 0.5 ? 1 : 2);
      const phase = n(0,360)*Math.PI/180, slant = n(0.16,0.32), stretch = n(0.86,1.08);
      const map = ([x,y]) => [x+y*slant*0.24
        +x*Math.sin(y/13+phase)*0.055,y*stretch+(form===2?Math.sin(x/21+phase)*2:0)];
      const half = form===2 ? n(9,12) : 0;
      const outer = form===2 ? n(27,31) : n(35,41);
      const stride = form===2 ? n(4.1,4.9) : n(6,8);
      const start = Math.max(half+3.6,outer-(count-1)*stride);
      const wavePoint = (r,a) => {
        const b = a*Math.PI/180;
        return polar(a,r*(1+0.048*Math.cos(3*b+phase)+0.042*Math.sin(2*b-phase)));
      };
      const wave = (r) => {
        if (form===2) {
          // Trace only the exposed parts of the two equal-distance circles.
          // Their shared endpoints form one scalloped envelope.
          const angle = Math.acos(half/r)*180/Math.PI;
          return [-half,half].flatMap((x,side) => Array.from({length: 24},(_,i)=>{
            const a = (side===0 ? angle : 180+angle) + (360-2*angle)*i/24;
            const [u,v] = polar(a,r);
            return map([x+u,v]);
          }));
        }
        return Array.from({length:64},(_,i)=>map(wavePoint(r,i*360/64)));
      };
      const radii = Array.from({length:count}, (_,i)=>start+(outer-start)*i/(count-1));
      // Optional innermost wave, with clearance from the source dots.
      // For paired sources a small wave is a separate loop around each source.
      const extra = random('ripple:inner-wave:' + seed)() < 0.5;
      const rings = radii.map(wave);
      const innerRadius = form===2 ? Math.min(half-1.8, 7.5) : start-stride*0.8;
      const innerRings = extra && innerRadius >= 6.8
        ? (form===2 ? [-half,half].map(x=>Array.from({length:48},(_,i)=>{
            const [u,v]=wavePoint(innerRadius,i*360/48);
            return map([x+u,v]);
          })) : [wave(innerRadius)])
        : [];
      const limit = Math.max(...rings.flat().map(p=>Math.hypot(...p)));
      const scale = Math.min(1,46/limit);
      const fit = p=>p.map(v=>v*scale);
      oriented(turn*23,group,anchor,pin=>{
        for (const ring of innerRings) path(closedSpline(ring.map(fit),0.14),'none',light,2.6);
        for (const [i,ring] of rings.entries()) {
          const points = ring.map(fit);
          const d = closedSpline(points,0.14);
          path(d,'none',i===count-1?base:light,i===count-1?3.6:2.6);
        }
        for (const x of form===2 ? [-half,half] : [0]) {
          circle(...fit(map([x,0])),n(2.4,3.8)*scale,accent,ink,2.5);
        }
        const outline = rings.at(-1);
        for (const fraction of [0.09,0.39,0.73]) {
          pin(...fit(outline[Math.floor(outline.length*fraction)]));
        }
      });
      return form===2?'paired sources':'closed rings';
    },
    Tangle({ seed, n, integer, turn, base, accent, ink, anchor, group, path }) {
      let form = integer(0,2);
      // Retain the customary forms for existing seeds. Only a quarter
      // of the returning-loop candidates keep their loop (1 in 12 overall).
      if (form===2) {
        const rarity = random('tangle:returning-loop:' + seed);
        if (rarity() >= 0.25) form = rarity() < 0.5 ? 0 : 1;
      }
      const rotation = turn*(form===0?46:25);
      const knots = form===1 ? [[n(-14,-12),n(-3,2)],[n(10,14),n(-2,3)]]
        : [[n(-3,2),form===2?n(-19,-15):n(-3,3)]];
      const r = form===2 ? n(3.2,4.9) : n(3.4,5.1);
      const at = (knot,angle,radius) => polar(angle,radius).map((v,i)=>v+knot[i]);
      const strands = [];
      const loose = (knot,angle,length,amplitude = 12) => {
        const twist = n(-amplitude,amplitude);
        const count = integer(3,4);
        strands.push(Array.from({length:count+1},(_,i)=>{
          const t=i/count, bend=i===0?0:Math.sin(i*2.1+twist*0.13)*amplitude*n(0.35,0.9)+twist*t*0.35;
          return at(knot,angle+bend,r*0.65+length*t);
        }));
      };
      if (form===0) {
        const direction = n(-72,-48);
        for (const step of [-16,17,150,185,219]) loose(knots[0],direction+step,n(26,41),10.5);
      } else if(form===1) {
        const [left,right] = knots;
        strands.push([left,[-5,n(-4,0)],[4,n(0,3)],right]);
        if(n(0,1)<0.81) strands.push([left,[left[0]+4,n(-17,-12)],[right[0]-6,n(-23,-13)],right]);
        for (const angle of [154,207]) loose(left,angle,n(20,29),12);
        for (const angle of [16,75]) loose(right,angle,n(21,30),12);
      } else {
        const [knot] = knots;
        const [x,y] = knot;
        strands.push([
          at(knot,109,r*0.65),[x-12,y+12],[x+n(-27,-22),y+27],[x+n(-22,-15),y+36],
          [x+3,y+40],[x+n(17,23),y+32],[x+19,y+23],[x+10,y+25],[x+7,y+20],
          [x+4,y+10],at(knot,61,r*0.65),
        ]);
        for (const angle of [-8,24]) loose(knot,angle,n(19,34),9);
        loose(knot,104,n(17,25),6);
      }
      const stroke = points => {
        const at = i => points[Math.max(0,Math.min(i,points.length-1))];
        let d = 'M'+svgPoint(points[0]);
        for(let i=0;i<points.length-1;i++){
          const a=at(i-1),b=at(i),c=at(i+1),e=at(i+2);
          d+='C'+[b.map((v,k)=>v+(c[k]-a[k])*0.14),c.map((v,k)=>v-(e[k]-b[k])*0.14),c].map(svgPoint).join(' ');
        }
        return d;
      };
      oriented(rotation,group,anchor,pin=>{
        for(const points of strands) path(stroke(points),'none',base,n(2.1,3.3));
        for(const knot of knots) {
          const phase = n(0,360);
          const shell = Array.from({length:7},(_,i)=>at(knot,phase+i*360/7,r*n(0.74,1.24)));
          path(closedSpline(shell,0.1),accent,ink,2.6);
        }
        const picks = form===1 ? strands.slice(-4).filter((_,i)=>i%2===0) : form===2?strands.slice(1,3):[strands[0],strands[3]];
        for(const points of picks) pin(...points[Math.floor(points.length/2)]);
      });
      return ['opposing threads','linked knots','returning loop'][form];
    },
    Voxel({ n, integer, turn, light, base, accent, ink, anchor, group, path, circle }) {
      const form = integer(0,3);
      const yaw = [n(25,42),n(37,57),n(21,29),n(38,55)][form]*Math.PI/180;
      const pitch = [n(18,30),n(25,43),n(14,24),n(28,40)][form]*Math.PI/180;
      const scale = form===1?n(14,18):n(18,22);
      const half = Array.from({length:3},()=>scale*n(0.82,1.13));
      const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
      const project = ([x,y,z]) => {
        const u = x*cy+z*sy, depth = -x*sy+z*cy;
        return [u,y*cp-depth*sp,y*sp+depth*cp];
      };
      const vertices = Array.from({length:8},(_,id)=>project(half.map((r,axis)=>id&(1<<axis)?r:-r)));
      const extent = Math.max(...vertices.map(v=>Math.hypot(v[0],v[1])));
      const fit = Math.min(1,44/extent);
      const point = id => vertices[id].slice(0,2).map(v=>v*fit);
      const faces = [];
      for(let axis=0;axis<3;axis++){
        const [u,v] = [0,1,2].filter(i=>i!==axis);
        for(const side of [-1,1]){
          const normal=project([0,1,2].map(i=>i===axis?side:0));
          if(normal[2]<=0)continue;
          const origin=side>0?(1<<axis):0;
          faces.push({axis,origin,corners:[origin,origin|(1<<u),origin|(1<<u)|(1<<v),origin|(1<<v)],
            at:(s,t)=>{
              const p=half.map((r,i)=>r*(i===axis?side:i===u?s:t));
              return project(p).slice(0,2).map(x=>x*fit);
            }});
        }
      }
      const wire = form===2, edge = (a,b) => 'M'+svgPoint(a)+'L'+svgPoint(b);
      const roll = turn*10 + [n(17,27),n(21,38),n(-6,5),n(-29,-16)][form];
      oriented(roll,group,anchor,pin=>{
        if(!wire) for(const face of faces){
          path('M'+face.corners.map(id=>svgPoint(point(id))).join('L')+'Z',[accent,light,base][face.axis],'none');
        }
        for(let axis=0;axis<3;axis++)for(let id=0;id<8;id++){
          const bit=1<<axis;
          if (id&bit)continue;
          const a=point(id),b=point(id|bit);
          const visible=faces.some(face=>face.corners.includes(id)&&face.corners.includes(id|bit));
          if(visible)path(edge(a,b),'none',wire?base:ink,wire?3.5:3);
          else if(wire){
            const along=t=>a.map((v,i)=>v+(b[i]-v)*t);
            const count=Math.max(3,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/7));
            for(let i=0;i<count;i++)path(edge(along((i+0.12)/count),along((i+0.63)/count)),'none',accent,2);
          }
        }
        if(!wire){
          const decorated=faces.find(face=>face.axis===2);
          const hatch=faces.find(face=>face.axis===(form===0?1:0));
          const count = form===1?integer(1,3):integer(3,5);
          for (let i=0;i<count;i++){
            const s=(i%2?0.34:-0.35)+n(-0.08,0.08),t=-0.54+Math.floor(i/2)*0.49;
            if(n(0,1)<0.56)circle(...decorated.at(s,t),n(0.85,1.45),ink,'none');
            else path('M'+svgPoint(decorated.at(s-0.14,t+0.14))+'Q'
              +svgPoint(decorated.at(s+0.19,t+0.08))+' '+svgPoint(decorated.at(s+0.13,t-0.13)),
              'none',ink,2);
          }
          if(form!==1||n(0,1)<0.65)for(let i=0;i<4;i++){
            const s=-0.6+i*0.39;
            path(edge(hatch.at(s,-0.71),hatch.at(s+0.12,0.68)),'none',ink,2);
          }
          const empty=faces.find(face=>face!==decorated&&face!==hatch);
          pin(...empty.at(0,0));
          pin(...empty.at(-0.76,0.77));
        }else{
          pin(...point(3));
          pin(...point(6));
        }
      });
      return ['decorated oblique block','small rotated block','dashed wireframe','hatched block'][form];
    },
    Djin({n,integer,turn,light,ink,anchor,path}){
  const form=integer(0,2),w=n(22,27),h=w*n(.93,1.29),tail=n(24,39),side=n(0,1)<.5?-1:1;
  const neck=form===1?w*n(.17,.24):form===2?w*n(.55,.68):w*n(.30,.44);
  const y0=-tail*.48,y1=y0+h*.82,end=y1+tail,x0=form===2?side*w*.15:0,tilt=turn*28;
  const shift=form===2?side*w*n(.95,1.55):form===1?side*w*n(.25,.55):side*w*n(.08,.28);
  const f=(x,y)=>rotatePoint(tilt,x,y).map(fmt).join(' ');
  const top=y0-h,left=x0-w,right=x0+w;
  // Vertical tangents on both sides of the neck, shared by head and tail.
  const k=h*.23;
  let d=`M${f(x0,top)} C${f(x0+w*.65,top)} ${f(right,y0-h*.60)} ${f(right,y0)} C${f(right,y0+h*.55)} ${f(neck,y1-k)} ${f(neck,y1)}`;
  if(form===1){
    const bend=-side*w*n(.20,.43),mid=y1+tail*.51;
    d+=`C${f(neck,y1+tail*.20)} ${f(bend+neck*.85,mid-tail*.18)} ${f(bend+neck*.85,mid)} C${f(bend+neck*.85,mid+tail*.20)} ${f(shift+neck*.72,end-tail*.21)} ${f(shift,end)} C${f(shift-neck*.55,end-tail*.18)} ${f(bend-neck*.85,mid+tail*.20)} ${f(bend-neck*.85,mid)} C${f(bend-neck*.85,mid-tail*.18)} ${f(-neck,y1+tail*.20)} ${f(-neck,y1)}`;
  }else if(form===2){
    d+=`C${f(neck,y1+tail*.43)} ${f(shift+neck*.60,end-tail*.10)} ${f(shift,end)} C${f(shift-neck*.50,end-tail*.18)} ${f(-neck,y1+tail*.42)} ${f(-neck,y1)}`;
  }else{
    d+=`C${f(neck,y1+tail*.38)} ${f(shift+neck*.30,end-tail*.24)} ${f(shift,end)} C${f(shift-neck*.20,end-tail*.30)} ${f(-neck,y1+tail*.35)} ${f(-neck,y1)}`;
  }
  d+=`C${f(-neck,y1-k)} ${f(left,y0+h*.55)} ${f(left,y0)} C${f(left,y0-h*.60)} ${f(x0-w*.65,top)} ${f(x0,top)}Z`;
  path(d,light,ink,2.1);
  const spacing=w*n(.43,.49),eyeY=y0-h*n(.03,.14);
  for(const s of [-1,1]){
    const cx=x0+s*spacing,ew=w*n(.19,.29),eh=h*n(.36,.65),cy=eyeY+n(-2,2);
    const skew=ew*n(-.27,.27),a=cy+eh*n(.15,.49),b=cy+eh*n(.15,.49),peak=cy-eh*n(.62,.83);
    const lx=cx-ew*n(.79,1.08),rx=cx+ew*n(.79,1.08);
    const flareL=ew*n(-.34,.34),flareR=ew*n(-.34,.34),roundL=n(.28,.72),roundR=n(.28,.72);
    path(`M${f(lx,a)} C${f(lx+flareL,cy-eh*.30)} ${f(cx-ew*roundL+skew,peak)} ${f(cx+skew,peak)} C${f(cx+ew*roundR+skew,peak)} ${f(rx+flareR,cy-eh*.30)} ${f(rx,b)}`,'none',ink,n(1.7,2.0));
  }
  for(const [x,y] of [[left,y0],[right,y0],[x0-w*.66,y0-h*.73],[x0+w*.66,y0-h*.73]]){const p=rotatePoint(tilt,x,y);anchor(...p,Math.atan2(p[1]-y0,p[0]-x0)*180/Math.PI);}
  return ['djin',form].join('-');
},
    Cwm({n,integer,turn,base,light,ink,anchor,path}){
  const form=integer(0,2),aspect=form===1?n(.72,.92):form===2?n(1.18,1.42):n(.92,1.12);
  const rx=47*Math.min(1,aspect),ry=47/Math.max(1,aspect);
  const phase=n(0,Math.PI*2),a=n(.025,.055),pose=turn*180;
  const radius=t=>1+a*Math.sin(3*t+phase);
  const map=([x,y])=>{const s=radius(Math.atan2(y,x));return rotatePoint(pose,rx*x*s,ry*y*s);};
  const f=p=>map(p).map(fmt).join(' ');
  const arc=(from,to,count=64)=>Array.from({length:count+1},(_,i)=>{
    const t=from+(to-from)*i/count;return [Math.cos(t),Math.sin(t)];
  });
  // In SVG coordinates a W has two downward valleys and one central crest.
  const knots=[[-1,0],[n(-.65,-.40),n(.20,.39)],[n(-.12,.12),-n(.16,.35)],[n(.40,.65),n(.20,.39)],[1,0]];
  // Cubic segments have vertical tangents at the unit-circle junctions.
  // The shared radial warp, aspect scaling and rotation preserve tangency.
  const seam=[];
  const entry=n(.14,.20),exit=n(.14,.20);
  for(let i=0;i<4;i++){
    const [x0,y0]=knots[i],[x1,y1]=knots[i+1],dx=x1-x0;
    const c1=i===0?[x0,y0+entry]:[x0+dx/3,y0];
    const c2=i===3?[x1,y1+exit]:[x1-dx/3,y1];
    for(let j=0;j<64;j++){
      const t=j/64,u=1-t;
      seam.push([
        u*u*u*x0+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*x1,
        u*u*u*y0+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*y1
      ]);
    }
  }
  seam.push([1,0]);
  const upper=arc(Math.PI,2*Math.PI),lower=arc(0,Math.PI);
  const outline=arc(0,2*Math.PI,128);
  const upperColor=form===1?base:light,lowerColor=form===1?light:base;
  path('M'+upper.map(f).join('L')+'L'+seam.slice().reverse().map(f).join('L')+'Z',upperColor,'none',0);
  path('M'+lower.map(f).join('L')+'L'+seam.map(f).join('L')+'Z',lowerColor,'none',0);
  // Interpolate at the same x between the W and the corresponding half of
  // the perimeter. Every intermediate curve stays in its own region;
  // increasing blend progressively removes the W's valleys and crest.
  function seamY(x){
    let k=0;while(k<seam.length-2&&seam[k+1][0]<x)k++;
    const p=seam[k],q=seam[k+1];
    return p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]);
  }
  // Only one colored region carries contours; the other remains quiet.
  const contourSide=integer(0,1)===0?-1:1;
  for(const side of [contourSide]){
    const count=integer(2,3);
    for(let i=0;i<count;i++){
      const blend=(i+1)/(count+1);
      // Progressively shorten the outer contours, like the sketch.
      const left=n(.07,.14)+blend*n(.12,.22);
      const right=n(.07,.14)+blend*n(.12,.22);
      const pts=Array.from({length:97},(_,k)=>{
        const x=-1+left+(2-left-right)*k/96;
        const rim=side*Math.sqrt(Math.max(0,1-x*x));
        return [x,seamY(x)*(1-blend)+rim*blend];
      });
      path('M'+pts.map(f).join('L'),'none',ink,1.45);
    }
  }
  path('M'+seam.map(f).join('L'),'none',ink,1.8);
  path('M'+outline.map(f).join('L')+'Z','none',ink,2.1);
  for(const angle of [20,90,160,230,300]){
    const t=angle*Math.PI/180,p=map([Math.cos(t),Math.sin(t)]);
    anchor(...p,Math.atan2(p[1],p[0])*180/Math.PI);
  }
  return ['cwm',form,Math.round(aspect*100)].join('-');
},
    Cinder({ drive, n, integer, turn, base, light, ink, third, anchor, path }) {
  const form=integer(0,3), count=[4,3,6,4][form];
  const aspect=form===2?n(1.35,1.8):form===1?n(.87,1.12):n(.65,.88);
  const rx=47*Math.min(1,aspect),ry=47/Math.max(1,aspect);
  const nominalGap=n(2.2,2.8);
  const displayScale=Math.max(.01,drive?.displayScale ?? 1);
  let gap=nominalGap;
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]], add=(a,b)=>[a[0]+b[0],a[1]+b[1]], mul=(a,t)=>[a[0]*t,a[1]*t];
  const cross=(a,b)=>a[0]*b[1]-a[1]*b[0], dot=(a,b)=>a[0]*b[0]+a[1]*b[1], len=a=>Math.hypot(...a);
  const area=p=>p.reduce((s,a,i)=>s+cross(a,p[(i+1)%p.length]),0)/2;
  const lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
  const segments=p=>p.map((a,i)=>[a,p[(i+1)%p.length]]);
  function intersects(a,b,c,d){
    const ab=sub(b,a),cd=sub(d,c),k=cross(ab,cd);
    if(Math.abs(k)<1e-8)return false;
    const t=cross(sub(c,a),cd)/k,u=cross(sub(c,a),ab)/k;
    return t>1e-7&&t<1-1e-7&&u>1e-7&&u<1-1e-7;
  }
  function simple(p){
    if(p.length<3||area(p)<=0||p.some(v=>v.some(x=>!Number.isFinite(x))))return false;
    const es=segments(p);
    return !es.some(([a,b],i)=>es.some(([c,d],j)=>j>i+1&&!(i===0&&j===es.length-1)&&intersects(a,b,c,d)));
  }
  function inside(p,v){
    let yes=false;
    for(const [a,b] of segments(p))if((a[1]>v[1])!==(b[1]>v[1])&&v[0]<(b[0]-a[0])*(v[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;
    return yes;
  }
  function distance(v,a,b){
    const d=sub(b,a),t=Math.max(0,Math.min(1,dot(sub(v,a),d)/Math.max(1e-12,dot(d,d))));
    return len(sub(v,add(a,mul(d,t))));
  }
  function separation(a,b){
    let min=Infinity;
    for(const [p,q] of segments(a))for(const [u,v] of segments(b)){
      if(intersects(p,q,u,v))return 0;
      min=Math.min(min,distance(p,u,v),distance(q,u,v),distance(u,p,q),distance(v,p,q));
    }
    return min;
  }
  function clean(p){
    let q=p.slice();
    for(let round=0;round<3;round++)q=q.filter((v,i)=>{
      const a=sub(v,q[(i+q.length-1)%q.length]),b=sub(q[(i+1)%q.length],v);
      return len(a)>.08&&Math.abs(cross(a,b))>1e-5*len(a)*len(b);
    });
    return q;
  }
  function inset(p,d,outerBoundary=null){
    p=clean(p);
    if(p.length<3)return null;
    const edgeInset=(a,b)=>outerBoundary && !segments(outerBoundary).some(([u,v])=>distance(a,u,v)<1e-6&&distance(b,u,v)<1e-6) ? d/2 : d;
    const q=p.map((v,i)=>{
      const a=sub(v,p[(i+p.length-1)%p.length]),b=sub(p[(i+1)%p.length],v);
      const u=mul(a,1/len(a)),w=mul(b,1/len(b));
      const nu=[-u[1],u[0]],nw=[-w[1],w[0]],den=1+dot(nu,nw);
      const da=edgeInset(p[(i+p.length-1)%p.length],v),db=edgeInset(v,p[(i+1)%p.length]);
      if(den<.08)return [NaN,NaN];
      const mean=mul(add(nu,nw),(da+db)/(2*den));
      const diff=Math.abs(da-db)<1e-9?[0,0]:mul(sub(nu,nw),(da-db)/(2*(1-dot(nu,nw))));
      return add(v,add(mean,diff));
    });
    if(!simple(q)||area(q)<28||q.some(v=>!inside(p,v))||separation(p,q)<d*(outerBoundary ? .5 : 1)*.97)return null;
    return q;
  }
  function split(p, jagged){
    const total=area(p),edges=segments(p);
    for(let trial=0;trial<48;trial++){
      let i=integer(0,p.length-1),j=integer(0,p.length-1);
      if(i===j)continue;
      if(i>j)[i,j]=[j,i];
      const a=lerp(...edges[i],n(.20,.80)),b=lerp(...edges[j],n(.20,.80)),v=sub(b,a),length=len(v);
      if(length<19)continue;
      const normal=mul([-v[1],v[0]],1/length), bends=jagged?integer(2,5):0;
      const cut=[a];
      const amplitude=Math.min(9,length*n(.12,.24)),sign=n(0,1)<.5?-1:1;
      for(let k=1;k<=bends;k++){
        const t=(k+n(-.18,.18))/(bends+1);
        const shift=amplitude*n(.40,1)*sign*(k%2?1:-1);
        cut.push(add(lerp(a,b,t),mul(normal,shift)));
      }
      cut.push(b);
      if(cut.slice(1,-1).some(v=>!inside(p,v)))continue;
      const first=clean([a,...p.slice(i+1,j+1),b,...cut.slice(1,-1).reverse()]);
      const second=clean([b,...p.slice(j+1),...p.slice(0,i+1),a,...cut.slice(1,-1)]);
      if(!simple(first)||!simple(second)||Math.abs(area(first)+area(second)-total)>1e-4)continue;
      if(Math.min(area(first),area(second))<Math.max(100,total*.20))continue;
      if(!inset(first,gap)||!inset(second,gap))continue;
      return [first,second];
    }
    return null;
  }
  let outer,cells,pockets;
  for(let attempt=0;attempt<80;attempt++){
    const steps=integer(10,15),phase=n(0,Math.PI*2),exp=form===2?n(2.4,3.2):n(1.9,2.5);
    outer=Array.from({length:steps},(_,i)=>{
      const a=2*Math.PI*i/steps+phase+n(-.08,.08),x=Math.cos(a),y=Math.sin(a),rad=n(.88,1.10);
      return [rx*rad*Math.sign(x)*Math.abs(x)**(2/exp),ry*rad*Math.sign(y)*Math.abs(y)**(2/exp)];
    });
    if(!simple(outer))continue;
    cells=[outer];
    while(cells.length<count){
      const order=cells.map((p,i)=>({i,score:area(p)*n(.8,1.2)})).sort((a,b)=>b.score-a.score);
      let success=false;
      for(const {i} of order){
        const pair=split(cells[i],true);
        if(pair){cells.splice(i,1,...pair);success=true;break;}
      }
      if(!success)break;
    }
    if(cells.length!==count)continue;
    // Widen the inset for smaller specimens, keeping the original partition as a safe fallback.
    const desiredGap=Math.max(nominalGap,Math.min(5.5,3.2/displayScale));
    gap=nominalGap;
    pockets=cells.map(p=>inset(p,gap,outer));
    if(pockets.some(p=>!p)||pockets.some(p=>p.some(v=>!inside(outer,v))||separation(p,outer)<gap*.97))continue;
    if(pockets.some((p,i)=>pockets.some((q,j)=>j>i&&(separation(p,q)<gap*.96||inside(p,q[0])||inside(q,p[0])))))continue;
    for(let candidate=desiredGap;candidate>nominalGap+.01;candidate-=.15){
      const wider=cells.map(p=>inset(p,candidate,outer));
      if(wider.some(p=>!p)||wider.some(p=>p.some(v=>!inside(outer,v))||separation(p,outer)<candidate*.97))continue;
      if(wider.some((p,i)=>wider.some((q,j)=>j>i&&(separation(p,q)<candidate*.96||inside(p,q[0])||inside(q,p[0])))))continue;
      pockets=wider;gap=candidate;break;
    }
    break;
  }
  if(!pockets||pockets.length!==count||pockets.some(p=>!p)||pockets.some(p=>separation(p,outer)<gap*.97)||pockets.some((p,i)=>pockets.some((q,j)=>j>i&&(separation(p,q)<gap*.96||inside(p,q[0])||inside(q,p[0])))))throw Error('Cinder partition failed');
  const pose=turn*180, project=p=>rotatePoint(pose,...p);
  const polygon=p=>'M'+p.map(v=>project(v).map(fmt).join(' ')).join('L')+'Z';
  const strokeFactor=Math.min(1,gap*displayScale/3.2);
  path(polygon(outer),light,ink,1.2*strokeFactor);
  const pocket=mixHex(base,third,.42);
  for(const p of pockets)path(polygon(p),pocket,ink,0.8*strokeFactor);
  for(let i=0;i<6;i++){
    const p=project(outer[Math.floor(i*outer.length/6)]);
    anchor(...p,Math.atan2(p[1],p[0])*180/Math.PI);
  }
  return ['cinder',form,count,Math.round(aspect*100)].join('-');
},
    Byway({ n, integer, turn, light, ink, anchor, path }) {
      // A narrow, swept, three-ended body. Sample a curved centerline for
      // each limb and trace both sides at nearly constant thickness.
      const form=integer(0,2), side=n(0,1)<.5?-1:1;
      const trunk=n(80,98), junction=n(.38,.58), width=n(5.5,8.5);
      const fork=form===0?n(85,108):form===1?n(27,45):n(30,48);
      const roundBase=form===0 && n(0,1)<.65;
      const arms=[
        {angle:0,length:trunk*(1-junction),bend:side*(form===0?n(-.12,.12):n(-.48,-.23)),sway:side*n(-.12,.12),round:false},
        {angle:side*fork,length:trunk*n(.55,.78),bend:side*(form===0?n(.65,1.05):n(.18,.42)),sway:side*n(-.12,.12),round:false},
        {angle:180,length:trunk*junction,bend:side*(form===0?n(-.15,.15):n(.30,.52)),sway:side*(form===0?n(-.06,.06):n(-.52,-.30)),round:roundBase}
      ].map(a=>({...a,angle:(a.angle+360)%360})).sort((a,b)=>a.angle-b.angle);
      const add=(a,b)=>[a[0]+b[0],a[1]+b[1]], mul=(a,k)=>[a[0]*k,a[1]*k];
      const smooth=t=>t*t*(3-2*t);
      for(const a of arms){
        a.u=polar(a.angle,1); a.v=polar(a.angle+90,1);
        a.at=t=>add(mul(a.u,a.length*t),mul(a.v,a.length*(a.bend*t*t+a.sway*Math.sin(Math.PI*t)*t)));
        a.tangent=t=>{
          const d=2*a.bend*t+a.sway*(Math.sin(Math.PI*t)+Math.PI*t*Math.cos(Math.PI*t));
          const v=add(a.u,mul(a.v,d));return mul(v,1/Math.hypot(...v));
        };
        a.normal=t=>{const [x,y]=a.tangent(t);return [-y,x];};
        a.half=t=>width*.5*(a.round?1-.18*smooth(t):1-smooth(Math.max(0,(t-.68)/.32)));
        a.edge=(t,s)=>add(a.at(t),mul(a.normal(t),s*a.half(t)));
      }
      // Start each limb beyond the fork throat; use a rounded quadratic
      // join between neighboring offset curves rather than a sharp valley.
      const gaps=arms.map((a,i)=>(arms[(i+1)%3].angle-a.angle+360)%360);
      const reach=gap=>width*.5/Math.max(.24,Math.sin(gap*Math.PI/360))+width*.55;
      const start=(i,s)=>Math.min(.42,reach(gaps[s>0?i:(i+2)%3])/arms[i].length);
      const samples=[];
      for(const a of arms)for(let k=0;k<=32;k++)for(const s of [-1,1])samples.push(a.edge(k/32,s));
      const lo=[0,1].map(k=>Math.min(...samples.map(p=>p[k]))),hi=[0,1].map(k=>Math.max(...samples.map(p=>p[k])));
      const center=lo.map((v,k)=>(v+hi[k])/2),scale=94/Math.max(hi[0]-lo[0],hi[1]-lo[1]);
      const pose=turn*180+(form===2?-90:0);
      const project=p=>rotatePoint(pose,(p[0]-center[0])*scale,(p[1]-center[1])*scale);
      const f=p=>project(p).map(fmt).join(' ');
      // Cubic interpolation through sampled offset points preserves the
      // narrow width and allows inflections along the trunk.
      function trace(a,s,from,to){
        const count=12, dt=(to-from)/count; let d='';
        const derivative=t=>{
          const l=Math.max(0,t-.0005),h=Math.min(1,t+.0005);
          return mul(add(a.edge(h,s),mul(a.edge(l,s),-1)),1/(h-l));
        };
        for(let k=0;k<count;k++){
          const t=from+k*dt,u=from+(k+1)*dt,p=a.edge(t,s),q=a.edge(u,s);
          d+=`C${f(add(p,mul(derivative(t),dt/3)))} ${f(add(q,mul(derivative(u),-dt/3)))} ${f(q)}`;
        }return d;
      }
      let d='M'+f(arms[0].edge(start(0,-1),-1));
      for(let i=0;i<3;i++){
        const a=arms[i],next=arms[(i+1)%3];
        d+=trace(a,-1,start(i,-1),1);
        if(a.round){
          const tip=a.at(1),t=a.tangent(1),r=a.half(1),p=a.edge(1,-1),q=a.edge(1,1);
          d+=`C${f(add(p,mul(t,r*1.33)))} ${f(add(q,mul(t,r*1.33)))} ${f(q)}`;
        }
        d+=trace(a,1,1,start(i,1));
        const gap=gaps[i], valley=polar(a.angle+gap/2,width*.5/Math.max(.24,Math.sin(gap*Math.PI/360)));
        d+=`Q${f(valley)} ${f(next.edge(start((i+1)%3,-1),-1))}`;
        for(const t of [.48,.67]){
          const s=i%2?1:-1,p=project(a.edge(t,s)),normal=a.normal(t);
          anchor(...p,Math.atan2(normal[1]*s,normal[0]*s)*180/Math.PI+pose);
        }
      }
      path(d+'Z',light,ink,1.6);
      return ['byway',form,Math.round(junction*100),Math.round(fork),roundBase?'round':'taper'].join('-');
    },
    Bloom({ n, integer, turn, light, ink, accent, third, anchor, group, path, circle }) {
      const count = integer(3, 6), step = 360 / count;
      const pointed = n(0, 1) < 0.5, centers = integer(1, 2);
      const rear = mixHex(third, ink, 0.32);
      const aspect = n(0.75, 1);
      group(`scale(1 ${aspect})`, () => {
        for (const back of [true, false]) {
          let outline = '';
          const marks = [];
          for (let i = 0; i < count; i++) {
            const angle = turn * 180 + (i + (back ? 0.5 : 0)) * step;
            const tip = angle + step * n(-0.07, 0.07);
            const length = back ? n(39, 51) : n(43, 53);
            const shoulder = step * n(0.27, 0.35);
            const at = (a, r) => polar(a, r).map(fmt).join(' ');
            if (!i) outline = 'M' + at(angle - step / 2, 14);
            const end = at(angle + step / 2, 14);
            if (back && pointed) {
              outline += `Q${at(angle - shoulder, 28)} ${at(tip, length)} Q${at(angle + shoulder, 30)} ${end}`;
            } else {
              const control = length * 1.29 / Math.cos(shoulder * Math.PI / 180);
              outline += `C${at(tip - shoulder, control)} ${at(tip + shoulder, control)} ${end}`;
            }
            if (!back) {
              const [x, y] = polar(tip, length);
              anchor(x, y * aspect);
              if (i === 0 || n(0, 1) < 0.36) {
                // Trace an inset section of the same cubic, along its inward normal.
                const reach = length * 1.29 / Math.cos(shoulder * Math.PI / 180);
                const controls = [polar(angle-step/2,14), polar(tip-shoulder,reach),
                  polar(tip+shoulder,reach), polar(angle+step/2,14)];
                const inset = [];
                for (let j=0; j<=16; j++) {
                  const t=0.12+j*0.024, u=1-t;
                  const [a,b,c,d]=controls;
                  const derivative=a.map((v,k)=>u*u*(b[k]-v)+2*u*t*(c[k]-b[k])+t*t*(d[k]-c[k]));
                  const [dx,dy]=derivative, norm=Math.hypot(dx,dy);
                  inset.push(a.map((v,k)=>fmt(u**3*v+3*u*u*t*b[k]+3*u*t*t*c[k]+t**3*d[k]+
                    5*(k ? dx : -dy)/norm)));
                }
                marks.push('M'+inset.join('L'));
              }
            }
          }
          path(outline + 'Z', back ? rear : light);
          for (const mark of marks) path(mark, 'none', ink, 1, 0.6);
        }
      });
      if (centers === 2) circle(-5, 1, 4.4, accent);
      circle(centers === 2 ? 5 : 0, -1, centers === 2 ? 4 : 6, accent);
      return [count, pointed, centers].join('-');
    },
    Sprocket({ drive, n, integer, turn, base, light, ink, anchor, path, circle }) {
      const count = drive?.teeth ?? integer(6, 16), step = 360 / count;
      const spiky = n(0,1) < 0.21, holes = n(0,1) < 0.55;
      // Preserve the seeded draw order while choosing one root radius
      // per cog. All recessed segments lie on that same circle.
      const teeth = Array.from({ length: count }, (_, i) => {
        const a = (drive?.phase ?? turn*180) + step*i, w = step*n(0.17,0.29), r=n(42,53);
        const root = n(28,31), rough = n(0,1)<0.38;
        const tip = spiky ? r : r+n(-2,2);
        return { a, w, r, root, rough, tip };
      });
      const radius = fmt(teeth[0].root);
      let d = 'M'+pointAt(teeth[0].a-teeth[0].w,radius);
      for (let i=0; i<count; i++) {
        const { a, w, r, rough, tip } = teeth[i];
        const left = a-w, top = spiky ? a : a-w*0.72;
        if (rough) {
          // Bow the leading flank slightly instead of inserting corners.
          const [x,y] = polar(left,radius), [u,v] = polar(top,r);
          const mx=(x+u)/2, my=(y+v)/2;
          const angle=Math.atan2(my,mx)*180/Math.PI;
          d += 'Q'+pointAt(angle-(top-left)*0.1,Math.hypot(mx,my))+' '+pointAt(top,r);
        } else d += 'L'+pointAt(top,r);
        if (!spiky) d += 'L'+pointAt(a+w*0.72,tip);
        const next = teeth[(i+1)%count];
        d += 'L'+pointAt(a+w,radius)
          +'A'+radius+' '+radius+' 0 0 1 '+pointAt(next.a-next.w,radius);
        anchor(...polar(a,r));
      }
      path(d+'Z',base);
      circle(0,0,n(4,10),light,ink);
      if (holes) {
        const total=integer(4,12), radius=n(2,3.7);
        for (let i=0;i<total;i++) circle(...polar(i*360/total,19),radius,ink,'none');
      }
      return [count, spiky, holes].join('-');
    },
    Icicle({ seed, n, integer, turn, light, ink, path, anchor }) {
      // A single irregular cap feeds downward-only, rounded frozen drips.
      // The three sketch forms share a generator rather than stored silhouettes.
      const count=integer(1,4), width=count===1?n(8,14):count===2?n(23,35):n(36,49);
      const length=n(76,93), top=-length/2, tilt=n(-5,5);
      const capDepth=count===1?n(5,10):n(10,18);
      const weights=Array.from({length:count},()=>n(.75,1.25));
      const sum=weights.reduce((a,b)=>a+b,0), dominant=integer(0,count-1);
      const points=[[-width/2,top+tilt]];
      const topSteps=integer(3,6);
      for(let k=1;k<=topSteps;k++){
        const t=k/topSteps;
        points.push([-width/2+width*t,top+tilt*(1-2*t)+n(-2.4,2.4)]);
      }
      const tips=[], striations=[], fractureLanes=[];
      let right=width/2;
      for(let k=0;k<count;k++){
        const span=width*weights[k]/sum, left=right-span;
        const center=(left+right)/2, depth=k===dominant?length:n(length*.46,length*.82);
        const tipY=top+depth, drift=n(-span*.12,span*.12);
        const tipX=center+drift, tipHalf=span*n(.13,.24);
        const valley=top+capDepth+n(0,count===1?3:13);
        points.push([right-span*.07,top+depth*n(.27,.43)],
          [right-span*.16,top+depth*n(.65,.83)],
          [tipX+tipHalf,tipY-2],[tipX,tipY],[tipX-tipHalf,tipY-1],
          [left+span*.17,top+depth*n(.58,.77)]);
        if(k<count-1) points.push([left+span*.09,valley+3],[left,valley]);
        else points.push([left+span*.04,top+capDepth]);
        tips.push([tipX,tipY]);
        fractureLanes.push({center,span,depth});
        right=left;
      }
      // Generate the fractures after the silhouette so their extra random
      // draws never change the prong geometry. Each line advances downward
      // with irregular vertical runs, small sideways steps, and occasional
      // curved elbows, as in the hand-drawn specimen.
      const fractures=random('icicle-fractures:'+seed);
      const f=(lo,hi)=>lo+fractures()*(hi-lo);
      for(const {center,span,depth} of fractureLanes){
        const slots=span>=13?2:1;
        for(let slot=0;slot<slots;slot++){
          if(fractures()<.18) continue;
          const cx=center+(slots===2?(slot-.5)*span*.38:0)+f(-.06,.06)*span;
          const y=top+f(8,capDepth+7);
          const end= Math.min(top+depth*.66,y+f(7,depth*.47));
          if(end-y<5) continue;
          const segments=2+Math.floor(fractures()*4);
          const reach=span*f(.07,.18);
          const limit=span*(slots===2?.12:.24);
          const p=[[cx,y]];
          let x=cx;
          for(let m=1;m<=segments;m++){
            const t=m/segments;
            const yy=y+(end-y)*(m===segments?1:t+f(-.23,.23)/segments);
            const step=fractures()<.27?f(-.15,.15)*reach:(fractures()<.5?-1:1)*f(.35,1)*reach;
            x=Math.max(cx-limit,Math.min(cx+limit,x+step));
            p.push([x,yy]);
          }
          const smooth=fractures()<.55;
          striations.push({p,smooth,weight:f(.4,.75)});
          // A rare short offshoot near an elbow, rather than a second
          // full-length parallel stripe.
          if(segments>=3 && slots===1 && fractures()<.16){
            const start=p[1], mid=[start[0]+f(-1,1)*reach,start[1]+(end-y)*.12];
            striations.push({p:[start,mid,[mid[0]+f(-.5,.5)*reach,mid[1]+(end-y)*.10]],smooth:true,weight:f(.24,.5)});
          }
        }
      }
      const angle=turn*18, project=p=>rotatePoint(angle,...p);
      path(contour(points.map(project),i=>i<topSteps+1?.22:.32),light,ink,n(2.5,3.8));
      for(const {p,smooth,weight} of striations){
        const v=p.map(project);
        let d='M'+svgPoint(v[0]);
        for(let m=1;m<v.length;m++){
          if(smooth && m<v.length-1){
            const next=v[m+1], q=v[m], mid=q.map((c,axis)=>c+(next[axis]-c)*.32);
            d+='Q'+svgPoint(q)+' '+svgPoint(mid);
          } else d+='L'+svgPoint(v[m]);
        }
        path(d,'none',ink,weight);
      }
      for(const p of tips)anchor(...project(p));
      anchor(...project(points[0]));
      return count;
    },

    Bramble({ n, integer, turn, base, light, ink, path, anchor }) {
      const view = integer(0,2), tilt = n(0,0.23) + view*0.38;
      const count = 5 + Math.floor(n(0,1)**2 * 8);
      const length = (1-tilt)*n(34,48), width=n(6,12), bend=n(-9,9)*(1-tilt);
      const root = -length*0.42, end=root+length, foot=width*n(0.86,1.38);
      const project = (x,y) => polar(turn*180+Math.atan2(y,x)*180/Math.PI, Math.hypot(x,y));
      const p = (x,y) => project(x,y).map(fmt).join(' ');
      // Fill the rounded crown without drawing a line across the fronds.
      // The two outside tendrils start exactly where the open outline ends.
      const crown=width*(0.32+0.5*tilt);
      const stalk=`M${p(width,root)}
        C${p(width,length*0.2)} ${p(bend+foot,end-foot)} ${p(bend+foot,end)}
        C${p(bend+foot,end+foot*1.3)} ${p(bend-foot,end+foot*1.3)} ${p(bend-foot,end)}
        Q${p(bend-width,end-length/2)} ${p(-width,root)}`;
      const spread = 190 + 165*tilt;
      for (let i=0;i<count;i++) {
        const angle = -90 + spread*((i+0.5)/count-0.5) + n(-6,6);
        const length=n(33,50), waves=integer(3,5), swing=n(4,9);
        const side=n(0,1)<0.5 ? -1 : 1, lean=n(-7,7);
        // Space the roots along the unstroked quadratic cap. Fade the
        // displacement toward each tip to preserve the original landmarks.
        const u=2*i/(count-1)-1;
        const at=(t,offset=0)=>{
          const [x,y]=rotatePoint(angle,t*length,lean*t+offset);
          return p(x+width*u*(1-t),root+y-crown*(1-u*u)*(1-t));
        };
        let d='M'+at(0);
        for (let k=0;k<waves;k++) {
          const offset=side*(k%2?-1:1)*swing;
          const control=k===0 && Math.abs(u)===1
            ? p(u*width,root-5*(1-tilt)) : at((k+0.5)/waves,offset);
          d+='Q'+control+' '+at((k+1)/waves);
        }
        path(d,'none',base,4);
        if (n(0,1)<0.32) {
          const t=Math.floor(waves/2)/waves;
          path('M'+at(t)+'Q'+at(t+0.09,side*14)+' '+at(t+0.3,side*11),'none',base);
        }
        anchor(...at(1).split(' ').map(Number));
      }
      path(stalk+` Q${p(0,root-2*crown)} ${p(width,root)}Z`,light,'none');
      path(stalk,'none',ink);
      // Keep suffix details on the fronds and the rounded stalk foot bare.
      return view;
    },
    Spark({ n, integer, turn, base, ink, path, anchor }) {
      const count=integer(2,7), step=360/count, phase=turn*180;
      const gap=n(5,9);
      let clearance=Infinity;
      if (count===2) {
        // Opposing waves with staggered crests and separated, flared tails.
        // All controls stay on their own side of the hatching.
        const waist=n(9,12), offset=n(-6,6);
        // The flanks dip near the tips. A wide central interval between
        // the shoulders leaves room for a larger patch of hatching.
        clearance=14;
        for (const side of [-1,1]) {
          const p=(x,y)=>rotatePoint(phase,side*x,side*y);
          const peak=n(24,35), left=p(-n(43,52),waist+n(-4,4));
          const right=p(n(42,51),waist+n(-4,4));
          const crest=p(offset,peak), shoulder=n(17,22);
          const d=`M${left} Q${p(-32,waist-9)} ${p(-shoulder,waist)}`+
            `C${p(-10,waist+6)} ${p(offset-10,peak)} ${crest}`+
            `C${p(offset+10,peak)} ${p(12,waist+7)} ${p(shoulder,waist)}`+
            `Q${p(30,waist-8)} ${right}`;
          path(d,'none',base,4);
          anchor(...left); anchor(...right);
        }
      } else {
        for (let i=0;i<count;i++) {
          const angle=phase+i*step, mid=angle+step/2;
          const start=polar(angle+gap,n(43,51)), end=polar(angle+step-gap,n(43,51));
          const depth=n(14,21), span=n(0.29,0.46)*step;
          const control=(depth-12*Math.cos((step/2-gap)*Math.PI/180))/0.75;
          const a=polar(mid-span*0.5,control), b=polar(mid+span*0.5,control);
          path(`M${start} C${a} ${b} ${end}`,'none',base,4);
          anchor(...start);
          // Project the cubic onto its bisector. Replace its two endpoint
          // projections by the smaller one to bound the minimum analytically.
          const outer=43*Math.cos((step/2-gap)*Math.PI/180);
          const inner=control*Math.cos(span*Math.PI/360);
          clearance=Math.min(clearance,outer*0.25+inner*0.75);
        }
      }
      // Trim both sets of strokes to chords of a disk inside every scoop.
      const radius=(clearance-2.2)*n(0.83,1);
      const tilt=phase+n(-80,80), hatch=mixHex(base,ink,0.34);
      for (const angle of [tilt,tilt+n(48,108)]) {
        const strokes=integer(2,radius>10 ? 5 : 4);
        const spread=n(0.43,0.77)*radius;
        for (let i=0;i<strokes;i++) {
          const y=spread*(2*(i+n(-0.1,0.1))/(strokes-1)-1);
          const half=Math.sqrt(radius*radius-y*y);
          const axis=angle+n(-5,5);
          const from=rotatePoint(axis,-half*n(0.75,1),y);
          const to=rotatePoint(axis,half*n(0.75,1),y);
          path(`M${from}L${to}`,'none',hatch,2,n(0.62,0.86));
        }
      }
      return count;
    },
    Yolk({ n, turn, light, accent, ink, path, anchor, circle, seed }) {
      const twin = random('yolk-count:' + seed)() < 0.01;
      const aspect = n(twin ? 0.7 : 0.51,1);
      const points = Array.from({length:10}, (_,i) => {
        const [x,y] = polar(i*36, n(twin ? 42 : 32,56));
        return polar(turn*180+Math.atan2(y*aspect,x)*180/Math.PI,Math.hypot(x,y*aspect));
      });
      path(contour(points),light,ink,n(2,5));
      points.forEach((p,i) => { if (i%2===0) anchor(...p.map(x=>x*0.94)); });
      const radius = twin ? n(10,14) : n(10,Math.min(18,aspect*25));
      const offset = twin ? radius+1.4 : n(-12,12);
      circle(...polar(turn*180,offset),radius,accent);
      if (twin) circle(...polar(turn*180,-offset),radius,accent);
      return twin ? 'double' : 'single';
    },
    Krait({ seed, n, integer, turn, light, ink, accent, path, circle, anchor }) {
      // Keep the legacy random stream intact for specimens not selected for
      // the additional posture, including their markings and attachments.
      const legacyShape = integer(0,2), pattern = integer(0,2);
      const shape = random('krait-tight-coil:' + seed)() < 0.25 ? 3 : legacyShape;
      const girth = n(6,9), amplitude = n(12,18), phase = n(-0.6,0.6);
      if (shape===3) {
        const radius=n(25,27), aspect=n(1.04,1.12);
        const endAngle=n(-137,-133), startAngle=n(205,210);
        const width=n(10.5,12), headWidth=n(18,20), headLength=n(17,19);
        const taper=n(0.40,0.50);
        // A single polar curve contracts smoothly into the neck; the cubic
        // radial contraction has zero first and second derivatives at onset.
        const spine=t=>{
          const u=Math.max(0,(t-0.69)/(1-0.69));
          const r=radius*(1-0.57*u*u*u);
          const [x,y]=polar(startAngle+(endAngle-startAngle)*t,r);
          return [x,y*aspect];
        };
        const frame=t=>{
          const [x,y]=spine(t), [u,v]=spine(t+0.00001);
          return [x,y,Math.atan2(v-y,u-x)*180/Math.PI];
        };
        const local=(t,side,forward=0)=>{
          const [x,y,angle]=frame(t);
          const [dx,dy]=rotatePoint(angle,forward,side);
          return rotatePoint(turn*180,x+dx,y+dy);
        };
        // Retain a stout neck so the tucked head blends into the coil.
        const bodyWidth=t=>{
          const z=Math.max(0,Math.min(1,(t-0.64)/0.36));
          return width*(0.025+0.975*Math.sin(Math.PI*t/2)**taper)*
            (1-0.15*z*z*(3-2*z));
        };
        const section=(t,side)=>local(t,side*bodyWidth(t));
        const edge=side=>Array.from({length:65},(_,i)=>section(i/64,side));
        const openContour=points=>{
          const at=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t).join(' ');
          let d='M'+points[0].join(' ');
          for (let i=1;i<points.length-1;i++) {
            const p=points[i];
            d+='L'+at(p,points[i-1],0.42)+'Q'+p.join(' ')+' '+at(p,points[i+1],0.42);
          }
          return d+'L'+points.at(-1).join(' ');
        };
        // Open fill paths do not stroke their implicit closing edge.
        // Head and body share the same neck endpoints.
        const body=[...edge(1).reverse(),...edge(-1)];
        const join=side=>section(1,side);
        const tangent=side=>{
          const p=join(side), q=section(0.9999,side);
          const d=p.map((v,i)=>v-q[i]), m=Math.hypot(...d);
          return p.map((v,i)=>v+5*d[i]/m);
        };
        const center=headLength*0.7;
        const at=(side,forward)=>local(1,side,forward);
        const p=(side,forward)=>at(side,forward).join(' ');
        const k=0.5522847498, nose=headLength;
        let head='M'+join(1).join(' ');
        head+='C'+tangent(1).join(' ')+' '+p(headWidth,center-6)+' '+p(headWidth,center);
        head+='C'+p(headWidth,center+k*nose)+' '+p(k*headWidth,center+nose)+' '+p(0,center+nose);
        head+='C'+p(-k*headWidth,center+nose)+' '+p(-headWidth,center+k*nose)+' '+p(-headWidth,center);
        head+='C'+p(-headWidth,center-6)+' '+tangent(-1).join(' ')+' '+join(-1).join(' ');
        path(openContour(body),light);
        // A short fill-only bridge covers any antialiasing gap between the
        // two open fills without erasing either side of the neck outline.
        const bridge=[local(1,-bodyWidth(1)*0.7,-1),local(1,bodyWidth(1)*0.7,-1),
          local(1,bodyWidth(1)*0.7,1),local(1,-bodyWidth(1)*0.7,1)];
        path('M'+bridge.join('L')+'Z',light,'none');
        const count=integer(4,8);
        for (let i=1;i<=count;i++) {
          const t=0.86*(i+n(-0.16,0.16))/(count+1);
          if (pattern===1) {
            const w=n(0.012,0.026);
            const corners=[section(t-w,-1),section(t-w,1),section(t+w,1),section(t+w,-1)];
            path('M'+corners.join('L')+'Z',accent,ink,1);
          } else if (pattern===2) {
            circle(...section(t,n(-0.32,0.32)),bodyWidth(t)*n(0.2,0.43),ink,'none');
          }
        }
        // Keep the face in front of adjacent turns, but do not close its
        // stroke across the neck. The cubic starts along the body tangent.
        path(head,light);
        for (const side of [-1,1]) circle(...at(side*headWidth*0.29,center+headLength*0.18),1.65,ink,'none');
        for (const t of [0,0.23,0.46,0.68]) anchor(...section(t,1));
        return 'tight-coil-'+pattern;
      }
      const spine = t => {
        if (shape===2) return polar(390*t, 47-34*t);
        return [t*92-46, amplitude*Math.sin(phase+t*(shape ? 2.4 : 1.3)*Math.PI)];
      };
      const section = (t,side,forward=0) => {
        const [x,y]=spine(t), [u,v]=spine(t+0.001);
        const angle=Math.atan2(v-y,u-x)*180/Math.PI;
        const [dx,dy]=rotatePoint(angle,forward,side*girth*(0.12+0.88*Math.sqrt(t)));
        return rotatePoint(turn*180,x+dx,y+dy);
      };
      const edge = side => Array.from({length:49}, (_,i) => section(i/48,side));
      const head = Array.from({length:9}, (_,i) => section(1,Math.cos(i*Math.PI/8),girth*Math.sin(i*Math.PI/8)));
      path(contour([...edge(1),...head,...edge(-1).reverse()]),light);
      const count=integer(4,8);
      for (let i=1;i<=count;i++) {
        const t = (i+n(-0.16,0.16))/(count+1);
        if (pattern===1) {
          const width=n(0.012,0.026);
          const corners = [section(t-width,-1),section(t-width,1),section(t+width,1),section(t+width,-1)];
          path('M'+corners.join('L')+'Z',accent,ink,1);
        } else if (pattern===2) circle(...section(t,n(-0.32,0.32)),girth*n(0.2,0.43)*Math.sqrt(t),ink,'none');
      }
      for (const side of [-1,1]) circle(...section(1,side*0.4,1),1.45,ink,'none');
      for (const t of [0,0.27,0.54,0.8]) anchor(...section(t,-1));
      return ['extended','wave','coil'][shape]+'-'+pattern;
    },
    Axon({ n, integer, turn, base, light, ink, group, path, anchor }) {
      const choice = n(0, 1);
      const form = choice < 0.31 ? 'directional' : choice < 0.56 ? 'synaptic pair' : 'radial';
      oriented(turn * 180, group, anchor, pin => {
        if (form === 'synaptic pair') {
          const gap = Number(fmt(n(5.4, 7.4)));
          const sideOfBend = n(0, 1) < 0.5 ? -1 : 1;
          const steepSide = n(0, 1) < 0.5 ? -1 : 1;
          for (const side of [-1, 1]) {
            const steep = side === steepSide;
            const x = n(32, 39);
            const y = n(-5, 8);
            const tilt = (steep ? n(38, 55) : n(-7, 7)) * sideOfBend * side;
            const w = n(8, 11), h = n(7, 12);
            const tip = [gap, 0];
            group(`scale(${side} 1) rotate(${tilt} ${gap} 0)`, () => {
              path(`M${svgPoint(tip)}C${gap + 11} ${y - 5} ${x - 11} ${y - 7} ${x - 5} ${y - 4}
                C${x - 1} ${y - h * 1.22} ${x + w} ${y - h * 1.27} ${x + w} ${y - 1}
                C${x + w + 2} ${y + h * 0.89} ${x + 3} ${y + h * 1.27} ${x - 2} ${y + h * 0.74}
                C${x - 6} ${y + 3} ${gap + 11} ${y + 5} ${svgPoint(tip)}Z`, light, ink, 2.7);
              if (n(0, 1) < 0.72) {
                path(`M${x + w * 0.59} ${y - h * 0.46}Q${x + w * 0.87} ${y + h * 0.15} ${x + w * 0.19} ${y + h * 0.48}`,
                  'none', base, 2);
              }
            });
            const [pinX, pinY] = rotatePoint(tilt, x + w - gap, y);
            pin(side * (gap + pinX), pinY);
          }
          path('M-2.5 -3.8L-3.7 -6.6M2.7 -3.4L4.1 -5.4M-2.7 3.6L-3.8 5.7M2.1 4.1L3.1 7.2',
            'none', ink, 1.65);
          return;
        }

        const directional = form === 'directional';
        const radialCount = directional ? 0 : integer(4, 6);
        const axes = directional
          ? [n(-143, -132), n(-96, -83), n(-48, -36), n(72, 99)]
          : Array.from({ length: radialCount }, (_, i) => (i + 0.5) / radialCount * 360);
        if (!directional) {
          const gap = 360 / axes.length;
          for (let i = 0; i < axes.length; i++) axes[i] += n(-0.17, 0.17) * gap;
        }
        const rx = n(11, 17), ry = n(12, 18);
        const ellipse = a => {
          const [x, y] = polar(a, 1);
          return [rx * x, ry * y];
        };
        const arms = axes.map((a,i) => {
          const prev = axes[i - 1] ?? axes.at(-1) - 360, next = axes[i + 1] ?? axes[0] + 360;
          const halfWidth = Math.min(n(10, 18), 0.31 * Math.min(a - prev, next - a));
          const tail = directional && i === 3;
          const far = tail ? n(54, 59) : directional ? n(36, 52) : n(34, 57);
          const bendLimit = Math.min(13, 0.19 * Math.min(a - prev, next - a));
          const bend = n(-bendLimit, bendLimit), mid = n(-5, 5);
          const tipWidth = n(0, 1) < 0.70 ? n(0.55, 1.6) : n(2.0, 3.5);
          const shaft = n(1.4, 3.9);
          const local = (x,y) => rotatePoint(a,x,y);
          const baseLeft = ellipse(a - halfWidth), baseRight = ellipse(a + halfWidth);
          const middleX = far * 0.55;
          const [axisX, axisY] = local(1, 0);
          const betweenBase = (point, f) => {
            const projection = point[0] * axisX + point[1] * axisY;
            return projection + (middleX - projection) * f;
          };
          const section = side => [
            local(middleX, mid + side * shaft),
            local(far * 0.74, bend - mid * 0.12 + side * shaft),
            local(far - tipWidth, bend + side * tipWidth),
          ];
          const away = section(-1), back = section(1);
          const tip = local(far, bend);
          const shape = 'C' + [local(betweenBase(baseLeft, 0.36), -shaft - 1),
            local(betweenBase(baseLeft, 0.77), mid - shaft * 1.18), away[0]].map(svgPoint).join(' ') +
            'C' + [local(far * 0.60, mid - shaft * 0.92), away[1], away[2]].map(svgPoint).join(' ') +
            'Q' + [local(far + tipWidth, bend), back[2]].map(svgPoint).join(' ') +
            'C' + [back[1], local(far * 0.60, mid + shaft * 0.92), back[0]].map(svgPoint).join(' ') +
            'C' + [local(betweenBase(baseRight, 0.77), mid + shaft * 1.18),
              local(betweenBase(baseRight, 0.36), shaft + 1), baseRight].map(svgPoint).join(' ');
          pin(...tip);
          return { a, halfWidth, baseLeft, shape };
        });
        const arc = (from, next, wrap = 0) => {
          const degrees = next.a + wrap - next.halfWidth - from.a - from.halfWidth;
          return `A${rx} ${ry} 0 ${degrees > 180 ? 1 : 0} 1 ${svgPoint(next.baseLeft)}`;
        };
        let outline = 'M' + svgPoint(arms[0].baseLeft) + arms[0].shape;
        for (let i = 1; i < arms.length; i++) outline += arc(arms[i - 1], arms[i]) + arms[i].shape;
        path(outline + arc(arms.at(-1), arms[0], 360) + 'Z', light, ink, 2.6);
        const dir = n(0, 1) < 0.5 ? -1 : 1;
        group(`rotate(${fmt(n(-55, 55))}) scale(${dir} 1)`, () => {
          const y = ry * n(0.36, 0.57);
          path(`M${-rx * 0.27} ${-y} Q${-rx * 0.77} -1 ${-rx * 0.27} ${y}`, 'none', base, 2);
          if (n(0, 1) < 0.44) path(`M${rx * 0.24} ${-y * 0.77} Q${rx * 0.67} 1 ${rx * 0.32} ${y * 0.65}`, 'none', base, 2);
        });
      });
      return form;
    },
    Nimbus({ n, integer, turn, base, light, accent, third, ink, path, anchor }) {
      const count=integer(2,4), multi=n(0,1)<0.5;
      const colors=multi ? [base,third,accent,light] : [base,mixHex(base,ink,0.38),light,mixHex(base,light,0.45)];
      if (n(0,1)<0.5) colors.reverse();
      const clouds=[];
      for (let j=0;j<count;j++) {
        const x=(j/(count-1)-0.5)*37, y=n(-9,9);
        const rx=n(27,35), ry=n(18,32), lobes=integer(6,9);
        const at=(a,r)=>{
          const [u,v]=polar(a,r);
          return rotatePoint(turn*180,x+rx*u,y+ry*v);
        };
        let d='M'+at(0,0.84);
        for (let i=0;i<lobes;i++) {
          const step=360/lobes, a=step*(i+0.5);
          d+='Q'+at(a,n(1.19,1.62))+' '+at(a+step/2,i===lobes-1?0.84:n(0.68,0.94));
          const p=at(a,1);
          if (Math.hypot(...p)>35) anchor(...p);
        }
        clouds.push(d+'Z');
      }
      // Paint all edges first. Opaque, overlapping masses cover every
      // internal seam while keeping the outside edge of their union.
      for (const d of clouds) path(d,'none',ink,4);
      clouds.forEach((d,i)=>path(d,colors[i],'none'));
      return count+'-'+multi;
    },
    Lattice({ n, integer, turn, base, light, accent, ink, path, anchor }) {
      const weave=n(0,1)<0.5, count=integer(3,weave?5:7), phase=integer(0,1);
      const slope=weave ? n(-0.16,0.16) : n(0.48,1.1);
      const spacing=60/(count-1), width=spacing*n(0.16,0.24);
      const coords=Array.from({length:count},(_,i)=>i*spacing-30+n(-1.4,1.4));
      const at=(x,y)=>rotatePoint(turn*180,(x+slope*y)/(1+Math.abs(slope)*0.6),y);
      function strand(vertical,c,start,end,color,bridge=false) {
        const p=(u,v) => vertical ? at(v,u) : at(u,v);
        if (!weave) path('M'+p(start,c)+'L'+p(end,c),'none',color,4);
        else {
          const [a,b,d,e]=[p(start,c-width),p(end,c-width),p(end,c+width),p(start,c+width)];
          path('M'+[a,b,d,e].join('L')+'Z',color,'none');
          path(`M${a}L${b}M${d}L${e}`,'none',ink);
        }
        if (!bridge) {
          anchor(...p(start,c));
          anchor(...p(end,c));
        }
      }
      for (const vertical of [false,true])
        for (const c of coords) strand(vertical,c,n(-46,-38),n(38,46),vertical?accent:weave?light:base);
      if (weave) coords.forEach((x,i) => coords.forEach((y,j) => {
        if ((i+j)%2===phase) strand(false,y,x-width-2,x+width+2,light,true);
      }));
      return weave ? 'woven' : 'lines';
    },
    Glitch({ n, integer, turn, base, accent, light, group, path, circle, rect, anchor }) {
      const mode=integer(0,2);
      oriented(turn*180,group,anchor,pin => {
        if (!mode) {
          // Slice a solid, pointed shield. Only the narrow stolen bands
          // move, leaving matching gaps between the intact large pieces.
          const width=n(29,40), shoulder=n(-21,-13);
          const edge=y=>y<shoulder ? width*(y+43)/(shoulder+43) :
            y<12 ? width-(y-shoulder)*0.14 : (width-(12-shoulder)*0.14)*(44-y)/32;
          const section=(top,bottom,offset,fill)=>{
            const levels=[top,...[shoulder,12].filter(y=>y>top && y<bottom),bottom];
            const side=sign=>levels.map(y=>[offset+sign*edge(y),y]);
            path('M'+side(-1).concat(side(1).reverse()).join('L')+'Z',fill);
          };
          let top=-43;
          for (const y of [n(-28,-20),n(-10,-3),n(7,14),n(22,28)]) {
            const height=n(3,6), shift=(n(0,1)<0.5?-1:1)*n(11,24);
            section(top,y,0,light);
            section(y+0.6,y+height-0.6,shift,accent);
            pin(shift+Math.sign(shift)*edge(y),y);
            top=y+height;
          }
          section(top,44,0,light);
          pin(0,-43); pin(0,44);
        } else if (mode===1) {
          const radius=n(9,14), count=integer(2,4);
          for (let i=0;i<count;i++) {
            const a=i ? i*360/count+n(-32,32) : 0;
            const r=i ? n(24,43) : n(50,60), w=n(1.5,4);
            group(`rotate(${a})`,()=>path(`M0 ${-w}H${r}V${w}H0Z`,accent));
            pin(...polar(a,r));
          }
          circle(0,0,radius,light);
        } else {
          const size=n(8,12);
          for (let x=-2;x<=2;x++) for (let y=-2;y<=2;y++)
            if (Math.abs(x)+Math.abs(y)<=1 || n(0,1)<0.45)
              rect((x-0.5)*size,(y-0.5)*size,size,size,n(0,1)<0.5?base:accent);
          for (const a of [0,90,270]) {
            const end=integer(3,5)*size, row=integer(-1,1)*size;
            group(`rotate(${a})`,()=>rect(0,row-size/2,end,size,base));
            pin(...rotatePoint(a,end,row));
          }
        }
      });
      return mode;
    },
    Eddy({ n, integer, turn, base, accent, group, path, anchor }) {
      const mode=integer(0,2);
      const turns=mode===2 ? n(1.02,1.65) : n(1.16,2.45);
      const growth=n(0.81,1.38), aspect=n(0.68,1.2);
      oriented(turn*180,group,anchor,pin => {
        // Ease the radial growth to zero at the exit so the tail starts
        // tangent to the last turn. Each successive turn stays outside it.
        function spiral(x,y,r,down=false) {
          let d='';
          for (let i=0;i<=112;i++) {
            const t=i/112, progress=t**growth;
            const eased=progress<0.9 ? progress : 1-5*(1-progress)**2-0.05;
            const radius=2+(r-2)*eased/0.95;
            const angle=(down?180:-90)+(down?-1:1)*turns*360*(t-1);
            const [u,v]=polar(angle,radius);
            d+=(i?'L':'M')+[fmt(x+u),fmt(y+v*aspect)];
          }
          return d;
        }
        if (mode===0) {
          const r=n(17,30), x=-48+r, y=n(-1,15), top=fmt(y-r*aspect);
          const length=n(34,55), lift=n(-20,22), tip=top+lift;
          const bend=n(-21,-3);
          // A horizontal departure feeds a single uninterrupted sweep.
          const d=spiral(x,y,r)+`C${x+r} ${top} ${length-22} ${top+bend} ${length} ${tip}`;
          path(d,'none',base,4);
          pin(length,tip); pin(x-r,y); pin(x,y+r*aspect);
        } else if (mode===1) {
          // Two opposed tails peel away from a common vortex. The lower
          // sweep leaves from the left, the upper contour hugs the right.
          const r=n(16,23), h=r*aspect, shell=r+n(6,10);
          const bottom=n(43,57), top=-n(43,56), lean=n(-10,8);
          const d=spiral(0,0,r,true)+`C${-r} ${h+9} ${lean+22} ${h+2} ${lean+13} ${bottom}`;
          path(d,'none',base,4);
          const start=n(16,26), reach=n(3,16);
          path(`M${shell-5} ${start} C${shell-5} ${start-8} ${shell+4} 1 ${shell} -8`+
            `C${shell-6} ${-h-16} ${-reach} ${-h-3} ${-reach} ${top}`,'none',base,4);
          path(`M${-shell} 5 C${-shell-6} ${-h} ${-reach-7} ${-h-1} ${-reach-7} ${top+10}`,'none',accent);
          pin(lean+13,bottom); pin(-reach,top); pin(shell,-8);
        } else {
          // Nested, open leaf contours taper toward the same two corners.
          // A common shear and bow preserve their ordering.
          const r=n(12,16), x=-52+r, h=n(18,26), end=n(37,51);
          const drop=n(23,41), arch=n(-5,6), tailY=drop*0.42;
          const wave=(t,level)=>{
            const u=x+(end-x)*t;
            // Both the baseline and the width start flat. The first
            // quarter of the lower contour carries the tail into the leaf.
            const center=tailY-drop*t*t*(3-2*t)+arch*Math.sin(Math.PI*t)**2;
            const width=h*Math.sin(Math.PI*t)**1.65;
            return [fmt(u),fmt(center+width*level)];
          };
          const coil=spiral(x,tailY+r*aspect,r);
          const edge=Array.from({length:65},(_,i)=>wave(i/64,1));
          path(coil+'L'+edge.slice(1).join('L'),'none',base,4);
          const pairs=integer(3,4);
          for (let i=0;i<pairs;i++) {
            for (const side of [-1,1]) {
              if (i===0 && side===1) continue;
              const level=side*(1-i/(pairs+0.15));
              const start=0.16+i*0.083+n(0,0.046), stop=0.94-i*0.082-n(0.01,0.06);
              const points=Array.from({length:49},(_,j)=>wave(start+(stop-start)*j/48,level));
              path('M'+points.join('L'),'none',i%2?accent:base,i?2:4);
            }
          }
          pin(...edge.at(-1)); pin(x-r,tailY+r*aspect); pin(...wave(0.5,-1));
        }
      });
      return mode;
    },
    Gyoza({ n, integer, turn, light, group, path, anchor }) {
      // Retain the full crescent and round dumpling; omit the thin crescent.
      const form=integer(1,2), w=form===1?n(39,50):n(29,39), h=form===1?n(28,41):n(28,39);
      const count=integer(5,12), skew=n(-9,9), asymmetry=n(-0.15,0.15);
      oriented(turn*180,group,anchor,pin => {
        const at=(angle,depth=0) => {
          const [x,y]=polar(angle,1);
          return [(w+depth)*x,(h+depth)*y*(1+asymmetry*x)+skew*x];
        };
        let d='M'+at(180);
        const steps=form===2 ? count*2 : count;
        for (let i=0;i<steps;i++) {
          const a=180+i*180/count, b=a+180/count;
          const tip=at((a+b)/2,n(9,17));
          d+='Q'+tip+' '+at(b);
          pin(...at((a+b)/2,6));
        }
        if (form===1) d+=`Q0 ${h*0.79} ${at(180)}`;
        path(d+'Z',light);
        const start=integer(217,225);
        path(`M${at(start,-9)}A${w-9} ${h-9} 0 0 1 ${at(540-start,-9)}`);
        if (form===2) {
          const left=-w*n(0.53,0.74), right=w*n(0.53,0.74), mid=n(-5,5);
          path(`M${left} ${n(-5,2)} Q${mid} ${h*n(0.88,1.3)} ${right} ${n(-2,5)} M${left*0.82} 0 Q${mid} ${-h*n(0.18,0.48)} ${right*0.82} 0`);
        }
      });
      return form;
    },
    Xyloid({ n, integer, turn, base, accent, ink, group, path, anchor }) {
      const pointed=n(0,1)<0.46, width=n(31,50), height=n(22,33);
      const trunk=n(4,10), lean=n(-7,7), wood=mixHex(accent,'#8b5c40',0.16);
      oriented(turn*46,group,anchor,pin => {
        const bumps=integer(9,15), crown=[];
        for (let i=0;i<bumps*2;i++) {
          const [x,y]=polar(i*180/bumps,i%2?n(1,1.24):n(0.77,0.94));
          crown.push([x*width,y*height-19]);
          if (i%2 && y<0.4) pin(x*width*0.94,y*height*0.94-19);
        }
        path(contour(crown,pointed?0.07:0.37),base);
        const roots=integer(2,5);
        let d=`M${-trunk} 2 Q${lean} 21 ${lean-trunk} 34`;
        for (let i=0;i<roots;i++) {
          const t=i/(roots-1)-0.5, x=lean+t*42, y=n(42,55);
          d+=`Q${x} 40 ${x} ${y} Q${x*0.82} 41 ${lean+(t+0.5/(roots-1))*trunk*1.6} 32`;
          pin(x,y);
        }
        path(d+`Q${lean+trunk} 20 ${trunk} 0 L0 -13Z`,wood);
        const split=n(-0.21,0.21)*width, arms=integer(2,4);
        const forkY=n(-20,-10);
        path(`M0 4 Q${split*0.2} -6 ${split} ${forkY}`,'none',ink);
        for (let i=0;i<arms;i++) {
          const t=i/(arms-1)*2-1;
          const x=width*(t*n(0.39,0.64)+n(-0.08,0.08));
          const y=-19-height*n(0.24,0.67)*(1-0.52*Math.abs(t));
          const midX=(x+split)/2+n(-4,4), midY=(forkY+y)/2+n(-3,3);
          path(`M${split} ${forkY} Q${midX} ${forkY+4} ${midX} ${midY} T${x} ${y}`,'none',ink);
          if (n(0,1)<0.45)
            path(`M${midX} ${midY} q${n(-7,7)} -2 ${n(-9,9)} ${n(-11,-5)}`,'none',ink,1);
        }
        path(`M0 -3Q${lean} 14 ${lean} 29`,'none',ink,1);
      });
      return pointed ? 'angular' : 'lobed';
    },
    Uvula({ n, integer, turn, base, group, path, anchor }) {
      const teeth=integer(0,3), aspect=n(0.7,1.06), radius=n(29,35);
      oriented(turn*180,group,anchor,pin => {
        const at=(a,r) => {
          const [x,y]=polar(a,r);
          return [x,y*aspect];
        };
        const shell=Array.from({length:12},(_,i)=>at(i*30,n(43,55)));
        shell.forEach(([x,y],i)=>{ if (!(i%2)) pin(x*0.96,y*0.96); });
        // Opposite winding cuts out the cavity, including the spaces between teeth.
        const count=integer(4,8), arc=n(100,174), bend=n(-6,6);
        const width=n(6,11), tip=n(-1,7)*aspect;
        let hole='M'+at(250,radius);
        const start=90+arc/2;
        const curve = a => `A${radius} ${radius*aspect} 0 0 0 ${at(a,radius)}`;
        hole+=curve(start);
        if (!teeth) hole+=curve(start-arc);
        else for (let i=0;i<count;i++) {
          const a=start-i*arc/count, b=a-arc/count, r=radius-n(6,10);
          if (teeth===1) hole+='Q'+at((a+b)/2,r-6)+' '+at(b,radius);
          if (teeth===2) hole+='L'+at((a+b)/2,r)+'L'+at(b,radius);
          if (teeth===3) hole+='L'+at(a-2,r)+'L'+at(b+2,r)+'L'+at(b,radius);
        }
        hole+=curve(-70);
        hole+=`C5 -12 ${bend+width*2} ${tip+7} ${bend} ${tip}
          C${bend-width*2} ${tip+7} -5 -12 ${at(250,radius)}Z`;
        path(contour(shell)+hole,base);
      });
      return teeth;
    },
    Fjord({ n, integer, turn, base, third, palette, group, path, anchor }) {
      const form=integer(0,2);
      // Keep mountain bases nearly level; the inlet-only silhouette can lean.
      // The broad bay has a naturally uneven base, so allow less additional tilt.
      const tiltLimit = form === 0 ? 32 : form === 1 ? 13 : 5;
      oriented(turn*tiltLimit,group,anchor,pin => {
        if (form===0) {
          const steps=integer(4,7), bend=n(1,15);
          let d=`M-32 -40 C${bend} -35 -27 40 3 46 Q20 49 30 34`;
          for (let i=0;i<steps;i++) {
            const y=34-78*i/steps, x=27-i*32/steps;
            d+=`L${x-n(7,13)} ${y-3} L${x-32/steps} ${y-78/steps}`;
            pin(x,y);
          }
          path(d+'Q-35 -54 -32 -40Z',base);
          pin(-32,-40);
          pin(3,46);
          return;
        }
        const brightness = c => c.slice(1).match(/../g).reduce((sum,x,i)=>sum+parseInt(x,16)*[0.21,0.72,0.07][i],0);
        const water=mixHex([...palette].sort((a,b)=>brightness(b)-brightness(a))[0],'#ffffff',0.42);
        if (form===2) {
          const leftPeak = [n(-18,-12), n(-50,-41)];
          const rightPeak = [n(34,42), n(-47,-34)];
          const bayEdge = n(-48,-42);
          const bayDepth = n(29,36);
          const leftFoot = n(-10,-3);
          const bend = n(16,23);
          const rockStep = n(2,5);

          // Use the rock edges for the shared shores, then close the water
          // around the open lobe at the foot of the left outcrop.
          const inlet = [-7,-17];
          const lip = [-38,9];
          const rightFoot = [-16,bayDepth];
          const rightShoulder = [bend-1,-7];
          const leftShore = `C-6 -10 ${leftFoot-1} -4 ${leftFoot} -1
            C-17 1 -29 4 ${lip.join(' ')}`;
          const rightShore = `C6 ${bayDepth-2} ${bend+13} 10 ${rightShoulder.join(' ')}`;
          path(`M${inlet.join(' ')}${leftShore}
            C${bayEdge} 14 ${bayEdge-3} 23 ${bayEdge+1} ${bayDepth-7}
            C${bayEdge+7} ${bayDepth+2} -24 ${bayDepth+5} ${rightFoot.join(' ')}
            ${rightShore} C${bend-7} -14 1 -17 ${inlet.join(' ')}Z`, water);
          path(`M${inlet.join(' ')}${leftShore}
            L-32 -3 -29 -13 ${-29+rockStep} -16 -24 -30
            Q${leftPeak[0]-4} ${leftPeak[1]+4} ${leftPeak.join(' ')}
            C${leftPeak[0]+6} ${leftPeak[1]+1} -10 -30 ${inlet.join(' ')}Z`, base);
          path(`M${rightFoot.join(' ')}${rightShore}
            L${bend+3} -18 ${bend+7} -24 ${bend+6} -28
            Q${rightPeak[0]-5} ${rightPeak[1]+1} ${rightPeak.join(' ')}
            Q${rightPeak[0]+5} ${rightPeak[1]-3} 43 -20
            L44 2 ${44-rockStep} 7 44 23 45 38
            Q49 49 37 46 L10 38 -5 ${bayDepth+3}Z`, third);
          pin(...leftPeak); pin(...rightPeak); pin(...lip); pin(45,38);
          return;
        }

        const left=[n(-45,-30),n(-50,-35)], right=[n(32,45),n(-54,-40)];
        const w=n(6,10);
        const bank = x => `M${x-9} -14 l16 9 -9 9 12 6 -8 8 7 6 -14 10`;
        const rim = x => [[x-9,-14],[x+7,-5],[x-2,4],[x+10,10],[x+2,18],[x+9,24],[x-5,34]];
        path('M'+[...rim(-w),...rim(w).reverse()].join('L')+'Z',water,'none');
        path(bank(-w)+`L-48 43 Q-48 12 ${left}Z`,base);
        path(bank(w)+`L48 45 Q49 0 ${right}Z`,third);
        pin(...left); pin(...right); pin(-48,43); pin(48,45);
      });
      return form;
    },
    Echo({ n, integer, turn, base, ink, group, path, anchor }) {
      const form=integer(0,3), angle=n(0,360);
      // One guaranteed repeat plus a Poisson draw (Knuth's product method).
      let repeats=1;
      for (let product=n(0,1);product>Math.exp(-1.45);product*=n(0,1)) repeats++;
      const spacing=Math.min(n(10,16),44/repeats);
      const radius=50-spacing*repeats/2;
      const count=[10,5,3,12][form], aspect=n(0.7,1.03);
      const points=Array.from({length:count},(_,i)=>{
        const r=form===0 && i%2 ? n(0.43,0.73) : n(0.9,1.1);
        const [x,y]=polar(turn*180+i*360/count,r*radius);
        return [x,y*aspect];
      });
      if (form===1) {
        const tip=n(0.86,1.15)*radius, back=-radius*n(0.72,1.04);
        const notch=back+n(0.28,0.64)*radius, upper=radius*aspect*n(0.78,1.1), lower=radius*aspect*n(0.78,1.1);
        const offset=n(-0.12,0.12)*radius;
        points.splice(0,5,[tip,offset],[back,-upper],[notch,offset+n(-0.12,0.12)*radius],[back+n(-0.1,0.1)*radius,lower]);
      }
      const d=contour(points,[0.25,0.25,0.05,0.48][form]);
      for (let i=repeats;i>=0;i--) {
        const [x,y]=polar(angle,(i-repeats/2)*spacing), fade=0.58*i/repeats;
        group(`translate(${x} ${y})`,()=>path(d,mixHex(base,'#ffffff',fade),mixHex(ink,'#ffffff',fade)));
        if (i===0 || i===repeats) for (const [u,v] of points) {
          if (x*u+y*v>=0) anchor(x+u*0.9,y+v*0.9);
        }
      }
      return form;
    },
    Mirth({ n, turn, light, accent, ink, group, path, anchor }) {
      const w=n(36,51), h=n(35,50), span=n(58,80), depth=Math.min(n(9,15),(h-8)*(1-Math.cos(span*Math.PI/180))*0.64);
      oriented(turn*180,group,anchor,pin => {
        const boundary = (a,inset) => {
          const [x,y]=polar(a,1);
          return [x*(w-inset),y*(h-inset)];
        };
        const shell=Array.from({length:16},(_,i)=>boundary(i*22.5,n(-3,1)));
        path(contour(shell),light);
        shell.forEach(([x,y],i)=>{if (i%3===0) pin(x,y);});
        const start=90-span, end=90+span+n(-6,6);
        const rim=[], inside=[];
        for (let i=0;i<=22;i++) {
          const t=i/22, a=start+t*(end-start);
          const [x,y]=boundary(a,8);
          rim.push([x,y]);
          inside.unshift([x,y-depth*4*t*(1-t)]);
        }
        path('M'+rim.concat(inside).join('L')+'Z',mixHex(accent,ink,0.24));
      });
      return Math.floor((turn+1)*2);
    },
    Lyric({ n, integer, turn, base, accent, light, group, path, circle, anchor }) {
      const arch=n(0,1)<0.46, count=integer(3,4), radius=n(9,14);
      const spread=n(10,15), bend=n(0,11);
      let elongated=false;
      oriented(turn*180,group,anchor,pin => {
        for (let i=0;i<count;i++) {
          const t=i-(count-1)/2, x=n(29,46), y=(arch?2:-23)+spread*t;
          const color=n(0,1)<0.52 ? base : accent;
          const last=arch ? -41+spread*t : y+27;
          path(`M-33 ${20+t*3} C${-28+bend} ${-28+spread*t} ${x-12} ${last} ${x} ${y}`,'none',base,4);
          const end=y+(arch?5:-5);
          if (n(0,1)<0.23) {
            elongated=true;
            const dy=arch?10:-10;
            path(`M${x+2} ${end}q-3 ${dy} 6 ${dy}q1 ${-dy} -6 ${-dy}Z`,color,'none');
          } else circle(x+2,end,n(2.6,4.4),color,'none');
        }
        const body=Array.from({length:10},(_,i)=>{
          const [x,y]=polar(i*36,n(0.86,1.18)*radius);
          return [x-33,y+20];
        });
        path(contour(body),light);
        for (const i of [3,5,7]) pin(...body[i]);
      });
      return (arch?'arch':'sweep')+(elongated?'-long':'-round');
    },
    Nexus({ n, integer, turn, base, light, accent, path, anchor }) {
      const count=integer(2,4), radius=n(15,21);
      const node=(x,y,r,fill) => {
        const vertices=Array.from({length:9},(_,i)=>{
          const [u,v]=polar(i*40,r*n(0.88,1.17));
          return [x+u,y+v];
        });
        path(contour(vertices),fill);
      };
      const spread=count===2?n(71,174):360/count;
      for (let i=0;i<count;i++) {
        const angle=turn*180+i*spread+n(-13,13), length=n(34,48), size=n(5,10);
        const [x,y]=polar(angle,length);
        path(`M0 0Q${pointAt(angle+n(-14,14),length*0.67)} ${x} ${y}`,'none',base);
        node(x,y,size,accent);
        anchor(...polar(angle,length+size));
      }
      node(0,0,radius,light);
      node(n(-1,1),n(-1,1),radius*n(0.48,0.63),base);
      return count;
    },
    Fable({ seed, n, integer, turn, base, group, path, anchor }) {
      const letter=String.fromCharCode(65+integer(0,25));
      const width=n(0.78,1.19), height=n(0.88,1.12), slant=n(-0.1,0.1);
      const gap=n(6.5,13.5), waist=n(-10,9), peak=n(-6,6);
      const project=(x,y)=>[x*width+y*slant,y*height];
      const candidates=[], landmarks=[], sidePins=[];
      const decoratedStrokes=new Set(), edges=[];
      let strokeSerial=0;
      let glyph='';
      // A candidate uses the actual endpoint and its neighboring point
      // (the nearest control for a curve), so the extension stays tangent.
      const terminal=([x,y],[u,v],curved=false,stroke=`stroke-${++strokeSerial}`)=>{
        candidates.push({x,y,angle:Math.atan2(y-v,x-u)*180/Math.PI,curved,stroke});
        landmarks.push([x,y]);
      };
      function line(points,ends='',stroke=`stroke-${++strokeSerial}`) {
        glyph+='M'+points.join('L');
        if (ends.includes('a')) terminal(points[0],points[1],false,Array.isArray(stroke)?stroke[0]:stroke);
        if (ends.includes('b')) terminal(points.at(-1),points.at(-2),false,Array.isArray(stroke)?stroke[1]:stroke);
      }
      const vertical=(x,ends='ab',stroke)=>line([[x,-38],[x,38]],ends,stroke);
      // Vary the separation at the two ends independently of glyph choice,
      // ornamentation and pose. Preserve a readable gap even at the narrow end.
      const tilt=random('Fable:double-stroke:'+seed);
      const spacing=()=>{
        const delta=tilt()<0.2 ? 0 : (tilt()<0.5?-1:1)*(0.45+0.55*tilt())*Math.min(4,gap-5);
        return [gap-delta,gap+delta];
      };
      const [startGap,endGap]=spacing();
      const gapAt=y=>startGap+(endGap-startGap)*(y+38)/76;
      const stem=()=>{
        vertical(-25,'ab','left-stem');
        edges.push({stroke:'left-stem',line:[[-25,-38],[-25,38],-1]});
        line([[-25+startGap,-38],[-25+endGap,38]]);
      };
      // Bowls, arms and crossbars meet the sloping inset at their own height.
      const stemX=y=>-25+gapAt(y);
      const bar=(x,y,end,ends='b',stroke)=>line([[x,y],[end,y]],ends,stroke);
      // Sample an existing bowl to terminate the inset on its boundary.
      const cubic=(a,b,c,d,t)=>{
        const u=1-t;
        return a.map((v,i)=>u**3*v+3*u*u*t*b[i]+3*u*t*t*c[i]+t**3*d[i]);
      };
      const outside=random('Fable:outer-stroke:'+seed);
      const lineMark=([u,v],[x,y],side,curl,clearance,roll=outside)=>{
        const length=Math.hypot(x-u,y-v);
        const tx=(x-u)/length, ty=(y-v)/length;
        const point=(along,away)=>svgPoint([
          x+along*tx+away*side*ty, y+along*ty-away*side*tx,
        ]);
        const offset=clearance+2*roll();
        const reach=11+6*roll(), end=1+4*roll();
        const start=point(-reach,offset);
        if (curl) {
          glyph+=`M${start}C${point(-8,offset)} ${point(end,offset)} ${point(end,offset+5)}
            Q${point(end,offset+12)} ${point(-5,offset+13)}`;
        } else {
          glyph+=`M${start}Q${point(-6,offset+1)} ${point(end,offset+3)}`;
        }
      };
      const curveMark=(bowl,root,tip,spread,clearance,side,allows=()=>true,hook=false)=>{
        const points=Array.from({length:19},(_,i)=>{
          const t=i/18, at=root+(tip-root)*t;
          const [x,y]=cubic(...bowl,at);
          const [a,b]=cubic(...bowl,at+0.001);
          const dx=a-x, dy=b-y;
          const fade=Math.min(t/0.62,1);
          const offset=side*(clearance+spread*fade*fade*(3-2*fade))/Math.hypot(dx,dy);
          return [x+dy*offset,y-dx*offset];
        }).filter(allows);
        if (points.length<4) return;
        line(points.map(point=>point.map(fmt)));
        if (hook) {
          const [x,y]=points.at(-1), [u,v]=points.at(-2);
          const dx=x-u, dy=y-v, length=Math.hypot(dx,dy);
          const ax=dx/length, ay=dy/length;
          const point=(along,away)=>[x+along*ax-away*side*ay,y+along*ay+away*side*ax];
          const controls=[point(6,0),point(6,6),point(4,10),point(-1,12)];
          if (controls.every(allows))
            glyph+=`Q${svgPoint(controls[0])} ${svgPoint(controls[1])}Q${svgPoint(controls[2])} ${svgPoint(controls[3])}`;
        }
      };
      const span=n(22,31);
      switch (letter) {
        case 'A': case 'V': {
          const sign=letter==='A'?1:-1, foot=38*sign;
          const a=[-32,foot], b=[peak,-foot], c=[32,foot];
          line([a,b,c],'ab',['left-leg','right-leg']);
          const t=endGap/64;
          line([[-32+startGap,foot],[peak+(32-peak)*t,-foot+2*foot*t]]);
          if (letter==='A') {
            const y=waist+10, f=(y+38)/76;
            bar(peak+(-32-peak)*f,y,peak+(32-peak)*f,'');
            const crossbar=random('Fable:A:crossbar:'+seed);
            if (crossbar()<0.64) {
              const upperY=y-7-4*crossbar(), lowerY=y-7-4*crossbar();
              const join=2*foot*t-foot;
              const insetX=peak+(32-peak)*t;
              const from=insetX+(-32+startGap-insetX)*(upperY-join)/(foot-join);
              const to=peak+(32-peak)*(lowerY+foot)/(2*foot);
              line([[from,upperY],[to,lowerY]]);
            }
            const ornament=random('Fable:A:outer-marks:'+seed);
            if (ornament()<0.78) {
              const side=ornament()<0.5 ? -1 : 1;
              const outerMark=(leg,curl,clearance)=>
                lineMark(b,[leg*32,foot],leg,curl,clearance,ornament);
              outerMark(side,false,7);
              outerMark(side,true,16);
              decoratedStrokes.add(side<0?'left-leg':'right-leg');
              if (ornament()<0.56) {
                outerMark(-side,true,7);
                decoratedStrokes.add(side>0?'left-leg':'right-leg');
              }
            }
          } else {
            edges.push({stroke:'left-leg',line:[b,a,1]},{stroke:'right-leg',line:[b,c,-1]});
          }
          break;
        }
        case 'B': case 'P': case 'R': {
          stem();
          const y=waist+(letter==='P'?7:0);
          const upper=letter==='B' ? n(25,42) : n(29,46);
          const lower=letter==='B' ? n(40,57) : n(35,55);
          const upperBowl=[[stemX(-38),-38],[upper,-40],[upper,y-2],[stemX(y),y]];
          glyph+=`M-25 -38H${stemX(-38)}C${upper} -40 ${upper} ${y-2} ${stemX(y)} ${y}`;
          if (letter==='B') {
            const lowerBowl=[[stemX(y),y],[lower,y-1],[lower+3,41],[stemX(38),38]];
            glyph+=`C${lowerBowl.slice(1).join(' ')}H-25`;
            const ornament=random('Fable:B:outer-marks:'+seed);
            // Leave a 14-unit band between the upper and lower marks.
            // The hook's control points also stay below the band's edge.
            if (ornament()<0.77)
              curveMark(lowerBowl,n(0.79,0.89),n(0.23,0.33),n(8,12),0,1,([,v])=>v>=y+7,ornament()<0.68);
            if (ornament()<0.78)
              curveMark(upperBowl,n(0.63,0.73),n(0.07,0.18),n(2,5),n(6,9),1,([,v])=>v<=y-7);
          } else {
            edges.push({stroke:'upper-bowl',curve:upperBowl,side:1});
          }
          if (letter==='R') line([[stemX(y),y],[span,38]],'b');
          break;
        }
        case 'C': case 'G': {
          const a=[span,n(-31,-19)], ctrl=[n(-46,-32),-81];
          const b=[span,n(20,31)], bottom=[n(-49,-38),79];
          glyph+=`M${a}C${ctrl} ${bottom} ${b}`;
          terminal(a,ctrl,true,'outer-bowl');
          const inset=[];
          for (let i=0;i<=36;i++) {
            const t=i/36;
            const [u,v]=cubic(a,ctrl,bottom,b,0.21+t*0.58);
            inset.push([fmt(u+gap*Math.sin(t*Math.PI)),fmt(v)]);
          }
          line(inset);
          if (letter==='C') terminal(b,bottom,true,'outer-bowl');
          else {
            const y=waist*0.6+4;
            line([b,[span,y],[0,y]],'b','crossbar');
            // The G crossbar ends inside the bowl. Keep its optional hook
            // on the crossbar side of the inset throughout its full height.
            const terminalG=candidates.at(-1);
            const boundaryAt=v=>{
              for (let i=1;i<inset.length;i++) {
                const [x0,y0]=inset[i-1].map(Number), [x1,y1]=inset[i].map(Number);
                if (v>=Math.min(y0,y1) && v<=Math.max(y0,y1))
                  return x0+(x1-x0)*(v-y0)/(y1-y0);
              }
              return Infinity;
            };
            const drop=10;
            const boundary=Math.max(...Array.from({length:15},(_,i)=>boundaryAt(y-2+i)));
            const reach=Math.min(12,-boundary-5);
            if (reach>=5) terminalG.gHook={reach,drop};
            else candidates.pop();
            const target=span-gapAt(b[1]);
            let t=1;
            while (t>0.65 && cubic(a,ctrl,bottom,b,t)[0]>target) t-=0.001;
            line([[span-gapAt(y),y],cubic(a,ctrl,bottom,b,t)]);
          }
          edges.push({stroke:'outer-bowl',curve:[a,ctrl,bottom,b],side:-1});
          landmarks.push(b);
          break;
        }
        case 'D': {
          const top=[-25,-38], bottom=[-25+n(-2,3),38];
          const bow=n(1,4);
          const spine=[top,[top[0]-bow,-15],[bottom[0]-bow,15],bottom];
          const outer=n(36,54);
          const innerTop=top[0]+startGap, innerBottom=bottom[0]+endGap;
          const shoulder=n(2,6);
          edges.push({stroke:'outer-bowl',curve:[[innerBottom+shoulder,38],[outer,38],[outer+peak,-38],[innerTop+shoulder,-38]],side:-1});
          // Square shoulders and a doubled upright distinguish D from O,
          // even when there are no scallops along the outside of the stem.
          glyph+=`M${top}C${spine.slice(1).join(' ')}
            H${innerBottom+shoulder}C${outer} 38 ${outer+peak} -38 ${innerTop+shoulder} -38H${top[0]}`;
          line([[innerTop,-38],[innerBottom,38]]);
          if (n(0,1)<0.7) {
            decoratedStrokes.add('spine');
            const count=integer(3,5);
            let t=n(0.07,0.14);
            for (let i=0;i<count;i++) {
              const next=t+n(0.62,0.72)/count;
              const start=cubic(...spine,t), end=cubic(...spine,next);
              const extent=n(5,10);
              glyph+=`M${start}C${start[0]-extent} ${start[1]-3}
                ${end[0]-extent} ${end[1]-3} ${end}`;
              t=next;
            }
          }
          terminal(top,spine[1],true,'spine');
          terminal(bottom,spine[2],true,'spine');
          landmarks.push([0.67*outer,waist]);
          break;
        }
        case 'E': case 'F': case 'L': {
          stem();
          if (letter!=='L') {
            bar(-25,-38,span);
            bar(stemX(waist),waist,n(10,21));
          }
          if (letter!=='F') bar(-25,38,n(22,33));
          break;
        }
        case 'H': {
          stem();
          vertical(span,'ab','right-stem');
          edges.push({stroke:'right-stem',line:[[span,-38],[span,38],1]});
          bar(stemX(waist),waist,span,'');
          break;
        }
        case 'I': case 'T': {
          const w=letter==='I'?n(14,24):n(26,36);
          bar(-w,-38,w,'ab','top-bar');
          edges.push({stroke:'top-bar',line:[[-w,-38],[w,-38],1]});
          for (const side of [-0.5,0.5]) line([[side*startGap,-38],[side*endGap,38]]);
          if (letter==='I') bar(-w,38,w,'ab');
          else landmarks.push([endGap/2,38]);
          break;
        }
        case 'J': {
          const x=n(12,21), y=n(7,20), hook=n(-27,-18);
          bar(n(-19,-6),-38,x+n(7,14),'ab');
          const join=cubic([x,y],[x,48],[hook,47],[hook,y+4],0.5);
          glyph+=`M${x} -38V${y}C${x} 48 ${hook} 47 ${hook} ${y+4}`+
            `M${x-startGap} -38L${x-gapAt(y)} ${y}Q${x-gapAt(join[1]-3)} ${join[1]-3} ${join}`;
          edges.push({stroke:'hook',curve:[[x,y],[x,48],[hook,47],[hook,y+4]],side:1});
          landmarks.push([hook,y+4]);
          break;
        }
        case 'K': {
          stem();
          line([[span,-38],[stemX(waist),waist],[n(20,32),38]],'ab');
          break;
        }
        case 'M': case 'N': {
          const w=n(26,34);
          vertical(-w,'ab','left-stem'); vertical(w,'ab','right-stem');
          edges.push({stroke:'left-stem',line:[[-w,-38],[-w,38],-1]},{stroke:'right-stem',line:[[w,-38],[w,38],1]});
          if (letter==='M') {
            const y=n(4,27);
            line([[-w,-38],[peak,y],[w,-38]]);
            for (const side of [-1,1]) {
              const [top,bottom]=spacing();
              line([[side*(w-bottom),38],[side*(w-top),-38+(y+38)*top/(w-side*peak)]]);
            }
          } else {
            line([[-w,-38],[w,38]]);
            line([[-w,-38+76*startGap/(2*w)],[w-endGap,38]]);
          }
          break;
        }
        case 'O': case 'Q': {
          const top=n(-5,5), bottom=n(-5,5), y=letter==='Q'?33:38;
          const left=n(33,45), right=n(33,45), inner=left-gap/0.75;
          glyph+=`M${top} -38C${-left} -38 ${-left} ${y} ${bottom} ${y}`+
            `C${right} ${y} ${right} -38 ${top} -38`+
            `M${top} -38C${-inner} -38 ${-inner} ${y} ${bottom} ${y}`;
          landmarks.push([top,-38],[bottom,y],[-0.75*left,0]);
          if (letter==='O') {
            edges.push({stroke:'outer-bowl',curve:[[bottom,y],[right,y],[right,-38],[top,-38]],side:-1});
            // Horizontal tangents at the two extrema point in opposite
            // directions, so both curls turn away from the counter.
            for (const t of [0.36,0.64]) {
              sidePins.push(cubic([top,-38],[-left,-38],[-left,y],[bottom,y],t));
              sidePins.push(cubic([top,-38],[right,-38],[right,y],[bottom,y],t));
            }
            candidates.push({x:top,y:-38,angle:0,stroke:'outer-bowl'},{x:bottom,y,angle:180,stroke:'outer-bowl'});
          } else {
            // A single descending sweep turns up to the right without
            // doubling back. No separate ornament on the closed bowl.
            const end=n(33,47), low=n(40,51), lift=n(6,23);
            glyph+=`M${n(-1,8)} ${n(13,21)}C16 20 20 ${low} ${end-10} ${low}`+
              `Q${end-3} ${low} ${end} ${low-lift}`;
            landmarks.push([end,low-lift]);
          }
          break;
        }
        case 'S': {
          const a=[span,-27], b=[-span,27], p=[-13,-61], q=[14,62];
          const center=[peak,waist], left=[-54,waist], right=[54+2*peak,waist];
          glyph+=`M${a}C${p} ${left} ${center}C${right} ${q} ${b}`;
          // Keep the choice independent of letter proportions and flourishes.
          if (random('Fable:S:side-bars:'+seed)()<0.5) {
            // Intersect a straight bar with each bowl. Parameterize both
            // from the free tip toward the waist, reversing the lower cubic.
            const doubleSide=(start,control,shoulder,sign)=>{
              const at=t=>cubic(start,control,shoulder,center,t);
              const [top,bottom]=spacing();
              const [edgeX,edgeY]=at(0.6);
              const barX=y=>edgeX-sign*(gap+(bottom-top)*(y-edgeY)/76);
              const intersection=(outside,inside)=>{
                for (let i=0;i<18;i++) {
                  const t=(outside+inside)/2;
                  const [x,y]=at(t);
                  if (sign*(x-barX(y))>0) inside=t;
                  else outside=t;
                }
                const y=at(inside)[1];
                return [barX(y),y];
              };
              line([intersection(0,0.6),intersection(1,0.6)]);
            };
            doubleSide(a,p,left,-1);
            doubleSide(b,q,right,1);
          } else {
            // Offset one continuous stroke through the waist, tapering into
            // each bowl so the two strokes never exchange sides.
            const inset=[];
            for (let i=0;i<=36;i++) {
              const t=i/36;
              const [u,v]=t<0.5 ? cubic(a,p,left,center,0.69+0.62*t)
                : cubic(center,right,q,b,0.62*(t-0.5));
              inset.push([fmt(u),fmt(v-gap*0.72*Math.sin(Math.PI*t))]);
            }
            line(inset);
          }
          terminal(a,p,true,'s-curve'); terminal(b,q,true,'s-curve');
          break;
        }
        case 'U': {
          const y=n(2,17), bottom=(152-y)/3;
          glyph+=`M-26 -38V${y}C-26 ${bottom} 26 ${bottom} 26 ${y}V-38`+
            `M${-26+startGap} -38L${-26+gapAt(y)} ${y}Q${-26+gapAt(33)} 33 0 ${(y+3*bottom)/4}`;
          for (const x of [-26,26]) terminal([x,-38],[x,y],false,'u-curve');
          edges.push({stroke:'u-curve',line:[[26,-38],[26,y],1]});
          landmarks.push([0,38]);
          break;
        }
        case 'W': {
          const y=n(-26,-7);
          line([[-38,-38],[-19,38],[peak,y],[19,38],[38,-38]],'ab',['left-leg','right-leg']);
          for (const side of [-1,1]) {
            const [top,bottom]=spacing();
            const t=bottom/(19-side*peak+19*(38-y)/76);
            line([[side*(38-top),-38],[side*19+(peak-side*19)*t,38+(y-38)*t]]);
          }
          edges.push({stroke:'left-leg',line:[[-38,-38],[-19,38],-1]},{stroke:'right-leg',line:[[38,-38],[19,38],1]});
          landmarks.push([-19,38],[19,38]);
          break;
        }
        case 'X':
          line([[-span,-38],[span,38]],'ab');
          line([[-span+startGap,-38],[span+endGap,38]]);
          line([[-span,38],[span,-38]],'ab','rising-diagonal');
          edges.push({stroke:'rising-diagonal',line:[[0,0],[-span,38],-1]});
          break;
        case 'Y':
          line([[-32,-38],[-gap/2,waist],[-gap/2,38]],'ab');
          line([[-32+startGap,-38],[gap/2,waist],[endGap-gap/2,38]]);
          line([[gap/2,waist],[span,-38]],'b','right-arm');
          edges.push({stroke:'right-arm',line:[[gap/2,waist],[span,-38],-1]});
          break;
        case 'Z':
          line([[-span,-38],[span,-38],[-span,38],[span,38]],'ab',['top-bar','bottom-bar']);
          line([[span-startGap,-38],[-span-endGap,38]]);
          edges.push({stroke:'top-bar',line:[[-span,-38],[span,-38],1]},{stroke:'bottom-bar',line:[[-span,38],[span,38],-1]});
          break;
      }
      // Choose attached curls first; detached ornaments must not compete
      // with an attached curl on the same stroke. Ownership is explicit.
      let selected=[], original;
      if (letter==='O') {
        const roll=layer('family:Fable:'+seed).n;
        for (let i=0;i<3;i++) roll(0,1);
        if (roll(0,1)<0.86) {
          landmarks.splice(0,landmarks.length,...sidePins);
          const radius=roll(5,10), stemLength=roll(2,10), stretch=roll(0.63,1.56);
          roll(0,1);
          const sweep=roll(0,1)<0.4 ? roll(155,210) : roll(215,250);
          original={radius,stemLength,stretch,sweep};
          selected.push(candidates[0]);
          if (n(0,1)<0.65) selected.push(candidates[1]);
        }
      } else {
        const terminals=candidates.filter(t=>!decoratedStrokes.has(t.stroke));
        if (terminals.length && n(0,1)<0.9) {
          const position=integer(0,terminals.length-1);
          selected.push(terminals[position]);
          const other=terminals.filter((t,i)=>i!==position && Math.hypot(t.x-terminals[position].x,t.y-terminals[position].y)>30);
          if (other.length && n(0,1)<0.58) selected.push(other[integer(0,other.length-1)]);
        }
      }
      const reserved=new Set(selected.map(t=>t.stroke));
      const eligible=edges.filter(edge=>!reserved.has(edge.stroke) && !decoratedStrokes.has(edge.stroke));
      if (letter!=='B' && eligible.length && outside()<0.86) {
        const edge=eligible.splice(Math.floor(outside()*eligible.length),1)[0];
        const decorate=edge=>{
        if (edge.line) {
          const [start,end,side]=edge.line;
          const t=0.55+0.2*outside();
          const anchor=start.map((v,i)=>v+(end[i]-v)*t);
          lineMark(start,anchor,side,outside()<0.42,8);
        } else {
          curveMark(edge.curve,0.52+0.16*outside(),0.22+0.14*outside(),2+3*outside(),7,edge.side,undefined,outside()<0.35);
        }
        };
        decorate(edge);
        if (eligible.length && outside()<0.58)
          decorate(eligible[Math.floor(outside()*eligible.length)]);
      }
      oriented(turn*(letter==='A'?72:31),group,anchor,pin=>{
        group(`matrix(${width} 0 ${slant} ${height} 0 0)`,()=>{
          path(glyph,'none',base,4);
          const flourish=({x,y,angle,curved,gHook},original)=>{
            if (gHook) {
              const {reach,drop}=gHook;
              group(`translate(${x} ${y}) rotate(180) scale(1 -1)`,()=>{
                path(`M0 0H1C${reach} 0 ${reach} ${drop} 0 ${drop} Q-3 ${drop} -5 ${drop-3}`,'none',base,4);
              });
              return;
            }
            const [dx,dy]=polar(angle,1);
            const side=Math.sign(dx*y-dy*x)||1;
            group(`translate(${x} ${y}) rotate(${angle}) scale(1 ${side})`,()=>{
              if (curved) {
                // Keep the extension monotone along the incoming tangent.
                const length=n(6,13);
                path(`M0 0Q${length*0.65} 0 ${length} ${n(2,6)}`,'none',base,4);
                return;
              }
              const {radius,stemLength,stretch,sweep}=original ?? {
                radius:n(5,9), stemLength:n(2,8), stretch:n(0.75,1.35),
                sweep:n(0,1)<0.45 ? n(145,195) : n(200,245),
              };
              let d=`M0 0H${stemLength}`, u=stemLength, v=0;
              const segments=Math.ceil(sweep/36), delta=sweep/segments;
              const velocity=(i)=>{
                const [a,b]=polar(delta*i,radius*(1-0.32*i/segments)*delta*Math.PI/180);
                return [a*stretch,b];
              };
              for (let i=0;i<segments;i++) {
                const [a,b]=velocity(i), [c,e]=velocity(i+1), [m,h]=velocity(i+0.5);
                const endX=u+(a+4*m+c)/6, endY=v+(b+4*h+e)/6;
                d+=`C${fmt(u+a/3)} ${fmt(v+b/3)} ${fmt(endX-c/3)} ${fmt(endY-e/3)} ${fmt(endX)} ${fmt(endY)}`;
                u=endX; v=endY;
              }
              path(d,'none',base,4);
            });
          };
          selected.forEach((candidate,i)=>flourish(candidate,i===0?original:undefined));
        });
        for (const [u,v] of landmarks) pin(...project(u,v));
      });
      return letter;
    },
    Oracle({ n, turn, light, ink, base, group, path, circle, anchor }) {
      const brow=n(0,1)<0.56, hook=n(0,1)<0.46;
      const w=n(25,35), rise=n(13,23), depth=n(29,46), tilt=n(-7,7);
      oriented(turn*180,group,anchor,pin => {
        const lid=`M${-w} ${-tilt}Q0 ${-rise} ${w} ${tilt}`;
        path(lid+`Q${n(-12,12)} ${depth} ${-w} ${-tilt}Z`,light);
        const left=n(-55,-43), right=n(43,55);
        path(`M${left} ${15-tilt} Q${-w-8} ${5-tilt} ${-w} ${-tilt}`,'none',ink,4);
        path(lid+`Q${w+8} ${tilt+5} ${right} ${tilt+18}`,'none',ink,4);
        const x=n(-6,6);
        if (n(0,1)<0.48) circle(x,4,4,ink,'none');
        else path(`M${x} 0l${n(-5,5)} 9`,'none',ink,4);
        if (brow) path(`M-40 ${-7-tilt}Q0 ${-rise-23} 41 ${tilt-5}`,'none',base,4);
        if (hook) path(`M${left+6} ${22-tilt}q9 -12 13 -2`,'none',base);
        pin(left,15-tilt); pin(right,tilt+18); pin(0,depth/2);
      });
      return [brow,hook].join('-');
    },
    Yonder({ n, integer, turn, base, accent, light, group, path, circle, anchor }) {
      const scene=integer(0,2), center=n(-12,12), curve=n(1,9), spread=n(25,42);
      let route;
      const horizon=x=>-7-curve*(1-(x/48)**2);
      oriented(turn*(scene===2 ? 37 : 11),group,anchor,pin => {
        path(`M-48 -7 Q0 ${-7-2*curve} 48 -7`,'none',base,4);
        pin(-48,-7); pin(48,-7);
        if (scene===1) {
          const x=n(-17,17), r=n(7,12);
          circle(x,horizon(x)-r-6,r,light,base);
          pin(x,horizon(x)-2*r-6);
        } else {
          const count=integer(5,8);
          for (let i=0;i<count;i++) {
            const x=76*((i+0.5)/count-0.5), w=n(0.24,0.47)*76/count;
            const y=horizon(x)-n(6,scene===2?25:35);
            const roof=scene===2 ? [x+n(-2,2),y] : [x-w,y,x+w,y];
            path(`M${x-w} ${horizon(x-w)} L${roof} L${x+w} ${horizon(x+w)}`,light,base);
          }
        }
        route=integer(0,1);
        const top=horizon(center)+6, bend=(n(0,1)<0.5?-1:1)*n(8,18), bottom=n(38,49);
        const lane=(t,side)=>{
          const drift=route===0 ? bend*t*t : bend*Math.sin(t*2*Math.PI)*Math.sqrt(t);
          return [center+drift+side*(3+spread*t**1.4),top+t*(bottom-top)];
        };
        const road=(side,start,end,steps,color)=>{
          const points=Array.from({length:steps+1},(_,i)=>lane(start+(end-start)*i/steps,side));
          path('M'+points.join('L'),'none',color,side===0?2:4);
          if (side) pin(...points.at(-1));
        };
        for (const side of [-1,1]) road(side,0,1,30,base);
        if (route===0) for (const t of [0.1,0.36,0.69]) road(0,t,t+0.09+t*0.14,6,accent);
      });
      return scene+'-'+['road','trail'][route];
    },
    Aether({ n, integer, turn, base, accent, group, path, anchor }) {
      const form=integer(0,2), count=integer(14,24), aspect=n(0.71,1.09);
      oriented(turn*180,group,anchor,pin => {
        for (let i=0;i<count;i++) {
          const a=(i+n(-0.17,0.17))*360/count;
          const [x,y]=polar(a,n(39,44)), length=n(5,13);
          const angle=a+n(-38,38), hook=n(0,1)<0.24;
          group(`translate(${x} ${y*aspect}) rotate(${angle})`,()=>{
            path(hook ? `M0 0q${length*0.65} 6 ${length} 1` : `M0 0h${length}`,
              'none',base,n(2,6));
          });
          const [dx,dy]=polar(angle,length);
          if (i%3===0) pin(x+dx,y*aspect+dy);
        }
        if (form===2) {
          for (const side of [-1,1]) {
            const x=side*17, y=side*n(6,13);
            path(`M${x-13} ${y+4} c5 -17 18 8 26 -10`,'none',base,4);
          }
          path('M-2 2l3 -5','none',accent,4);
        } else {
          const angle=n(24,52), jitter=form===0 ? 8 : 1;
          for (const direction of [angle,angle+n(69,104)]) {
            const rows=integer(3,5);
            for (let i=0;i<rows;i++) {
              const y=46*(i/(rows-1)-0.5), half=Math.sqrt(34**2-y*y);
              const p=x=>{
                const [u,v]=rotatePoint(direction,x,y+n(-jitter,jitter));
                return [u,v*aspect];
              };
              path('M'+p(-half)+'L'+p(half),'none',base,0.8,0.58);
            }
          }
        }
      });
      return form;
    },
    Hollow({ n, integer, turn, base, accent, group, path, circle, anchor }) {
      const form = integer(0, 2);
      const width = n(30, 38), height = n(25, 34);
      const gap = n(...[[27, 44], [20, 30], [-15, -5]][form]);
      const phase = n(0, 360), offset = n(0, 360), lean = n(-5, 6);
      const unevenness = n(0.042, 0.08), ripple = n(0.012, 0.034);
      const curl = n(...[[0.025, 0.07], [0.19, 0.28], [0.19, 0.27]][form]);
      const point = t => {
        const angle = gap / 2 + (360 - gap) * t;
        const radius = 1 + polar(3 * angle + phase, unevenness)[1] + polar(5 * angle + offset, ripple)[1];
        // Ease the turn into the rim over an arc, including at the overlapping tip.
        const tip = form === 2 ? 1 - curl * t ** 7 : 1 - curl * (1 - t) ** 7;
        const [x, y] = polar(angle, radius * tip);
        return [x * width + y * lean, y * height];
      };
      const steps = 24, epsilon = 0.0001;
      const rim = Array.from({ length: steps + 1 }, (_, i) => point(i / steps));
      const handles = rim.map((_, i) => {
        const t = i / steps;
        const previous = point(t - epsilon), next = point(t + epsilon);
        return next.map((v, axis) => (v - previous[axis]) / (6 * steps * epsilon));
      });

      oriented(turn * 180, group, anchor, pin => {
        const outline = rim.slice(1).map((point, i) => {
          const out = rim[i].map((v, axis) => v + handles[i][axis]);
          const into = point.map((v, axis) => v - handles[i + 1][axis]);
          return 'C' + [out, into, point].map(svgPoint).join(' ');
        }).join('');
        path('M' + svgPoint(rim[0]) + outline, 'none', base, 5.8);

        const color = mixHex(base, accent, 0.35);
        if (form === 1) {
          const dots = integer(5, 7);
          for (let i = 0; i < dots; i++) {
            const [x, y] = polar(i * 360 / dots + n(-18, 18), n(0.25, 0.62));
            circle(x * width, y * height, n(1.8, 2.6), color, 'none');
          }
          circle(n(-5, 5), n(-5, 5), n(1.6, 2.2), color, 'none');
        } else {
          const marks = form === 2 ? integer(6, 8) : integer(4, 6);
          const phase = n(0, 360);
          for (let i = 0; i < marks; i++) {
            const a = phase + i * 360 / marks + n(-16, 16);
            const [x, y] = polar(a, form === 2 ? n(0.52, 0.64) : n(0.30, 0.61));
            const [dx, dy] = polar(a + n(67, 120), n(4, form === 2 ? 11 : 8));
            const center = [x * width, y * height];
            const from = [center[0] - dx / 2, center[1] - dy / 2];
            const to = [center[0] + dx / 2, center[1] + dy / 2];
            const control = [center[0] + n(-2, 2), center[1] + n(-2, 2)];
            if (form === 0 && i % 3 === 0) circle(...center, n(1.7, 2.4), color, 'none');
            else path('M' + svgPoint(from) + 'Q' + [control, to].map(svgPoint).join(' '), 'none', color, 3.6);
          }
        }
        for (const point of [rim[0], rim[Math.floor(rim.length / 3)], rim[Math.floor(rim.length * 2 / 3)], rim.at(-1)]) {
          pin(...point);
        }
      });
      return ['open with mixed marks', 'turned rim with dots', 'overlapping rim with dashes'][form];
    },
    Murmur({ n, integer, turn, base, accent, group, path, anchor }) {
      const form = integer(0, 2);
      // Layouts follow the three drawings: a cupped upsweep, two end
      // gaps on a long diagonal, and a shallow seam with a middle gap.
      const first = n(...[[-25, -22], [-39, -35], [-31, -27]][form]);
      const last = n(...[[34, 39], [36, 41], [35, 40]][form]);
      const span = last - first;
      const initial = n(...[[2, 5], [8, 11], [-4, -1]][form]);
      const final = n(...[[-17, -13], [-14, -10], [-5, -2]][form]);
      const approach = n(...[[0.38, 0.60], [-0.16, 0.03], [0.02, 0.25]][form]);
      const departure = n(...[[-0.39, -0.19], [-0.49, -0.24], [-0.18, 0.07]][form]);
      const control = initial + approach * span / 3, handle = final - departure * span / 3;
      const center = x => {
        const t = (x - first) / span, u = 1 - t;
        return u ** 3 * initial + 3 * u * u * t * control + 3 * u * t * t * handle + t ** 3 * final;
      };
      const slope = x => {
        const t = (x - first) / span, u = 1 - t;
        return 3 * (u * u * (control - initial) + 2 * u * t * (handle - control) +
          t * t * (final - handle)) / span;
      };
      // A cubic over this portion of the same slit. Keeping the control
      // x coordinates fixed lets the two lips part without ever crossing.
      const curve = (left, right, offsets = [0, 0, 0, 0]) => {
        const step = (right - left) / 3;
        const start = center(left), end = center(right);
        return [
          [left, start + offsets[0]],
          [left + step, start + slope(left) * step + offsets[1]],
          [right - step, end - slope(right) * step + offsets[2]],
          [right, end + offsets[3]],
        ];
      };
      const cubic = points => 'C' + points.slice(1).map(svgPoint).join(' ');
      const start = points => 'M' + svgPoint(points[0]);
      const at = fraction => first + span * fraction;
      const openings = form === 0
        ? [[at(n(0.43, 0.54)), last]]
        : form === 1
          ? [[first, at(n(0.27, 0.36))], [at(n(0.68, 0.75)), last]]
          : [[at(n(0.26, 0.34)), at(n(0.60, 0.69))]];
      const lips = openings.map(([left, right], i) => {
        const upperDepth = form === 0 ? n(5.3, 7.5) : n(4.1, 6.1);
        const lowerDepth = n(3.3, 4.8);
        const fullest = left + (right - left) * (form === 0 ? n(0.63, 0.73) : n(0.41, 0.62));
        // Lift the middle of each lip and keep its endpoint handles on the seam.
        const edge = depth => {
          const leading = curve(left, fullest, [0, 0, depth, depth]);
          const trailing = curve(fullest, right, [depth, depth, 0, 0]);
          if (i === 0 && left === first) leading[1] = [left, center(left) + depth * 0.5];
          if (i === openings.length - 1 && right === last) trailing[2] = [right, center(right) + depth * 0.5];
          return [leading, trailing];
        };
        return { left, right, upper: edge(-upperDepth), lower: edge(lowerDepth) };
      });
      const spacing = n(...[[15, 17], [9, 11], [11, 13]][form]);
      // The cheek follows the seam's offset into the rounded corner.
      // The longer detached contours bow inward between their endpoints.
      const contour = (x, side, inset = 0) => {
        const dy = slope(x), distance = side * (spacing - inset);
        const normal = distance / Math.hypot(1, dy);
        return [x - dy * normal, center(x) + normal];
      };
      const bowDepth = (from, to) => Math.min(2.6, Math.abs(to - from) * 0.065);
      const contourRun = (from, to, side, depth = 0) => {
        const steps = Math.ceil(Math.abs(to - from) / 4), step = 1 / steps;
        const delta = 0.0001;
        const point = t => contour(from + (to - from) * t, side, depth * Math.sin(Math.PI * t) ** 2);
        const handle = t => {
          const before = point(t - delta), after = point(t + delta);
          return after.map((v, axis) => (v - before[axis]) * step / (6 * delta));
        };
        return Array.from({ length: steps }, (_, i) => {
          const t = i * step, next = (i + 1) * step;
          const a = point(t), b = point(next), da = handle(t), db = handle(next);
          return cubic([a, a.map((v, j) => v + da[j]), b.map((v, j) => v - db[j]), b]);
        }).join('');
      };
      const ink = mixHex(base, accent, 0.17);
      oriented(turn * 6 + n(-3, 3), group, anchor, pin => {
        let x = first;
        let seam = '';
        for (const { left, right, upper, lower } of lips) {
          if (x < left) {
            const closed = curve(x, left);
            seam += start(closed) + cubic(closed);
          }
          const bottom = [...lower].reverse().map(points => cubic([...points].reverse())).join('');
          path(start(upper[0]) + upper.map(cubic).join('') + bottom + 'Z', 'none', base, 4.9);
          x = right;
        }
        if (x < last) {
          const closed = curve(x, last);
          seam += start(closed) + cubic(closed);
        }
        path(seam, 'none', base, 4.9);

        if (form !== 1) {
          // The upper and lower arms of the cheek are unequal in both drawings.
          const top = at(form === 0 ? n(0.19, 0.27) : n(0.15, 0.23));
          const bottom = at(form === 0 ? n(0.66, 0.76) : n(0.12, 0.18));
          const dy = slope(first), along = spacing / Math.hypot(1, dy);
          const outermost = [first - along, center(first) - dy * along];
          const capArc = point => `A${fmt(spacing)} ${fmt(spacing)} 0 0 0 ${svgPoint(point)}`;
          // The short upper arm joins the corner with one cubic. Its end
          // handle follows the cap tangent even on the tightest upsweeps.
          const tip = contour(top, -1), capStart = contour(first, -1);
          const chord = Math.hypot(capStart[0] - tip[0], capStart[1] - tip[1]);
          const reach = chord / (3 * Math.hypot(1, dy));
          const arm = [tip, tip.map((v, i) => v + (capStart[i] - v) / 3),
            [capStart[0] + reach, capStart[1] + dy * reach], capStart];
          path(start(arm) + cubic(arm) + capArc(outermost) + capArc(contour(first, 1)) +
            contourRun(first, bottom, 1), 'none', ink, 4.2);
          pin(...outermost);
        }
        const traces = form === 0 ? [] : form === 1
          ? [[-1, n(0.17, 0.24), n(0.73, 0.80)], [1, n(0.29, 0.39), n(0.73, 0.81)]]
          : [[1, n(0.37, 0.46), n(0.92, 0.98)]];
        for (const [side, from, to] of traces) {
          const left = at(from), right = at(to);
          path(start([contour(left, side)]) + contourRun(left, right, side, bowDepth(left, right)), 'none', ink, 4.0);
          pin(...contour((left + right) / 2, side, bowDepth(left, right)));
        }
        pin(first, center(first)); pin(last, center(last));
      });
      return ['cupped upsweep', 'two end openings', 'cupped middle opening'][form];
    },
    Rhyme({ n, integer, turn, base, group, path, anchor }) {
      const form = integer(0, 2), connector = integer(0, 2);
      const gap = n(10, 15), width = n(23, 28), height = n(12, 18);
      const tip = n(10, 17), shoulder = n(6, 10);
      const openingAngle = n(54, 76), rx = width * 0.52;
      const ringPoint = angle => {
        const [x, y] = polar(angle, 1);
        return [gap + rx * (1 + x), height * y];
      };
      oriented(turn * 26 + n(-5, 5) + (form === 1 ? 90 : 0), group, anchor, pin => {
        for (const side of [-1, 1]) {
          group(`scale(${side} 1)`, () => {
            if (form === 0) {
              path(`M${gap} 0 C${gap + shoulder} 0 ${gap + width * 0.29} ${-height} ${gap + width * 0.55} ${-height}
                C${gap + width * 0.81} ${-height} ${gap + width} ${-height * 0.71} ${gap + width} ${tip}`, 'none', base, 5.5);
            } else if (form === 1) {
              const rim = Array.from({ length: 8 }, (_, i) => ringPoint(180 + i * 45));
              path(closedSpline(rim, 0.18), 'none', base, 5.3);
            } else {
              const a = ringPoint(180 + openingAngle), b = ringPoint(180 - openingAngle);
              path(`M${gap} 0 A${rx} ${height} 0 0 1 ${svgPoint(a)}
                M${gap} 0 A${rx} ${height} 0 0 0 ${svgPoint(b)}`, 'none', base, 5.4);
            }
          });
          const reach = form === 0 ? [gap + width, tip] : ringPoint(form === 1 ? 0 : 180 + openingAngle);
          pin(side * reach[0], reach[1]);
          pin(side * gap, 0);
        }
        if (connector === 0) {
          path(`M${-gap} 0H${gap}`, 'none', base, 4.4);
        } else if (connector === 1) {
          const dash = gap * 0.135;
          for (const x of [-gap * 0.63, 0, gap * 0.63]) path(`M${x - dash} 0H${x + dash}`, 'none', base, 3.7);
        } else {
          const wave = n(2.6, 4.6);
          path(`M${-gap} 0 C${-gap * 0.64} 0 ${-gap * 0.44} ${-wave} 0 0
            S${gap * 0.68} 0 ${gap} 0`, 'none', base, 4.4);
        }
      });
      return ['paired arches', 'stacked loops', 'paired forks'][form];
    },
    Tizzy({ n, integer, turn, base, accent, ink, group, path, anchor }) {
      const form = integer(0, 3);
      // All passes advance toward the tail. A different lateral reach at
      // each turn gives the gesture its scribble without retracing a stroke.
      const count = integer(form===0?9:13,form===0?14:21);
      const height = n(form===0?35:53,form===0?48:68), width = n(22,35);
      const steps = Array.from({length:count-1},()=>n(0.65,1.4));
      const total = steps.reduce((a,b)=>a+b,0);
      const direction = n(0,1)<0.5?-1:1, lean = n(-8,8);
      let progress = 0, side = direction, reach = width*n(0.7,1);
      const points = Array.from({length:count},(_,i)=>{
        if(i) progress+=steps[i-1]/total;
        if(i && n(0,1)<0.76) side=-side;
        const taper = Math.pow(Math.max(0, 1-progress),n(0.7,1.3));
        reach=width*(0.15+0.85*taper)*n(0.42,1);
        const bias=form===3?Math.sin(progress*Math.PI)*9:0;
        return [side*reach+bias+lean*(progress-0.5),height*(progress-0.5)];
      });
      const rounded = points.map((_, i) => form === 2 ? i % 5 >= 3 : n(0, 1) < 0.73);
      const spans = points.slice(1).map((end, i) => {
        const [x, y] = points[i], [ex, ey] = end;
        const dx = ex - x, rise = (ey - y) / 3;
        // Both handles stay within this span's forward interval. A rounded
        // turn has the same forward tangent on both of its adjoining spans.
        return [[x, y], [x + (rounded[i] ? 0 : dx * 0.30), y + rise],
          [ex - (rounded[i + 1] ? 0 : dx * 0.30), ey - rise], end];
      });
      oriented(turn * 151 + n(-11, 11), group, anchor, pin => {
        const colors = { wash: mixHex(accent, base, n(0.24, 0.48)), ink };
        const escapes = n(0, 1) < 0.44;
        const washWidth = escapes ? n(0.71, 0.84) : n(0.97, 1.01);
        const drift = [escapes ? (n(0, 1) < 0.5 ? -1 : 1) * n(4.1, 6.0) : n(-2.6, 2.6), n(-2.7, 2.7)];
        // Paint a rounded wash around the same gesture. A shared opaque fill
        // lets overlapping swaths merge across the spaces between nearby passes.
        const halo = n(7.8, 8.8), washPhase = n(0, 6.28);
        let silhouette = '';
        for (const [i, segment] of spans.entries()) {
          const count = Math.max(2, Math.ceil(Math.hypot(
            segment[3][0] - segment[0][0], segment[3][1] - segment[0][1]) / 3.6));
          for (let k = 0; k < count + Number(i === spans.length - 1); k++) {
            const t = k / count, u = 1 - t;
            const [x,y] = segment.reduce(([sx, sy], [px, py], j) => {
              const factor = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3][j];
              return [sx + px * factor, sy + py * factor];
            }, [drift[0], drift[1]]);
            const washX = x * washWidth;
            const spread = halo + 1.4 * (1 - (i + t) / spans.length) + 0.64 * Math.sin((i + t) * 1.7 + washPhase);
            const radius = fmt(Math.min(spread, 51.2 - Math.hypot(washX, y)));
            silhouette += `M${svgPoint([washX - radius, y])}a${radius} ${radius} 0 1 0 ${2 * radius} 0
              a${radius} ${radius} 0 1 0 ${-2 * radius} 0Z`;
          }
        }
        path(silhouette, colors.wash, 'none');
        path('M' + svgPoint(points[0]) + spans.map(span => 'C' + span.slice(1).map(svgPoint).join(' ')).join(''),
          'none', colors.ink, 5.5);
        const widePoint = points.reduce((current, point) => Math.hypot(...point) > Math.hypot(...current) ? point : current);
        pin(...points[0]); pin(...widePoint); pin(...points.at(-1));
      });
      return ['compact knot', 'rounded fall', 'angular fall', 'side sweep'][form];
    },
    Myrrh({ seed, n, integer, turn, base, accent, ink, light, group, path, circle, anchor }) {
      const form = integer(0, 2);
      const w = n(...[[10, 14], [25, 31], [33, 39]][form]);
      const depth = n(...[[42, 49], [24, 31], [9, 15]][form]);
      const rim = -depth * 0.44;
      const left = [-w, rim + (form === 0 ? n(2, 6) : n(-3, 2))];
      const right = [w, rim + (form === 0 ? n(-8, -4) : n(-4, 4))];
      const belly = n(-0.20, 0.18) * w, sag = n(...[[7, 10], [8, 12], [7, 11]][form]);
      const opening = x => {
        const t = (x + w) / (2 * w);
        return left[1] * (1 - t) + right[1] * t + 4 * sag * t * (1 - t);
      };
      const peak = n(...[[16, 23], [22, 29], [17, 23]][form]);
      const lean = form === 0 ? n(-0.56, -0.20) : n(-0.22, 0.23);
      const ridge = [
        [-w * 0.89, opening(-w * 0.89) - 1],
        [w * ((lean - 0.23 - 0.89) / 2), rim - peak * n(0.21, 0.42)],
        [w * (lean - 0.23), rim - peak * n(0.42, 0.68)],
        [w * lean, rim - peak],
        [w * (lean + 0.24), rim - peak * n(0.65, 0.93)],
        [w * 0.67, rim - peak * n(0.24, 0.51)],
        [w * 0.88, opening(w * 0.88) - 0.9],
      ];
      const ridgeY = x => {
        const i = ridge.findIndex(p => p[0] >= x);
        const [a, b] = ridge.slice(Math.max(0, i - 1), Math.max(0, i - 1) + 2);
        const t = (x - a[0]) / (b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t);
      };
      const stemFill = mixHex(accent, '#ffffff', 0.22), vesselFill = mixHex(light, base, 0.34);
      const end = [belly, rim + depth];

      oriented(turn * (form === 0 ? 20 : 12) + n(-4, 4), group, anchor, pin => {
        const upper = ridge.slice(1).map((point, i) => {
          const prev = ridge[i], dx = (point[0] - prev[0]) / 3;
          return 'C' + [[prev[0] + dx, prev[1]], [point[0] - dx, point[1]], point].map(svgPoint).join(' ');
        }).join('');
        const last = ridge.at(-1);
        path('M' + svgPoint(ridge[0]) + upper + `L${svgPoint([last[0], opening(last[0]) + 4])}
          Q0 ${rim + sag + 7} ${svgPoint([ridge[0][0], opening(ridge[0][0]) + 4])}Z`, stemFill, accent, 3.2);

        const dots = integer(5, 8);
        for (let i = 0; i < dots; i++) {
          const x = w * Math.max(-0.79, Math.min(0.79,
            lean + (i / (dots - 1) - 0.5) * (form === 0 ? 0.81 : 1.16) + n(-0.055, 0.055)));
          const edge = ridgeY(x), lip = opening(x);
          if (lip - edge > 6) circle(x, edge + (lip - edge) * n(0.26, 0.71), n(1.25, 2.1), ink, 'none');
        }

        const mouth = 'M' + svgPoint(left) + 'Q' + svgPoint([0, (left[1] + right[1]) / 2 + 2 * sag]) + ' ' + svgPoint(right);
        const leftWall = left[0] * (form === 0 ? 0.91 : 1.03);
        const rightWall = right[0] * (form === 0 ? 1.04 : 0.95);
        path(mouth + 'C' + [[rightWall, rim + depth * 0.60], [end[0] + w * 0.65, end[1]], end].map(svgPoint).join(' ') +
          'C' + [[end[0] - w * 0.68, end[1]], [leftWall, rim + depth * 0.68], left].map(svgPoint).join(' ') + 'Z',
          vesselFill, ink, 4.9);
        // Independent seeded overflow: preserve the original vessel variation.
        const drip = random('myrrh-overflow:' + seed);
        if (drip() < 0.06) {
          const count = drip() < 0.18 && form !== 0 ? 2 : 1;
          const side = drip() < 0.5 ? -1 : 1;
          for (let i = 0; i < count; i++) {
            const x = w * side * (i === 0 ? 0.25 + drip() * 0.29 : -(0.18 + drip() * 0.26));
            const half = Math.min(w * 0.19, 3.2 + drip() * 2.7);
            const y = opening(x);
            const top = Math.max(ridgeY(x) + 2, y - 5);
            const bottom = Math.min(end[1] - 2, y + Math.max(5, depth * (0.24 + drip() * 0.28)));
            const drift = (drip() - 0.5) * half;
            // Filled overlay hides the lip; the open contour joins the resin above.
            path(`M${x-half} ${top} Q${x-half*1.25} ${y} ${x-half*0.7} ${y+3}
              C${x-half*0.5} ${bottom-2} ${x+drift-half*0.55} ${bottom} ${x+drift} ${bottom}
              C${x+drift+half*0.7} ${bottom} ${x+half*0.48} ${y+3} ${x+half*0.72} ${y}
              Q${x+half*1.15} ${y-2} ${x+half} ${top}`, stemFill, accent, 2.5);
          }
        }
        pin(...left); pin(...right); pin(...ridge[3]); pin(...end);
      });
      return ['tall vessel', 'cup', 'shallow dish'][form];
    },
    Quark({ n, integer, turn, base, accent, third, ink, group, path, circle, anchor }) {
      const form = integer(0, 2);
      // All orbital axes pass through the same point. Only the loops
      // and their attached particles are drawn.
      const directions = [[n(-11, 11), n(78, 101)], [n(-9, 9), n(53, 72), n(112, 135)], [n(-11, 11), n(58, 79)]][form];
      const main = mixHex(base, ink, 0.45), second = mixHex(accent, '#ffffff', 0.23);
      const colors = [main, second, mixHex(third, base, 0.17)];
      const widths = [[n(22, 26), n(34, 39)], [n(29, 36), n(30, 36), n(27, 33)], [n(31, 37), n(31, 38)]][form];
      const heights = [[n(16, 21), n(8, 11)], [n(10, 14), n(11, 15), n(10, 15)], [n(13, 17), n(12, 18)]][form];
      oriented(turn * 58 + n(-12, 12), group, anchor, pin => {
        for (const [i, angle] of directions.entries()) {
          const major = widths[i], minor = heights[i];
          const slim = form === 0 && i === 1;
          const uneven = n(0.027, 0.054), phase = n(0, 360), ripple = n(0, 360);
          const rim = Array.from({ length: 16 }, (_, j) => {
            const a = j * 360 / 16;
            // Even harmonics give opposite points the same irregularity.
            const radius = 1 + uneven * polar(4 * a + phase, 1)[1] + 0.025 * polar(6 * a + ripple, 1)[0];
            const [x, y] = polar(a, radius);
            return rotatePoint(angle, major * x, minor * y);
          });
          const orbit = closedSpline(rim, 0.17);
          const sites = rim.filter(point => Math.hypot(...point) >= 14 && Math.hypot(...point) < 42);
          const end = sites[integer(0, sites.length - 1)];
          const [x, y] = end;
          const normal = Math.atan2(y, x) * 180 / Math.PI;
          const [dx, dy] = polar(normal, n(1.1, 2.5));
          const w = n(3.5, slim ? 4.6 : 5.1);
          path(orbit, 'none', colors[i], slim ? 4.6 : 5.3);
          if (n(0, 1) < 0.79) {
            // A small eye overlaps its parent loop instead of floating nearby.
            group(`translate(${x + dx} ${y + dy}) rotate(${normal + n(13, 38)})`, () => {
              path(`M${-w} 0Q${-w * 0.83} ${-w * 0.83} 0 ${-w * 0.72}
                Q${w} ${-w * 0.65} ${w} 0Q${w * 0.67} ${w * 0.83} 0 ${w * 0.79}
                Q${-w * 0.93} ${w * 0.55} ${-w} 0Z`, 'none', colors[i], 4.0);
            });
          } else circle(x + dx, y + dy, w * 0.78, colors[i], 'none');
          pin(...rim[0]); pin(...rim[8]);
        }
      });
      return ['narrow and round', 'three orbits', 'crossed pair'][form];
    },
    Velour({ seed, n, integer, turn, base, accent, ink, light, group, path, circle, anchor }) {
      const form = integer(0, 2);
      const width = n(...[[28, 33], [34, 38], [33, 38]][form]);
      const height = n(...[[24, 29], [14, 20], [14, 19]][form]);
      const phase = n(0, 360), count = integer(25, 34), bend = n(14, 20), lean = n(-4, 5);
      const polarWarp = (x, y) => {
        if (form === 1) return [width * Math.sign(x) * Math.abs(x) ** 1.45 + y * lean,
          height * Math.sign(y) * Math.abs(y) ** 1.64 * (1 - 0.13 * x)];
        if (form === 2) return [width * x, height * y * (0.82 + 0.36 * x * x) + bend * (x * x - 0.47) + lean * x];
        return [width * x + lean * y, height * y];
      };
      const sample = (angle, radius) => polarWarp(...polar(angle, radius));
      const outline = Array.from({ length: count }, (_, i) => {
        const a = i * 360 / count;
        const radius = 1 + 0.072 * polar(3 * a + phase, 1)[1] + 0.048 * polar(7 * a - phase, 1)[0];
        return sample(a, radius);
      });
      const coat = mixHex(light, '#ffffff', 0.39);
      const bristleColor = mixHex(accent, ink, 0.31);
      const segments = closedSplineSegments(outline, form === 1 ? 0.11 : 0.17);
      const fuzz = random('velour-fuzz:' + seed);
      const fineInk = mixHex(ink, coat, 0.24);
      const fineAccent = mixHex(bristleColor, coat, 0.28);
      const onCurve = (segment, t) => {
        const u = 1 - t, weights = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
        return [0, 1].map(axis => segment.reduce((value, p, i) => value + p[axis] * weights[i], 0));
      };
      const drawnSegments = segments.map(segment => segment.map(point => point.map(fmt)));
      const rim = drawnSegments.flatMap(segment => [0, 0.25, 0.5, 0.75].map(t => onCurve(segment, t)));
      const fitsInside = ([x, y], margin) => {
        let inside = false;
        for (const [i, [ax, ay]] of rim.entries()) {
          const [bx, by] = rim[(i + 1) % rim.length];
          const dx = bx - ax, dy = by - ay;
          const px = x - ax, py = y - ay;
          const t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
          if ((px - t * dx) ** 2 + (py - t * dy) ** 2 < margin ** 2) return false;
          if ((ay > y) !== (by > y) && x < ax + (y - ay) * dx / dy) inside = !inside;
        }
        return inside;
      };
      const grain = random('velour-interior-grain:' + seed);
      const twoCenters = form === 2 || grain() < 0.44;
      const centers = twoCenters
        ? [polarWarp(-0.43 + grain() * 0.16, (grain() - 0.5) * 0.31),
          polarWarp(0.29 + grain() * 0.18, (grain() - 0.5) * 0.31)]
        : [polarWarp((grain() - 0.5) * 0.28, (grain() - 0.5) * 0.25)];
      oriented(turn * 178 + n(-6, 6), group, anchor, pin => {
        path(closedSplinePath(segments), coat, ink, 4.6);
        const sparse = n(0, 360);
        for (const [i, root] of outline.entries()) {
          if (n(0, 1) < 0.12 + 0.33 * Math.max(0, polar(i * 360 / count + sparse, 1)[1])) continue;
          const [x, y] = root;
          const [px, py] = outline[(i + count - 1) % count];
          const [nx, ny] = outline[(i + 1) % count];
          const normal = Math.atan2(px - nx, ny - py) * 180 / Math.PI;
          const angle = normal + n(-45, 45);
          const length = n(3.0, Math.min(9.5, 49.7 - Math.hypot(x, y)));
          const [dx, dy] = polar(angle, length);
          const flank = n(-0.32, 0.38);
          // Start at a spline knot so the bristle shares the actual outline.
          path(`M${svgPoint(root)}Q${svgPoint([x + dx * 0.61 - dy * flank, y + dy * 0.61 + dx * flank])}
            ${svgPoint([x + dx, y + dy])}`,
            'none', i % 3 === 0 ? bristleColor : ink, n(2.1, 3.1));
          if (i % 7 === 0) pin(x + dx, y + dy);
        }

        // A lighter scattering of short edge bristles frames the interior grain.
        for (const segment of drawnSegments) {
          if (fuzz() < 0.53) continue;
          const t = 0.29 + fuzz() * 0.42;
          const root = onCurve(segment, t), next = onCurve(segment, t + 0.025);
          const normal = Math.atan2(root[0] - next[0], next[1] - root[1]) * 180 / Math.PI;
          const length = Math.min(2.8 + fuzz() * 2.9, 49.7 - Math.hypot(...root));
          const [dx, dy] = polar(normal + (fuzz() - 0.5) * 86, length);
          const curl = (fuzz() - 0.5) * 0.48;
          path('M' + svgPoint(root) + 'Q' +
            [[root[0] + dx * 0.56 - dy * curl, root[1] + dy * 0.56 + dx * curl],
              [root[0] + dx, root[1] + dy]].map(svgPoint).join(' '),
            'none', fuzz() < 0.29 ? fineAccent : fineInk, 2.02 + fuzz() * 0.25);
        }

        const marks = 46 + Math.floor(grain() * 15);
        for (let i = 0; i < marks; i++) {
          const angle = phase + i * 137.508 + (grain() - 0.5) * 17;
          const r = 0.82 * Math.sqrt((i + 0.55) / marks);
          const point = sample(angle, r);
          const color = grain() < 0.32 ? bristleColor : fineInk;
          if (!fitsInside(point, 1.65)) continue;
          const [x, y] = point;
          const nearest = centers.reduce((best, other) =>
            Math.hypot(other[0] - x, other[1] - y) < Math.hypot(best[0] - x, best[1] - y) ? other : best);
          const dx = x - nearest[0], dy = y - nearest[1], radius = Math.hypot(dx, dy);
          if (radius > 2.4 && grain() < 0.66) {
            const reach = 2.6 + grain() * 3.0;
            const tip = [x + dx / radius * reach, y + dy / radius * reach];
            const middle = [(x + tip[0]) / 2, (y + tip[1]) / 2];
            if (fitsInside(tip, 1.65) && fitsInside(middle, 1.65)) {
              path('M' + svgPoint(point) + 'L' + svgPoint(tip), 'none', color, 2.05 + grain() * 0.52);
              continue;
            }
          }
          circle(x, y, 0.86 + grain() * 0.66, color, 'none');
        }
      });
      return ['rounded', 'tapered', 'curved'][form];
    },
    Skald({ seed, n, integer, turn, base, accent, ink, light, group, path, circle, anchor }) {
      const top = integer(0, 2), bottom = integer(0, 2);
      const lobed = top === 1, guards = bottom === 1;
      const stubbed = lobed && random('skald-stubbed-crown:' + seed)() < 0.44;
      const w = n(...[[25, 30], [24, 29], [26, 31]][top]);
      const rise = n(...[[20, 24], [31, 39], [21, 28]][top]);
      const cheek = n(...[[5, 9], [-2, 3], [8, 13]][bottom]);
      const bend = guards ? n(3.8, 6.0) : n(10, 17);
      const offset = n(-4, 4), band = n(8, 11);
      const left = [-w, cheek - offset], right = [w, cheek + offset];
      const rimControl = svgPoint([0, cheek + bend]);
      const rim = 'M' + svgPoint(left) + 'Q' + rimControl + ' ' + svgPoint(right);
      const color = mixHex(accent, base, 0.17);
      const bottomLeft = guards ? [-w + n(0, 3), n(24, 32)] : [-w - 3, left[1] + band];
      const bottomRight = guards ? [w - n(0, 3), n(24, 32)] : [w + 3, right[1] + band];
      const underRim = guards
        ? 2 * (cheek + band) - (bottomLeft[1] + bottomRight[1]) / 2
        : cheek + bend + band + 4;
      // A shared horizontal tangent at the apex prevents a notch where
      // the two crown curves meet. Equal handle lengths give C1 continuity.
      const apex = [-w * 0.16, -rise - 0.5], apexHandle = w * 0.38;
      const crownLeft = [left, [left[0] + (lobed ? 2 : 6), -rise * 0.48],
        [apex[0] - apexHandle, apex[1]], apex];
      const crownRight = [apex, [apex[0] + apexHandle, apex[1]],
        [right[0] - (lobed ? 0 : 7), -rise * 0.43], right];
      const sample = (points, t) => {
        const u = 1 - t, weights = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
        return [0, 1].map(axis => points.reduce((sum, p, i) => sum + p[axis] * weights[i], 0));
      };
      oriented(turn * (guards ? 23 : 29) + n(-6, 6), group, anchor, pin => {
        if (stubbed) {
          const sites = [[crownLeft, 0.66], [crownRight, 0.12], [crownRight, 0.53]];
          for (const [curve, t] of sites) {
            const point = sample(curve, t), ahead = sample(curve, t + 0.01);
            const angle = Math.atan2(ahead[1] - point[1], ahead[0] - point[0]) * 180 / Math.PI;
            const width = n(3.0, 3.7), height = n(4.3, 5.7);
            group(`translate(${svgPoint(point)}) rotate(${fmt(angle)})`, () => {
              path(`M${-width} 2.8 V${-height + 1.1}Q${-width} ${-height} ${-width + 1} ${-height}
                H${width - 1}Q${width} ${-height} ${width} ${-height + 1.1}V2.8Z`, color, ink, 3.2);
              path(`M${-width * 0.58} ${-height + 1.35}H${width * 0.4}`, 'none', light, 2.2);
            });
            const [dx, dy] = polar(angle - 90, height);
            pin(point[0] + dx, point[1] + dy);
          }
        } else if (lobed) {
          for (let i = 0; i < 4; i++) {
            const x = -w * 0.67 + i * w * 0.44 + n(-2.2, 2.2);
            const y = -rise + 5 + Math.abs(x) * 0.44 + n(-2, 2);
            const lobe = n(3.2, 4.5);
            path(`M${x - lobe} ${y + 3} Q${x - lobe - 1} ${y - lobe} ${x} ${y - lobe}
              Q${x + lobe} ${y - lobe - 1} ${x + lobe} ${y + 2}Z`, color, ink, 3.6);
          }
        } else {
          // Both horned cap profiles use the same continuous horn model.
          // Negative curl bends toward the crown; positive curl bends away.
          const hornRandom = random('skald-horn-curl:v2:' + seed);
          const sharedCurl = hornRandom() * 2 - 1;
          const closedOutline = points => {
            const midpoint = (a,b) => a.map((v,j)=>(v+b[j])/2);
            return 'M' + svgPoint(midpoint(points.at(-1),points[0])) +
              points.map((p,i) => 'Q' + svgPoint(p) + ' ' +
                svgPoint(midpoint(p,points[(i+1)%points.length]))).join('') + 'Z';
          };
          for (const side of [-1, 1]) {
            // Sample the actual crown boundary, not an estimated x/y.
            // Embed the root under the crown, which is painted afterward.
            const site = n(0.43,0.58);
            const contact = sample(side === -1 ? crownLeft : crownRight,
              side === -1 ? site : 1-site);
            const radius = n(4.0,5.0);
            const length = n(26,34);
            const initial = n(0.52,0.78);
            const curl = Math.max(-1,Math.min(1,sharedCurl + (hornRandom()-0.5)*0.22));
            const segments = 36, centers = [];
            let x = side*contact[0]-3.4, y = contact[1]+0.8;
            const heading = t => initial + (curl*2.48-initial)*t**1.55;
            for (let i=0;i<=segments;i++) {
              const t=i/segments, angle=heading(t);
              const r=radius*(0.14+0.86*(1-t)**(curl>0 ? 0.65 : 0.83));
              centers.push({x,y,nx:Math.cos(angle),ny:Math.sin(angle),r});
              if(i<segments) {
                const mid=heading((i+0.5)/segments);
                x+=length/segments*Math.sin(mid);
                y-=length/segments*Math.cos(mid);
              }
            }
            const offsetPoint = (p,k) => [p.x+p.nx*p.r*k,p.y+p.ny*p.r*k];
            const outline = [...centers.map(p=>offsetPoint(p,1)),
              ...centers.slice().reverse().map(p=>offsetPoint(p,-1))];
            const horn = closedOutline(outline);
            group(`scale(${side} 1)`, () => {
              path(horn, mixHex(color, ink, 0.37), ink, 4.6);
              // Inward/neutral horns are one solid fill. Keep an inset
              // highlight only on outward curls, following their own curve.
              if(curl>0.12) {
                const strip = centers.slice(6,29);
                const stripe = side => strip.map((p,i)=>{
                  const taper=Math.sin(Math.PI*i/(strip.length-1));
                  return offsetPoint(p,0.10+side*0.39*taper);
                });
                path(closedOutline([...stripe(-1),...stripe(1).reverse()]),
                  mixHex(color,'#ffffff',0.58),'none');
              }
            });
            const tip=centers.at(-1);
            pin(side*tip.x,tip.y);
          }
        }

        const crown = 'M' + svgPoint(left) + 'C' + crownLeft.slice(1).map(svgPoint).join(' ') +
          'C' + crownRight.slice(1).map(svgPoint).join(' ');
        path(crown + 'Q' + rimControl + ' ' + svgPoint(left) + 'Z', light, ink, 4.8);

        if (bottom === 0) {
          const peak = n(-8, 10);
          path(`M${peak - 13} ${cheek + band + 2} Q${peak - 3} ${cheek + band + 5} ${peak + 3} ${cheek + band + 17}
            Q${peak + 7} ${cheek + band + 12} ${peak + 14} ${cheek + band - 1}Z`, color, ink, 4.1);
          pin(peak + 3, cheek + band + 17);
        }
        path(rim + 'L' + svgPoint(bottomRight) + 'Q' + svgPoint([0, underRim]) +
          ' ' + svgPoint(bottomLeft) + 'Z', color, ink, 4.5);
        // Keep the original dotted hornless/guard combination, and put
        // dots on most other lower bands, independently of crown style.
        const studRandom = random('skald-bottom-studs:v2:' + seed);
        const studs = (lobed && guards) || studRandom()<0.72
          ? 4+Math.floor(studRandom()*4) : 0;
        const quadratic = (a,b,c,t) => (1-t)**2*a+2*(1-t)*t*b+t*t*c;
        for (let i=0; i<studs; i++) {
          const t=0.14+i*0.72/(studs-1), x=w*(2*t-1);
          const rimY=quadratic(left[1],cheek+bend,right[1],t);
          // Match the actual x on the lower curve, including asymmetric guards.
          let lo=0,hi=1;
          for(let j=0;j<20;j++) {
            const mid=(lo+hi)/2;
            if(quadratic(bottomLeft[0],0,bottomRight[0],mid)<x) lo=mid;
            else hi=mid;
          }
          const bottomY=quadratic(bottomLeft[1],underRim,bottomRight[1],(lo+hi)/2);
          const gap=bottomY-rimY;
          const r=Math.min(1.25+studRandom()*0.75,gap*0.27);
          if(r>0) circle(x,(rimY+bottomY)/2,r,ink,'none');
        }
        if (!lobed && n(0, 1) < 0.86) {
          const mark = top === 0 ? 'M-14 -2q10 -7 21 -8' : 'M-16 -1Q-11 -6 -6 -9 M1 -1l5 -9 M10 -8q5 2 8 8';
          path(mark, 'none', ink, 3.4);
        }
        pin(...left); pin(...right); pin(...apex);
      });
      const topName = stubbed ? 'three crown studs' : ['low horned crown', 'lobed crown', 'tall horned crown'][top];
      return topName + ' / ' + ['pointed flap', 'ear guards', 'plain rim'][bottom];
    },
    Umber({ n, integer, turn, base, accent, third, group, path, anchor }) {
      const slanted = n(0, 1) < 0.52;
      const layers = integer(5, 6), width = n(29, 34), height = n(33, 42);
      const drift = slanted ? n(17, 26) : n(-8, 8);
      const lean = slanted ? n(-0.39, -0.24) : n(-0.12, 0.12);
      const palette = [mixHex(third, '#ffffff', 0.29), accent, third, base,
        mixHex(accent, base, 0.38), mixHex(base, '#000000', 0.41)];
      if (layers === 5) palette.splice(4, 1);
      const darkest = palette.map((color, i) => ({ i, light: relativeLuminance(color) }))
        .sort((a, b) => a.light - b.light).slice(0, 2);
      const colors = palette.filter((_, i) => !darkest.some(band => band.i === i))
        .concat(darkest.reverse().map(band => palette[band.i]));
      oriented(turn * (slanted ? 21 : 24), group, anchor, pin => {
        const bands = [];
        for (let i = 0; i < layers; i++) {
          const t = i / (layers - 1), center = drift * (t - 0.5) + n(-2.3, 2.3);
          const y = height * (t - 0.5) + n(-1.5, 1.5);
          const span = width * n(0.69, 1.0);
          const passes = integer(4, 6), thickness = n(12.5, 16.2), inclination = lean + n(-0.07, 0.07);
          bands.push({ center, y, span, inclination });
          const point = (x, row) => [center + x, y + row + x * inclination];
          const initial = point(-span * n(0.66, 0.98), -thickness * 0.47);
          let d = 'M' + svgPoint(initial);
          // Round turnarounds connect passes of the same color into a dense band.
          for (let j = 0; j < passes; j++) {
            const side = j % 2 ? -1 : 1;
            const row = thickness * (j / (passes - 1) - 0.5);
            const x = side * span * n(0.58, 1);
            const landing = point(x, row + n(-1.1, 1.1));
            const across = point(-side * span * n(0.22, 0.65), row + n(-4.1, 4.1));
            const handle = point(x * n(0.26, 0.74), row + n(-3.5, 3.5));
            d += 'C' + [across, handle, landing].map(svgPoint).join(' ');
            if (j < passes - 1) {
              const next = row + thickness / (passes - 1);
              d += 'Q' + svgPoint(point(x + side * n(0.5, 3.8), (row + next) / 2)) + ' ' +
                svgPoint(point(x - side * n(1.5, 5.1), next));
            }
          }
          path(d, 'none', colors[i], n(5.2, 6.8));
          if (i > 0 && n(0, 1) < 0.83) {
            const x = n(-0.67, 0.03) * span;
            path('M' + svgPoint(point(x, n(0.5, 4.2))) + 'Q' +
              [point(x + span * 0.34, -1.4), point(x + span * n(0.81, 1.20), n(-14, -8))].map(svgPoint).join(' '),
              'none', colors[i - 1], n(2.5, 3.4));
          }
          pin(...point((i % 2 ? -1 : 1) * span, 0));
        }

        // At each boundary, interleave marks in the two neighboring inks.
        // Their proportions shift across the seam without a third blended fill.
        const borderStrokes = colors.map(() => []);
        for (let i = 0; i < bands.length - 1; i++) {
          const upper = bands[i], lower = bands[i + 1];
          const left = Math.max(upper.center - upper.span, lower.center - lower.span);
          const right = Math.min(upper.center + upper.span, lower.center + lower.span);
          const centerY = (upper.y + lower.y) / 2;
          const angle = (upper.inclination + lower.inclination) / 2;
          const marks = integer(9, 12);
          for (const lane of [-1, 0, 1]) {
            for (let j = 0; j < marks; j++) {
              const t = (j + n(0.15, 0.85)) / marks;
              const x = left + 3 + (right - left - 6) * t;
              const across = lane * 3.35 + n(-1.65, 1.65);
              const probability = 0.5 + across * 0.068;
              const color = n(0, 1) < probability ? i + 1 : i;
              const y = centerY + angle * (x - (upper.center + lower.center) / 2) + across;
              const reach = n(4, 10);
              const tilt = angle + n(-0.28, 0.28);
              const from = [x - reach / 2, y - tilt * reach / 2];
              const to = [x + reach / 2, y + tilt * reach / 2];
              const handle = [x + n(-1.4, 1.4), y + n(-1.15, 1.15)];
              borderStrokes[color].push('M' + svgPoint(from) + 'Q' + [handle, to].map(svgPoint).join(' '));
            }
          }
        }
        for (const [i, marks] of borderStrokes.entries()) {
          path(marks.join(''), 'none', colors[i], 2.65);
        }
      });
      return slanted ? 'diagonal stack' : 'layered stack';
    },
    Wrack({ n, integer, turn, base, accent, ink, light, group, path, anchor }) {
      const form = integer(0, 3);
      const stone = mixHex(light, base, 0.15), shadow = mixHex(accent, base, 0.34);
      const seam = mixHex(base, ink, 0.35);
      const point = p => p.map(v => Math.round(v * 100) / 100).join(' ');
      const lerp = (a,b,t) => a.map((v,i) => v + (b[i]-v)*t);
      const center = pts => pts.reduce((a,p) => [a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);
      // Each edge has its own broken profile, not a scaled stock silhouette.
      const chip = (a,b,depth) => {
        const dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy);
        if(len<5) return [a];
        const count=integer(0,Math.min(4,Math.floor(len/7)));
        return [a,...Array.from({length:count},(_,i)=>{
          const t=(i+ n(0.22,0.78))/count, p=lerp(a,b,t);
          const d=n(-depth,depth)*Math.min(1,len/16);
          return [p[0]-dy/len*d,p[1]+dx/len*d];
        })];
      };
      const broken = (pts, depth=3) => pts.flatMap((p,i)=>chip(p,pts[(i+1)%pts.length],depth));
      const inside = (p,pts) => {
        let hit=false;
        for(let i=0,j=pts.length-1;i<pts.length;j=i++){
          const a=pts[i],b=pts[j];
          if((a[1]>p[1])!==(b[1]>p[1]) && p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]) hit=!hit;
        }
        return hit;
      };
      const lineInside=(a,b,pts)=>Array.from({length:17},(_,i)=>lerp(a,b,i/16)).every(p=>inside(p,pts));
      const masonry = (pts, fill=stone, weight=3.5, cracks=true) => {
        path(contour(pts,n(0.07,0.18)),fill,ink,weight);
        if(!cracks) return;
        const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
        const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
        // Sample fractures within the actual polygon, including concave ruins.
        for(let k=0,count=integer(1,4);k<count;k++){
          let a=null;
          for(let j=0;j<24;j++){
            const p=[n(l,r),n(t,b)];
            if(inside(p,pts)){a=p;break;}
          }
          if(!a) continue;
          const run=[a], heading=n(0,Math.PI*2);
          let angle=heading;
          for(let j=0,steps=integer(2,4);j<steps;j++){
            angle+=n(-0.9,0.9);
            const len=n(4,10), p=[a[0]+Math.cos(angle)*len,a[1]+Math.sin(angle)*len];
            if(!lineInside(a,p,pts)) break;
            run.push(p);a=p;
          }
          if(run.length<2) continue;
          path('M'+run.map(point).join('L'),'none',seam,weight*0.66);
          if(run.length>2 && n(0,1)<0.4){
            const p=run[1], q=[p[0]+Math.cos(heading+1.5)*n(4,9),p[1]+Math.sin(heading+1.5)*n(4,9)];
            if(lineInside(p,q,pts)) path('M'+point(p)+'L'+point(q),'none',seam,weight*0.52);
          }
        }
      };
      const shard=(x,y,w,h,angle,fill,detail=true)=>{
        const pts=broken([[-w,-h*n(0.45,1)],[-w*n(0.2,0.7),-h],[w*n(0.3,0.8),-h*n(0.45,1)],[w,h*n(-0.3,0.5)],[w*n(0.25,0.9),h],[-w*n(0.4,0.95),h*n(0.5,1)]],Math.min(2,w*0.18,h*0.2));
        group('translate('+x+' '+y+') rotate('+angle+')',()=>masonry(pts,fill,w>10?3.3:2.5,detail&&w>7));
        return {x,y,w,h,pts};
      };
      oriented(turn*26+n(-9,9),group,anchor,pin=>{
        const bodies=[];
        if(form===0){
          const w=n(16,29),top=n(-35,-21),foot=n(15,29),lean=n(-9,9);
          const left=-w,right=w;
          // Monotone top with independently missing masonry courses.
          const count=integer(3,7), roof=[];
          for(let i=0;i<=count;i++){
            const x=left+(right-left)*i/count;
            roof.push([x+lean,top+n(0,13)+(n(0,1)<0.25?n(5,15):0)]);
          }
          const pts=[...roof,[right+n(-3,3),n(-1,11)],[right+n(-7,2),foot]];
          const gaps=integer(0,2);
          const centers=Array.from({length:gaps},(_,i)=>right-(i+1)*(2*w)/(gaps+1));
          for(const x of centers){
            const half=n(3,Math.min(8,w/(gaps+1)-1)), rise=n(5,Math.min(25,foot-top-17));
            pts.push([x+half,foot+n(-2,2)],[x+half*n(0.3,0.8),foot-rise],[x-half*n(0.4,0.9),foot-rise+n(-2,3)],[x-half,foot+n(-2,2)]);
          }
          pts.push([left+n(-1,5),foot+n(-3,2)],[left+n(-3,3),n(-4,10)]);
          const wall=broken(pts,2.3);
          masonry(wall);
          bodies.push(wall);
        } else if(form===1){
          const angle=n(-66,66), w=n(9,17), top=n(-32,-21),foot=n(16,27), taper=n(0.55,1.3);
          const mold=n(0,1)<0.76?n(3,8):0, lean=n(-6,6);
          const pts=broken([[-w*taper+lean,top+n(0,6)],[-w*0.15+lean,top+n(-3,5)],[w*taper+lean,top+n(0,10)],[w,n(-5,8)],[w,foot-9],[w+mold,foot-5],[w+mold*n(0.3,1),foot+n(-3,2)],[-w-mold*n(0.4,1),foot+n(-3,3)],[-w-mold,foot-5],[-w,foot-10],[-w,n(-5,5)]],2.6);
          const world=pts.map(p=>rotatePoint(angle,...p));
          group('rotate('+angle+')',()=>{
            masonry(pts);
            if(mold>0){
              const a=[-w*0.75,foot-6],b=[w*0.75,foot-6+n(-2,2)];
              if(lineInside(a,b,pts)) path('M'+point(a)+'L'+point(b),'none',seam,2.6);
            }
          });
          bodies.push(world);
        } else if(form===2){
          const radius=n(19,29),thickness=n(8,15),start=n(190,245),span=n(55,135),count=integer(3,6);
          const cx=n(-5,5),cy=n(7,14);
          const at=(a,r)=>[cx+Math.cos(a*Math.PI/180)*r,cy+Math.sin(a*Math.PI/180)*r];
          let a=start;
          for(let i=0;i<count;i++){
            const end=start+span*(i+1)/count+n(-2,2);
            const gap=n(0.8,2.5), inner=radius-thickness+n(-2,2);
            const outer=radius+n(-2,2), mid=(a+end)/2;
            const pts=broken([at(a+gap,outer),at(mid,outer+n(-1,2)),at(end-gap,outer),at(end-gap,inner),at(mid,inner+n(-1,1)),at(a+gap,inner)],1.5);
            if(i===0||i===count-1||n(0,1)>0.12){
              masonry(pts,i%3===0?shadow:stone,3.1,n(0,1)<0.55);
              bodies.push(pts);
            }
            a=end;
          }
        } else {
          // Collapsed heaps can have two large pieces or no dominant body.
          const count=integer(3,6), dominant=n(0,1)<0.55;
          for(let i=0;i<count;i++){
            const x=(i-(count-1)/2)*n(8,11)+n(-3,3);
            const y=n(-9,17)-(i%2)*n(4,12);
            const w=dominant&&i===Math.floor(count/2)?n(13,18):n(6,11);
            const h=n(5,11),angle=n(-75,75);
            const p=shard(x,y,w,h,angle,i%3===0?shadow:stone);
            bodies.push(p.pts.map(q=>{const z=rotatePoint(angle,...q);return [x+z[0],y+z[1]];}));
          }
        }
        // Pick debris sites on actual exposed edges, then scatter outward.
        const placed=[];
        const count=integer(3,8);
        for(let i=0;i<count;i++){
          for(let attempt=0;attempt<18;attempt++){
            const body=bodies[integer(0,bodies.length-1)], j=integer(0,body.length-1);
            const a=body[j],b=body[(j+1)%body.length],p=lerp(a,b,n(0.15,0.85)),c=center(body);
            let dx=p[0]-c[0],dy=p[1]-c[1],len=Math.hypot(dx,dy)||1;
            const w=n(3.5,8),h=n(3,6.5),dist=n(7,17)+Math.max(w,h)*0.5;
            const x=p[0]+dx/len*dist,y=p[1]+dy/len*dist,extent=Math.hypot(w,h);
            if(Math.hypot(x,y)+extent>54 || placed.some(q=>Math.hypot(q.x-x,q.y-y)<(q.extent+extent)*0.85)) continue;
            if(bodies.some(poly=>inside([x,y],poly)||poly.some(q=>Math.hypot(q[0]-x,q[1]-y)<extent*0.8))) continue;
            shard(x,y,w,h,n(-90,90),i%3===0?shadow:stone);
            placed.push({x,y,extent});
            if(i%3===0) pin(x,y);
            break;
          }
        }
        const primary=bodies.reduce((a,b)=>a.length>b.length?a:b);
        const topPoint=primary.reduce((a,b)=>a[1]<b[1]?a:b);
        pin(...topPoint);
      });
      return ['wall remnant','toppled column','shattered arch','rubble heap'][form];
    },
  };

  function familyLayer(name, seed, palette, drive = null, prefix = null) {
    const attachments = [];
    const profile = traits.adornments[name];
    const record = (bodyTransform, color, point, extent = profile.suffixRadius * 1.5) => {
      const [x, y, angle] = point;
      const transform = `${bodyTransform} translate(${x} ${y}) rotate(${angle})`;
      const attachment = {
        id: attachments.length,
        bodyTransform,
        transform,
        color,
        extent,
        frameScale: [...bodyTransform.matchAll(/scale\(([^)]+)\)/g)].reduce(
          (product, match) => product * Math.abs(Number(match[1].split(' ')[0])),
          1,
        ),
        point: [...point],
        rotationRange:
          profile.rotationRange ?? (Math.abs(Math.sin((angle * Math.PI) / 180)) > 0.7 ? 22 : 35),
        jitter: profile.jitter ?? 0.18,
      };
      attachments.push(attachment);
      return attachment;
    };
    const [kind, count, scale, param] = traits.families[name],
      iconSize = iconScale('family', name);
    const { bits, n } = layer('family:' + name + ':' + seed);
    const { path, circle, line, rect, star, spiral, leaf } = tools(bits);
    bits.push(
      `<g data-layer="family" data-trait="${esc(name)}" stroke-linecap="round" stroke-linejoin="round">`,
    );
    if (illustrated[name]) {
      const pose = random('pose:' + name + ':' + seed);
      const turn = pose() * 2 - 1;
      const size = drive?.size ?? (1.7 * iconSize * (0.96 + pose() * 0.08));
      const boundary = drive?.rippleBoundary;
      if (boundary) {
        const { x, y, scale } = drive.instance;
        const [nx,ny] = boundary.normal;
        const distance = ((fmt(x)-400)*nx+(fmt(y)-400)*ny-boundary.offset)/(size*fmt(scale));
        drive = { rippleSurface: { angle:boundary.angle, distance, shared:true } };
      }
      const transform = `translate(400 400) scale(${size}) ${name === 'Fable' || boundary ? '' : ['Yonder', 'Hyrax', 'Jowl', 'Jumble', 'Kindle', 'Pylon', 'Quiver', 'Myrrh', 'Skald', 'Umber', 'Wrack', 'Wobble', 'Xebec', 'Zymic', 'Zephyr'].includes(name) ? 'scale(' + mirrorFor(seed, 'family', name, 0).x + ' 1)' : mirrorTransform(seed, 'family', name, 0)}`;
      const [base, accent, third = base] = palette;
      // Static uses midtone fills and a dedicated dark ink across all illustrated families.
      const ink = prefix === 'Static' ? '#101923' : mixHex(base, '#000000', 0.53);
      const light = mixHex(base, '#ffffff', prefix === 'Static' ? 0.55 : 0.36);
      const integer = (lo, hi) => Math.floor(n(lo, hi + 1));
      const anchor = (x, y, angle = Math.atan2(y, x) * 180 / Math.PI) =>
        record(transform, accent, [x, y, angle], 11);
      const group = (movement, draw) => {
        bits.push(`<g transform="${movement}">`);
        draw();
        bits.push('</g>');
      };
      bits.push(`<g data-family-body="0" transform="${transform}" color="${ink}">`);
      if (name === 'Cinder') drive = { ...drive, displayScale: size * (drive?.instanceScale ?? 1) * (drive?.viewportWidth ?? 320) / 800 };
      const variant = illustrated[name]({
        drive, seed, n, integer, turn, palette, base, accent, third, ink, light, anchor, group, path, circle, line, rect,
      });
      bits.push('</g></g>');
      return { svg: bits.join(''), name, kind, attachments, variant, size };
    }
      for (let i = 0; i < 1; i++) {
        const angle = n(0, Math.PI * 2),
          radius = Math.sqrt(n(0, 1)) * 12,
          x = 400 + Math.cos(angle) * radius,
          y = 400 + Math.sin(angle) * radius,
          s = (170 / profile.bodyRadius) * 50 * n(0.96, 1.04),
          color = palette[i % palette.length];
        const rotation = [
          'harp',
          'ship',
          'valley',
        ].includes(kind)
          ? n(-12, 12)
          : n(-180, 180);
        const transform = `translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(rotation)}) scale(${fmt(((s / 50) * iconSize) / 2)}) ${mirrorTransform(seed, 'family', name, i)}`;
        if (kind !== 'jumble') profile.points.forEach((point) => record(transform, color, point));
        bits.push(`<g data-family-body="0" transform="${transform}" color="${color}">`);
        switch (kind) {
          case 'ember': {
            const charred = !!param;
            const count = Math.floor(n(charred ? 5 : 7, charred ? 9 : 12));
            const phase = n(0, Math.PI*2), rx = n(29,39), ry = n(34,44);
            const points = Array.from({length:count}, (_,k) => {
              const a = phase + k*Math.PI*2/count + n(-0.16,0.16);
              const r = n(charred ? 0.68 : 0.86,1.12);
              return [rx*r*Math.cos(a),ry*r*Math.sin(a)];
            });
            let d = points.map(([x,y],k) => (k?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ')+'Z';
            if (!charred) {
              const mid = (p,q) => [(p[0]+q[0])/2,(p[1]+q[1])/2];
              const first = mid(points[count-1],points[0]);
              d = 'M'+first.join(' ');
              for(let k=0;k<count;k++) d += 'Q'+points[k].join(' ')+' '+mid(points[k],points[(k+1)%count]).join(' ');
              d += 'Z';
            }
            path(d,'currentColor','none',1,charred?n(0.55,0.78):n(0.18,0.35));
            const cx=n(-7,7), cy=n(-7,7), core=n(charred?7:12,charred?14:21);
            circle(cx,cy,core,'currentColor','none',1,charred?n(0.18,0.38):n(0.75,0.95));
            if(charred) {
              const cracks=Math.floor(n(2,5));
              for(let k=0;k<cracks;k++) {
                const a=phase+k*Math.PI*2/cracks+n(-0.3,0.3);
                const r=n(15,23);
                path(`M${cx} ${cy}L${cx+Math.cos(a+0.3)*r*0.55} ${cy+Math.sin(a+0.3)*r*0.55}L${cx+Math.cos(a)*r} ${cy+Math.sin(a)*r}`,'none','currentColor',n(0.8,1.8),0.65);
              }
            } else {
              circle(cx,cy,core*n(0.35,0.65),'currentColor','none',1,0.85);
            }
            const sparks=Math.floor(n(charred?1:3,charred?5:9));
            for(let k=0;k<sparks;k++) circle(n(-35,35),n(-70,-40),n(1,3.5),'currentColor','none',1,n(0.4,0.95));
            break;
          }
          case 'blob': {
            const lobes = param + Math.floor(n(-2,3)), amplitude = n(6,13), phase = n(0,6.28);
            let d = '';
            for (let k = 0; k <= 80; k++) {
              const a = (k * Math.PI) / 40,
                r = 36 + amplitude * Math.sin(a * lobes + phase) + 4 * Math.cos(a * 3);
              d += (k ? 'L' : 'M') + fmt(Math.cos(a) * r) + ' ' + fmt(Math.sin(a) * r);
            }
            path(d + 'Z', 'currentColor', 'none', 1, 0.55);
            break;
          }
          case 'wind': {
            const curl = n(32,58);
            path(
              `M-65 0H25C65 0 65 -${curl} 35 -35C15 -28 35 -10 40 -20M-45 15H5C45 15 45 ${curl+10} 20 40`,
              'none',
              'currentColor',
              2,
            );
            break;
          }
          case 'road': {
            const bend = n(-42,-15);
            path(`M-55 55Q${bend} 15 -5 10T30 -50M-5 10Q30 17 55 -15`, 'none', 'currentColor', 7, 0.35);
            path(`M-55 55Q${bend} 15 -5 10T30 -50`, 'none', 'currentColor', 1);
            break;
          }
          case 'valley': {
            const w=n(52,70), depth=n(22,43), center=n(-13,13), rim=n(-52,-34);
            path(`M-${w} ${rim}L${-w*.55} ${n(-30,-8)} ${-w*.3} ${n(-43,-20)} ${center} ${depth} ${w*.35} ${n(-38,-12)} ${w*.65} ${n(-24,-5)} ${w} ${rim+n(-8,8)}M${-w*.7} -10Q${center} ${depth+n(15,30)} ${w*.7} -10`);
            path(`M${center-12} ${depth}Q${center} ${depth-n(8,16)} ${center+12} ${depth}`);
            break;
          }
          case 'spirit': {
            const width=n(29,40), top=n(-70,-53), tail=n(-40,40), end=n(42,62);
            path(`M-${width} -20C-${width+10} ${top} ${width+10} ${top} ${width} -15C${width*.7} 15 ${tail+18} 28 ${tail} ${end}C${tail-25} 38 -${width+10} 17 -${width} -20Z`,'currentColor','none',1,0.25);
            const eyeY=n(-31,-18), eyeX=n(-5,5), gap=n(9,14);
            circle(eyeX-gap,eyeY,n(3,5),'currentColor');
            circle(eyeX+gap,eyeY+n(-3,3),n(3,5),'currentColor');
            path(`M0 10Q${tail-18} 30 ${tail} ${end}`);
            break;
          }
          case 'ship': {
            const masts = Math.floor(n(2, 5));
            const half = n(53, 65), deck = 24, depth = n(17, 28);
            const bow = n(12, 25), stern = n(14, 27);
            path(`M-${half} ${deck}H${half}L${half-bow} ${deck+depth}H${-half+stern}Z`, 'currentColor', 'none', 1, 0.6);
            const rigging = n(0, 1) < 0.55;
            const flags = n(0, 1) < 0.45;
            const spacing = (2 * half - 42) / (masts - 1);
            for (let k = 0; k < masts; k++) {
              const x = -half + 10 + k * spacing;
              const top = n(-65, -43) + k * 3;
              const sailWidth = Math.min(n(20, 36), spacing * 0.95);
              const lean = n(-5, 7), curve = n(-5, 9);
              const foot = deck - n(4, 12);
              line(x, deck, x, top);
              path(`M${x} ${top+5}Q${x+sailWidth*0.5+curve} ${(top+foot)/2} ${x+sailWidth} ${foot}L${x+lean} ${foot}Q${x+curve} ${(top+foot)/2} ${x} ${top+5}Z`, 'currentColor', 'currentColor', 1, 0.25);
              if (rigging) {
                line(x, top+8, Math.max(-half, x-spacing*0.65), deck, 0.8);
                line(x-3, foot, x+sailWidth, foot, 1);
              }
              if (flags && n(0, 1) < 0.7) {
                const length = n(9, 17);
                path(`M${x} ${top}l${length} 4 -${length} 5Z`, 'currentColor', 'none');
              }
            }
            const waves = Math.floor(n(3, 6)), waveWidth = 2 * half / waves;
            const amplitude = n(5, 11), water = deck + depth + 7;
            let wave = `M-${half} ${water}`;
            for (let k = 0; k < waves; k++)
              wave += `q${waveWidth/4} -${amplitude} ${waveWidth/2} 0t${waveWidth/2} 0`;
            path(wave);
            break;
          }
          case 'ferment': {
            const radius = n(23, 32), aspect = n(0.82, 1.15);
            const buds = Math.floor(n(1, 4)), phase = n(0, Math.PI*2);
            bits.push(`<ellipse rx="${fmt(radius)}" ry="${fmt(radius*aspect)}" fill="currentColor" opacity="0.25"/>`);
            for (let k = 0; k < buds; k++) {
              const a = phase + k*Math.PI*2/buds + n(-0.25,0.25);
              const r = n(10, 17), distance = radius + r*n(0.05,0.45);
              const x = Math.cos(a)*distance, y = Math.sin(a)*distance*aspect;
              circle(x, y, r, 'currentColor', 'none', 1, n(0.3,0.55));
              if (n(0,1)<0.5) circle(x, y, r*n(0.18,0.3), 'currentColor', 'none');
            }
            const granules = Math.floor(n(2,6));
            for (let k = 0; k < granules; k++) {
              const a = n(0,Math.PI*2), r = radius*n(0.1,0.6);
              circle(Math.cos(a)*r, Math.sin(a)*r*aspect, n(2,5), 'currentColor', 'none');
            }
            const bubbles = Math.floor(n(3,8));
            for (let k = 0; k < bubbles; k++)
              circle(n(-32,32), n(-72,-radius-8), n(2,7), 'none', 'currentColor', n(1,2), n(0.45,0.9));
            break;
          }
          default:
            throw Error('Unimplemented family ' + kind);
        }
        bits.push('</g>');
      }
    bits.push('</g>');
    return { svg: bits.join(''), name, kind, attachments };
  }
  // Prefix palettes and surface textures.
  function textureLayer(name, seed, palette) {
    const kind = traits.prefixes[name][2],
      iconSize = iconScale('prefix', name),
      { bits, n } = layer('prefix:' + name + ':' + seed),
      { path, circle, line, rect, star, spiral, leaf } = tools(bits);
    const soft = ['nap', 'haze', 'mist', 'murk', 'quiet'].includes(kind);
    const count = kind === 'quiet' ? 8 : kind === 'noise' ? 80 : soft ? 12 : 24;
    bits.push(
      `<g data-layer="prefix" data-trait="${esc(name)}" stroke-linecap="round" stroke-linejoin="round" opacity="${kind === 'quiet' ? 0.6 : kind === 'craters' ? 0.32 : kind === 'nap' ? 0.34 : soft ? 0.20 : 0.28}">`,
    );
    for (let i = 0; i < count; i++) {
      const x = n(30, 770),
        y = n(30, 770),
        r = n(5, 18),
        c = palette[i % palette.length];
      bits.push(
        `<g transform="translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(n(-30, 30))}) scale(${iconSize}) ${mirrorTransform(seed, 'prefix', name, i)}" color="${c}">`,
      );
      switch (kind) {
        case 'glow':
          circle(0, 0, r, 'none', 'currentColor', 6, 0.13);
          circle(0, 0, r, 'none', 'currentColor', 1);
          break;
        case 'nap':
          for (let k = 0; k < 7; k++) path(`M${k * 3 - 9} 9q-5 -8 0 -20`, 'none', 'currentColor', 1, 0.85);
          break;
        case 'fur':
          for (let k = 0; k < 9; k++)
            path(
              `M${k - 4} 8q${n(-5, 5)} -10 ${n(-8, 8)} -19`,
              'none',
              'currentColor',
              kind === 'nap' ? 0.6 : 1.4,
            );
          break;
        case 'splatter':
          circle(0, 0, r, 'currentColor', 'none', 1, 0.6);
          for (let k = 0; k < 5; k++)
            circle(n(-25, 25), n(-25, 25), n(1, 4), 'currentColor', 'none');
          break;
        case 'clover':
          for (const [a, b] of [
            [-5, -5],
            [5, -5],
            [-5, 5],
            [5, 5],
          ])
            circle(a, b, 6, 'currentColor', 'none');
          line(0, 5, 3, 18);
          break;
        case 'noise':
          rect(0, 0, n(1, 12), n(1, 4));
          break;
        case 'rays':
          for (let k = 0; k < 8; k++) {
            const a = (k * Math.PI) / 4;
            line(Math.cos(a) * 5, Math.sin(a) * 5, Math.cos(a) * r, Math.sin(a) * r);
          }
          break;
        case 'resin':
          path(`M0 -${r}Q${r} 5 0 ${r}Q-${r} 5 0 -${r}Z`, 'currentColor', 'none', 1, 0.35);
          circle(-3, 2, 2, 'currentColor');
          break;
        case 'speed':
        case 'ticks':
        case 'skip':
        case 'pith':
          line(
            0,
            0,
            kind === 'pith' ? 8 : r * 2,
            kind === 'ticks' ? -r : 0,
            kind === 'speed' ? 2 : 1,
          );
          if (kind === 'skip') circle(-7, 3, 2, 'currentColor');
          break;
        case 'curls':
          path('M-18 12C-28 -18 12 -25 12 -5S-12 9 -8 -4', 'none', 'currentColor', 2);
          break;
        case 'vortex':
          for (let k = 0; k < 3; k++) { bits.push(`<g transform="rotate(${k * 120})">`); path('M0 0Q25 -8 20 -30', 'none', 'currentColor', 2); bits.push('</g>'); }
          break;
        case 'spiral':
          spiral(r, kind === 'vortex' ? 2.6 : 1.5, kind === 'curls' ? 1 : 2);
          break;
        case 'lightning':
          path('M0 -20L-12 2 4 -2 -5 20 20 -8 5 -5Z', 'currentColor', 'none');
          break;
        case 'frost':
          for (let k = 0; k < 6; k++) {
            bits.push(`<g transform="rotate(${k * 60})">`);
            path(
              'M0 0V-18M0 -8l-6 -5M0 -8l6 -5M0 -13l-4 -4M0 -13l4 -4',
              'none',
              'currentColor',
              0.8,
            );
            bits.push('</g>');
          }
          break;
        case 'pepper':
          path('M-12 -8L12 -3 3 8 -8 5Z', 'currentColor', 'none');
          break;
        case 'pigment':
          for (let k = 0; k < 6; k++) rect(n(-r,r), n(-r,r), n(2,5), n(2,5));
          break;
        case 'foil':
          path(
            `M-${r} 0L0 -${r} ${r} 5 2 ${r / 2}Z`,
            'currentColor',
            'none',
            1,
            kind === 'foil' ? 0.8 : 0.5,
          );
          break;
        case 'murk':
          path('M-35 0Q-25 -40 10 -25T35 15Q0 40 -35 0Z', 'currentColor', 'none', 1, 0.55);
          break;
        case 'haze':
          circle(0, 0, r * 4, 'currentColor', 'none', 1, 0.3);
          circle(r, -r, r * 3, 'currentColor', 'none', 1, 0.2);
          break;
        case 'facets':
          path(`M0 -${r * 2}L${r} 0 0 ${r * 2} -${r} 0Z`, 'currentColor', 'currentColor', 0.8, 0.2);
          line(0, -r * 2, 0, r * 2, 0.7);
          break;
        case 'rhythm':
          rect(0, 0, 3, r * 2);
          circle(8, 0, 3, 'currentColor');
          break;
        case 'edge':
          path('M-12 12L12 -12 4 2Z', 'currentColor', 'none');
          break;
        case 'craters':
          circle(0, 0, r * 1.35, '#172844', 'none', 1, 0.65);
          path(`M-${r * 1.35} 0 A${r * 1.35} ${r * 1.35} 0 0 1 ${r * 1.35} 0`, 'none', '#e1e7ff', 2, 0.85);
          path(`M-${r * 1.35} 0 A${r * 1.35} ${r * 1.35} 0 0 0 ${r * 1.35} 0`, 'none', '#101b35', 2, 0.9);
          break;
        case 'mist':
          path('M-65 0Q0 -10 65 0', 'none', 'currentColor', 12, 0.5);
          break;
        case 'quirks':
          path('M-12 8Q-20 -15 0 -12T8 4', 'none', 'currentColor', 2); circle(10, 8, 3, 'currentColor', 'none');
          break;
        case 'whimsy':
          path('M-15 0Q-15 -18 0 -5Q15 -18 15 0L0 15Z', 'none', 'currentColor', 2);
          break;
        case 'odd':
          if (i % 3 === 0) spiral(r, 1);
          else if (i % 3 === 1) {
            circle(0, 0, r);
            circle(r / 3, 0, 2, 'currentColor');
          } else {
            line(-r, 0, r, 0);
            circle(0, -r, r / 3, 'currentColor');
          }
          break;
        case 'needles':
        case 'thorns':
          path(
            kind === 'needles' ? 'M-10 10L0 -20 3 8' : 'M-12 10Q5 -5 0 -20L12 4Z',
            kind === 'thorns' ? 'currentColor' : 'none',
          );
          break;
        case 'stitch':
        case 'cross':
          line(-r, -r, r, r, kind === 'cross' ? 3 : 1);
          line(r, -r, -r, r, kind === 'cross' ? 3 : 1);
          break;
        case 'rust':
          for (let k = 0; k < 8; k++) circle(n(-r, r), n(-r, r), n(0.5, 3), 'currentColor', 'none');
          break;
        case 'stars':
          star(r, 4, 0.12);
          break;
        case 'halo':
          circle(0, 0, r * 2, 'none', 'currentColor', 4, 0.2);
          circle(0, 0, r, 'none', 'currentColor', 1, 0.8);
          break;
        case 'confetti':
          rect(0, 0, r * 0.5, r);
          break;
        case 'cells':
          circle(0, 0, r);
          circle(4, 0, r * 0.4, 'currentColor', 'none', 1, 0.5);
          circle(-r, 0, 3);
          break;
        case 'sprouts':
          path('M0 16V-3');
          leaf(0, -4, 8);
          bits.push('<g transform="scale(-1 1)">');
          leaf(0, -8, 7);
          bits.push('</g>');
          break;
        case 'zest':
          path('M-8 10Q-20 -12 0 -14Q20 -12 8 3', 'none', 'currentColor', 3);
          break;
        case 'elbows':
          path('M-15 -15H5V10H19');
          break;
        case 'wind':
          path('M-40 0H10q24 0 16 -14q-10 -12 -15 0');
          break;
        case 'spots':
          circle(0, 0, r, 'currentColor', 'none', 1, 0.35);
          circle(r, 0, r * 0.6, 'currentColor', 'none', 1, 0.35);
          break;
        case 'grain':
          for (let k = 0; k < 5; k++) line(-20, k * 4, 20, k * 4 - 6);
          break;
        case 'wood':
          for (let k = 0; k < 4; k++)
            path(`M-25 ${k * 5}q25 ${-r} 50 0`, 'none', 'currentColor', kind === 'grain' ? 0.6 : 1);
          break;
        case 'stilts':
          path('M-15 25L-5 -20 5 -8 15 27');
          break;
        case 'quiet':
          // Keep the texture sparse, with marks large enough to read on mobile.
          // Successive dash segments fade without requiring per-mark SVG filters.
          if (i % 2 === 0) circle(0, 0, 3, 'currentColor', 'none');
          else {
            path('M-9 0h6', 'none', 'currentColor', 2, 0.9);
            path('M-3 0h6', 'none', 'currentColor', 2, 0.55);
            path('M3 0h6', 'none', 'currentColor', 2, 0.25);
          }
          break;
        case 'ink':
          circle(0, 0, r, 'currentColor', 'none', 1, 0.75);
          circle(r + 6, 5, 2, 'currentColor', 'none');
          break;
        case 'knots':
          circle(0, 0, r, 'none', 'currentColor', 2); circle(0, 0, r * 0.4, 'currentColor', 'none');
          break;
        case 'nubs':
          circle(0, 0, kind === 'nubs' ? 4 : r, 'currentColor', 'none', 1, 0.4);
          circle(4, -3, 2, 'currentColor', 'none');
          break;
        case 'lean':
          circle(-6, 0, r);
          circle(r, 5, r * 0.35, 'currentColor', 'none');
          break;
        case 'rips':
          path('M-15 10L-9 -12 -3 -4 5 -17 7 1 17 4Z', 'currentColor', 'none', 1, 0.6);
          break;
        case 'leaves':
          leaf(-8, 0, r);
          break;
        case 'steps':
          path('M-18 12h8V-3H2v-12h17');
          break;
        case 'bent':
          path('M-15 -7L7 -18 4 0 20 12 -13 20Z');
          break;
        case 'yap':
          path('M-15 0l10 -5M-10 10l10 -10M0 15V5');
          break;
        case 'zones':
          circle(0, 0, r * 2, 'currentColor', 'none', 1, 0.15);
          circle(0, 0, r, 'none', 'currentColor', 2);
          break;
        default:
          throw Error('Unimplemented texture ' + kind);
      }
      bits.push('</g>');
    }
    bits.push('</g>');
    return bits.join('');
  }
  // Approximate native gesture radii; small glyphs need a larger multiplier
  // than sprawling bursts to achieve the same visible adornment size.
  // Conservative radial extent of the generated native SVG. Bézier control
  // hulls bound curves without sampling; ellipse/arc bounds are conservative.
  // All coordinates are measured relative to the attachment origin.
  function suffixGlyphRadius(svg) {
    let radius = 0;
    const stack = [[1,0,0,1,0,0]];
    const multiply = (a,b) => [
      a[0]*b[0]+a[2]*b[1], a[1]*b[0]+a[3]*b[1],
      a[0]*b[2]+a[2]*b[3], a[1]*b[2]+a[3]*b[3],
      a[0]*b[4]+a[2]*b[5]+a[4], a[1]*b[4]+a[3]*b[5]+a[5],
    ];
    const numbers = (value) => (value.match(/[+-]?(?:\d*\.?\d+)(?:e[+-]?\d+)?/gi)||[]).map(Number);
    for (const match of svg.matchAll(/<(\/?)(g|path|circle|rect|ellipse|line)\b([^>]*)>/g)) {
      const [, closing, tag, attributes] = match;
      if (closing) { if(tag==='g') stack.pop(); continue; }
      const attrs = Object.fromEntries([...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));
      let matrix = stack[stack.length-1];
      for (const t of (attrs.transform||'').matchAll(/(\w+)\(([^)]*)\)/g)) {
        const [x,y=0,z=0]=numbers(t[2]);
        if(t[1]==='translate') matrix=multiply(matrix,[1,0,0,1,x,y]);
        else if(t[1]==='rotate') {
          const a=x*Math.PI/180,c=Math.cos(a),d=Math.sin(a);
          matrix=multiply(matrix,[c,d,-d,c,y-c*y+d*z,z-d*y-c*z]);
        } else if(t[1]==='scale') {
          const v=numbers(t[2]);matrix=multiply(matrix,[v[0],0,0,v[1]??v[0],0,0]);
        } else throw Error('Unsupported suffix transform '+t[1]);
      }
      if(tag==='g'){stack.push(matrix);continue;}
      const point=(x,y)=>{radius=Math.max(radius,Math.hypot(matrix[0]*x+matrix[2]*y+matrix[4],matrix[1]*x+matrix[3]*y+matrix[5]));};
      const val=(k)=>Number(attrs[k]??0);
      const box=(x,y,w,h)=>{point(x,y);point(x+w,y);point(x,y+h);point(x+w,y+h);};
      if(tag==='circle'||tag==='ellipse'){
        const rx=val(tag==='circle'?'r':'rx'),ry=val(tag==='circle'?'r':'ry');
        const x=val('cx'),y=val('cy');
        // Native transforms are rigid, so a circumscribed disk is safe.
        const center=Math.hypot(matrix[0]*x+matrix[2]*y+matrix[4],matrix[1]*x+matrix[3]*y+matrix[5]);
        radius=Math.max(radius,center+Math.max(rx,ry)*Math.max(Math.hypot(matrix[0],matrix[1]),Math.hypot(matrix[2],matrix[3])));
      } else if(tag==='rect') box(val('x'),val('y'),val('width'),val('height'));
      else if(tag==='line'){point(val('x1'),val('y1'));point(val('x2'),val('y2'));}
      else {
        const tokens=attrs.d.match(/[a-df-z]|[+-]?(?:\d*\.?\d+)(?:e[+-]?\d+)?/gi)||[];
        const arity={M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7,Z:0};
        let i=0,cmd='',x=0,y=0,sx=0,sy=0,control=null,previous='';
        while(i<tokens.length){
          if(/^[a-z]$/i.test(tokens[i]))cmd=tokens[i++];
          const type=cmd.toUpperCase(), relative=cmd!==type, count=arity[type];
          if(count===undefined)throw Error('Unsupported suffix path '+cmd);
          if(type==='Z'){point(sx,sy);x=sx;y=sy;control=null;previous=type;cmd='';continue;}
          const v=tokens.slice(i,i+count).map(Number);i+=count;
          if(v.length!==count||v.some(n=>!Number.isFinite(n)))throw Error('Invalid suffix path '+attrs.d);
          const X=(n)=>n+(relative?x:0),Y=(n)=>n+(relative?y:0);
          let nx=x,ny=y,next=null;
          if(type==='H')nx=X(v[0]);
          else if(type==='V')ny=Y(v[0]);
          else if(type==='A'){
            nx=X(v[5]);ny=Y(v[6]);
            // The only emitted arcs are axis-aligned half ellipses (Doink).
            if(v[2]!==0||Math.abs(ny-y)>1e-8||Math.abs(Math.abs(nx-x)-2*Math.abs(v[0]))>0.05)
              throw Error('Unsupported suffix arc geometry');
            const rx=Math.max(Math.abs(v[0]),Math.abs(nx-x)/2),ry=Math.abs(v[1])*Math.max(1,Math.abs(nx-x)/(2*Math.abs(v[0])));
            box((x+nx)/2-rx,(y+ny)/2-ry,2*rx,2*ry);
          }else{
            nx=X(v[count-2]);ny=Y(v[count-1]);
            if(type==='C'){point(X(v[0]),Y(v[1]));next=[X(v[2]),Y(v[3])];}
            if(type==='Q'||type==='S')next=[X(v[0]),Y(v[1])];
            if(type==='S'||type==='T'){
              const compatible=type==='S'?['C','S']:['Q','T'];
              const reflected=control&&compatible.includes(previous)?[2*x-control[0],2*y-control[1]]:[x,y];
              point(...reflected);if(type==='T')next=reflected;
            }
            if(next)point(...next);
          }
          point(nx,ny);x=nx;y=ny;control=next;previous=type;
          if(type==='M'){sx=x;sy=y;cmd=relative?'l':'L';}
        }
      }
    }
    if(!Number.isFinite(radius)||radius<=0)throw Error('Invalid suffix glyph radius');
    return radius;
  }
  function countScale(count) {
    return [0.95, 0.86, 0.8, 0.75, 0.71, 0.68, 0.65, 0.62, 0.6][count - 1];
  }
  // Suffix details use the recorded family coordinate frames, never canvas positions.
  function suffixLayer(name, seed, palette, family, sceneScale, crowded, glyphBounds) {
    const [kind] = traits.suffixes[name],
      iconSize = iconScale('suffix', name),
      { bits, n } = layer('suffix:' + name + ':' + seed);
    bits.push(
      `<g data-layer="suffix" data-trait="${esc(name)}" data-family="${esc(family.name)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.95">`,
    );
    const placements = adornmentPlacements(
      {
        ...family,
        attachments: family.attachments.map((attachment) => ({
          ...attachment,
          // Keep details legible after both family and plate scaling, including
          // the smallest seeded size variation. Explicit suffix overrides apply after this.
          extent: Math.max(attachment.extent, 18 / (sceneScale * attachment.frameScale * 0.92)),
        })),
      },
      name,
      seed,
    );
    for (let i = 0; i < placements.length; i++) {
      const { attachment, rotation, outward, tangent, scale: variation, profile, strength, mirror } = placements[i];
      const glyphBits = [];
      const { path, circle, line, rect, star, spiral } = tools(glyphBits);
      const bubble = (x = 0, y = 0, r = 17) => {
        circle(x, y, r, 'none', 'currentColor', 1.5);
        path(`M${x - r / 2} ${y + r * 0.8}l-5 10 13 -7`);
      };
      const sound = (r = 20, count = 3, spacing = 9) => {
        for (let k = 0; k < count; k++)
          path(`M${k * spacing} -${r + k * 5}Q${r + k * spacing * 2} 0 ${k * spacing} ${r + k * 5}`);
      };
      // Each specimen and family landmark gets its own reproducible geometry.
      // Keep the shape stream separate from placement and local jitter.
      const shapeRng = random(JSON.stringify(['suffix-shape:v2', name, seed, attachment.id]));
      const between = (min, max) => min + shapeRng() * (max - min);
      const integer = (min, max) => Math.floor(between(min, max + 1));
      switch (kind) {
        case 'sneeze': {
          // Draw the lines along one swept fan. Particles occupy irregular
          // pockets between adjacent trails instead of filling the whole fan.
          const dotLed = shapeRng() < 0.48;
          const count = dotLed ? integer(4, 5) : integer(4, 6);
          const spread = dotLed ? between(0.010, 0.013) : between(0.008, 0.011);
          const drift = between(-0.30, 0.30), bend = between(-0.006, 0.006);
          const flare = between(0.000045, 0.00009);
          const offsets = [0];
          for (let k = 1; k < count; k++) offsets.push(offsets[k - 1] + between(12, 17));
          const center = offsets.at(-1) / 2;
          const lanes = offsets.map(offset => offset - center);
          // Roots occupy a narrow band by the attachment. The outward
          // trajectories open from that band into a spray.
          const y = (x, lane) => drift * x + bend * x * x + lane * (0.70 + spread * (x + 44) + flare * (x + 44) ** 2);
          const slope = (x, lane) => drift + 2 * bend * x + lane * (spread + 2 * flare * (x + 44));

          const pockets = integer(2, 3), first = integer(0, count - 1 - pockets);
          const pocketStart = dotLed ? between(8, 21) : between(-17, 1);
          const stagger = between(-5, 5);
          let front = -Infinity;
          for (let k = first; k < first + pockets; k++) {
            const particles = integer(2, 3);
            let x = Math.max(-18, pocketStart + (k - first - (pockets - 1) / 2) * stagger + between(-7, 7));
            for (let n = 0; n < particles; n++) {
              const lane = lanes[k] + (lanes[k + 1] - lanes[k]) * between(0.46, 0.54);
              const radius = between(1.7, 3.4);
              circle(x, y(x, lane), radius, 'currentColor', 'none');
              front = Math.max(front, x + radius);
              x += dotLed ? between(8, 11) : between(10, 15);
            }
          }

          // One or two longer strokes reach beyond the outward particles.
          // Shorter, staggered traces keep the spray from reading as a grid.
          const long = integer(first, first + pockets);
          const paired = shapeRng() < 0.45;
          for (const [k, lane] of lanes.entries()) {
            const start = between(-44, -32);
            const end = k === long || (paired && k === long + 1)
              ? front + between(5, 12)
              : dotLed ? between(-5, 10) : start + between(18, 49);
            const middle = (start + end) / 2;
            const controlY = y(start, lane) + slope(start, lane) * (middle - start);
            path(`M${fmt(start)} ${fmt(y(start, lane))}Q${fmt(middle)} ${fmt(controlY)} ${fmt(end)} ${fmt(y(end, lane))}`,
              'none', 'currentColor', between(1.5, 3));
          }
          break;
        }
        case 'wave': {
          const count=integer(2,5),gap=between(8,13), segments=integer(3,7);
          const length=between(54,88),step=length/segments, start=-length/2;
          const mode=integer(0,2), amplitude=between(7,19), slope=between(-.4,.4);
          const points=Array.from({length:segments+1},(_,j)=>{
            const t=j/segments;
            const x=mode===0?amplitude*Math.sin(t*between(2.2,3.4)):
              mode===1?amplitude*Math.sin(t*5.5+1)+between(-4,4):
              amplitude*(Math.floor(j/2)%2?1:-1)*between(.65,1);
            return [x+slope*(t-.5)*length,start+j*step];
          });
          const ease=mode===2?between(.12,.28):between(.30,.45);
          // Each knot and handle gets an ordered set of independently varied gaps.
          // Shared monotone y coordinates plus ordered x controls guarantee no crossings.
          const offsets=()=>{
            const a=[0];
            for(let k=1;k<count;k++)a.push(a[k-1]+gap*between(.72,1.38));
            const mid=(a[0]+a[count-1])/2;
            return a.map(x=>x-mid);
          };
          const knots=points.map(offsets), handles=Array.from({length:segments},()=>[offsets(),offsets()]);
          for(let k=0;k<count;k++){
            let first=integer(0,Math.min(2,segments-2)),last=integer(Math.max(first+1,segments-2),segments);
            if(k>1&&shapeRng()<.28){first=integer(0,segments-1);last=first+1;}
            let d=`M${points[first][0]+knots[first][k]} ${points[first][1]}`;
            for(let j=first+1;j<=last;j++){
              const [x0,y0]=points[j-1],[x1,y1]=points[j];
              const [h0,h1]=handles[j-1];
              d+=`C${x0+h0[k]} ${y0+step*ease} ${x1+h1[k]} ${y1-step*ease} ${x1+knots[j][k]} ${y1}`;
            }
            path(d,'none','currentColor',between(2.8,4.5));
          }
          break;
        }
        case 'giggle': {
          const faces=shapeRng()<.34?2:1;
          for(let k=0;k<faces;k++){
            const scale=faces===1?1:k===0?between(.68,.84):between(.36,.57), y=faces===1?0:k===0?-20:25;
            glyphBits.push(`<g transform="translate(${between(-4,4)} ${y}) rotate(${90+between(-16,16)}) scale(${scale})">`);
            const gap=between(6,12),w=between(12,22),depth=between(9,25),mouthY=between(3,10),mood=integer(0,3);
            const left=mouthY+between(-5,5),right=mouthY+between(-5,5),bend=between(-5,5);
            const brows=shapeRng()<.15, browSide=shapeRng()<.5?-1:1, bothBrows=shapeRng()<.3;
            for(const side of [-1,1]){
              const x=side*gap+between(-2,2),ey=-8+between(-3,3);
              circle(x,ey,between(1.8,3.5),'currentColor','none');
              if(brows&&(bothBrows||side===browSide)){
                const bw=between(3,7),by=ey-between(7,13);
                path(`M${x-bw} ${by+between(-3,3)}Q${x} ${by-between(2,6)} ${x+bw} ${by+between(-3,3)}`,'none','currentColor',between(1.05,1.55));
              }
            }
            const cx = bend, cy = mouthY + depth;
            const start = [-w, left], center = [cx, cy], end = [w, right];
            const leftControls = [[-w + between(-3, 4), cy - 2], [cx - w * .5, cy]];
            const rightControls = [[cx + w * .65, cy], [w + between(-2, 4), cy - 3]];
            const p = point => point.map(fmt).join(' ');
            path('M' + p(start) + 'C' + [...leftControls, center].map(p).join(' ')
              + 'C' + [...rightControls, end].map(p).join(' '), 'none', 'currentColor', between(3, 4.8));
            if (mood >= 2) {
              const mouthPoint = (a, [b, c], d, t) => {
                const u = 1 - t;
                return a.map((v, i) => u ** 3 * v + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t ** 3 * d[i]);
              };
              const a = mouthPoint(start, leftControls, center, between(.53, .74));
              const b = mouthPoint(center, rightControls, end, between(.20, .42));
              const depth = between(5, 9);
              const tipY = mood === 2 ? cy + depth : Math.min(a[1], b[1]) - depth;
              const mid = [(a[0] + b[0]) / 2, tipY];
              const handle = (b[0] - a[0]) * .18;
              // Both ends meet the actual mouth curve. Shared horizontal
              // tangents round the tongue tip in either direction.
              path('M' + p(a) + 'C' + p([a[0] + handle * .2, mid[1]]) + ' ' + p([mid[0] - handle, mid[1]])
                + ' ' + p(mid) + 'C' + p([mid[0] + handle, mid[1]]) + ' ' + p([b[0] - handle * .2, mid[1]])
                + ' ' + p(b), 'none', 'currentColor', 2.05);
            }
            glyphBits.push('</g>');
          }
          break;
        }
        case 'whisper': {
          const steps=integer(3,6),span=between(34,57),amp=between(4,12),drift=between(-.38,.38);
          const widths=Array.from({length:steps},()=>between(.45,1.6)),total=widths.reduce((a,b)=>a+b,0);
          let x=-span/2,y=between(-4,4),d=`M${x} ${y}`;
          const accentLimit = x + 28, baseEnvelope = [y];
          let tipDx, tipDy, riseX, riseY;
          for(let k=0;k<steps;k++){
            const dx=span*widths[k]/total,ny=drift*(x+dx)+between(-amp*.4,amp*.4),side=k%2?1:-1;
            const bend=side*amp*between(.45,1.4),corner=between(.12,.48);
            tipDx = dx * corner;
            tipDy = -bend;
            if(k===0){
              const length=Math.hypot(tipDx,bend);
              riseX=tipDx/length;riseY=bend/length;
            }
            if(x<=accentLimit)baseEnvelope.push(y+bend,ny+bend,ny);
            d+=`C${x+dx*corner} ${y+bend} ${x+dx*(1-corner)} ${ny+bend} ${x+dx} ${ny}`;
            x+=dx;y=ny;
          }
          path(d,'none','currentColor',between(2.5,4));
          const hookSide = shapeRng() < .5 ? -1 : 1;
          for (const side of [-1, 1]) {
            const edge = side < 0 ? Math.min(...baseEnvelope) : Math.max(...baseEnvelope);
            const hook = side === hookSide;
            const len = hook ? between(8, 13) : between(16, 22);
            const curl = side * (hook ? between(4, 7) : between(1, 3));
            // Both strokes start parallel to the main rise. Their different
            // lengths and turns keep the hook and sweep distinct.
            const offsets = [[0,0], [len*.32,0], [len*.72,0], [len,curl]]
              .map(([along,across]) => [along*riseX-across*riseY, along*riseY+across*riseX]);
            const limit = side < 0 ? Math.max : Math.min;
            const ay = edge + side*between(6,9) - limit(...offsets.map(([,y])=>y));
            const ax = -span/2 + between(-5,0);
            const points = offsets.map(([x,y]) => `${fmt(ax+x)} ${fmt(ay+y)}`);
            path('M'+points[0]+'C'+points.slice(1).join(' '),'none','currentColor',between(2.4,3.6));
          }
          // Follow the final cubic's exit tangent in the same frame as the contour.
          const tipLength = Math.hypot(tipDx, tipDy);
          const count = integer(1,3), dotGap = between(5,8), firstGap = between(5,8);
          for (let k = 0; k < count; k++) {
            const distance = firstGap + k * dotGap;
            circle(x + tipDx / tipLength * distance, y + tipDy / tipLength * distance,
              between(1.1,2.2),'currentColor','none');
          }
          break;
        }
        case 'bounce': {
          const stepped = shapeRng() < 0.24;
          const lobes = stepped ? integer(4, 6) : integer(2, 4);
          const length = between(66, 86);
          const depth = stepped ? between(7, 13) : between(15, 29);
          const surfaceBow = between(2, 9);
          const lean = between(-5, 5);
          const weights = Array.from({length: lobes}, () => between(0.55, 1.55));
          const total = weights.reduce((a, b) => a + b, 0);
          const surface = t => surfaceBow * (1 - 4 * (t - 0.5) ** 2) + lean * (t - 0.5);
          // Place the former length axis along the tangent. The outward coordinate
          // increases within each arc and comes back to the surface at its cusp.
          const point = (outward, along) => `${fmt(outward)} ${fmt(along - length / 2)}`;
          let along = 0, y = surface(0);
          let d = `M${point(y, along)}`;
          for (let k = 0; k < lobes; k++) {
            const width = length * weights[k] / total;
            const nextY = surface((along + width) / length) + between(-2.2, 2.2);
            const bulge = depth * between(0.63, 1.28);
            const entry = between(0.08, 0.22), exit = between(0.78, 0.94);
            d += `C${point(y + bulge, along + width * entry)} ${point(nextY + bulge * between(0.74, 1.17), along + width * exit)} ${point(nextY, along + width)}`;
            along += width;
            y = nextY;
          }
          path(d, 'none', 'currentColor', between(1.9, 2.9));
          break;
        }
        case 'fizzle': {
          const origin = between(-48, -26), sparkX = between(23, 39), sparkY = between(-15, 15);
          const base = between(-15, 15), side = shapeRng() < 0.5 ? -1 : 1;
          const tailGap = shapeRng() < 0.25 ? between(4, 9) : 0;
          const tip = sparkX - tailGap, tipY = sparkY + tailGap * 0.18;
          const looped = shapeRng() < 0.27, width = between(1.35, 1.85);
          const mid = origin + (tip - origin) * between(0.36, 0.62);
          const lift = between(3, 18);
          const sweptY = base + (tipY - base) * (mid - origin) / (tip - origin) + side * lift;
          const midY = looped ? tipY + side * Math.max(7, side * (sweptY - tipY)) : sweptY;
          const p = point => point.map(fmt).join(' ');
          const cubic = points => 'C' + points.slice(1).map(p).join(' ');
          const from = [origin, base], crossing = [mid, midY], to = [tip, tipY];
          const lead = [origin + (mid - origin) * between(.27,.49), base + between(-12,12)];
          const finish = [tip - (tip - mid) * between(.23,.43), tipY + between(-8,8)];
          let trail = 'M' + p(from);
          if (looped) {
            // A compact lobe with shared tangents through its crown, its
            // shoulders, and the crossing. Trim the real curves at the gap.
            const w = between(9,16), h = side * between(11,19);
            const local = (x,y) => [mid+x,midY+y];
            const [tx, ty] = polar(-side * between(58,82), 1);
            const approach = [crossing, local(-tx*w*.5,-ty*w*.5)];
            const departure = [crossing, local(tx*w*.65,ty*w*.65)];
            const shoulder = local(w,h*.53), top = local(w*.15,h);
            const returnCurve = [top,local(-w*.25,h),approach[1],crossing];
            const exitCurve = [...departure,[finish[0],midY - side * Math.max(6, side * (midY - finish[1]))],to];
            const mix = (a,b,t) => a.map((v,k)=>v+(b[k]-v)*t);
            const split = ([a,b,c,d],t) => {
              const ab=mix(a,b,t),bc=mix(b,c,t),cd=mix(c,d,t);
              const abc=mix(ab,bc,t),bcd=mix(bc,cd,t),at=mix(abc,bcd,t);
              return [[a,ab,abc,at],[at,bcd,cd,d]];
            };
            const atDistance = (curve, returning) => {
              const clearance = gap;
              let lo=0,hi=1;
              for(let k=0;k<12;k++){
                const t=(lo+hi)/2;
                const [,y]=split(curve,t)[0][3];
                if((Math.abs(y-midY)<clearance) === returning) hi=t;
                else lo=t;
              }
              return split(curve,(lo+hi)/2)[returning ? 0 : 1];
            };
            const gap = between(3.2,4.1);
            const before = atDistance(returnCurve,true), after = atDistance(exitCurve,false);
            trail += cubic([from,lead,local(-Math.min(8,(mid-origin)*.36),0),crossing])
              + cubic([crossing,local(w*.43,0),local(w,h*.20),shoulder])
              + cubic([shoulder,local(w,h*.86),local(w*.55,h),top])
              + cubic(before) + ' M' + p(after[0]) + cubic(after);
          } else {
            // Continuous parameters produce sweeps, S bends, and nearly
            // straight trails along the same smooth two-segment contour.
            const slope = between(-.62,.62);
            const left = (mid-origin)*between(.22,.37), right=(tip-mid)*between(.24,.38);
            trail += cubic([from,lead,[mid-left,midY-left*slope],crossing])
              + cubic([crossing,[mid+right,midY+right*slope],finish,to]);
          }
          path(trail, 'none', 'currentColor', width);
          const count = integer(4, 7), step = between(2.9, 3.6) / (count - 1), skew = between(-0.19, 0.19);
          for (let k = 0; k < count; k++) {
            // Leave the incoming side open so sparks stay detached from the trail.
            const angle = skew + step * (k - (count - 1) / 2 + between(-0.14, 0.14));
            const gap = between(7.5, 12), length = between(4, 10);
            const tipAngle = angle + step * between(-0.15, 0.15);
            line(sparkX + gap * Math.cos(angle), sparkY + gap * Math.sin(angle),
              sparkX + (gap + length) * Math.cos(tipAngle),
              sparkY + (gap + length) * Math.sin(tipAngle), width * between(0.64, 0.93));
          }
          break;
        }
        case 'bumble': {
          const length = between(56, 86), start = -length / 2, end = length / 2;
          const side = shapeRng() < 0.5 ? -1 : 1;
          const bend = side * between(13, 30), drift = between(-12, 12);
          const form = shapeRng();
          const startHook = shapeRng() < 0.25 ? side * between(9, 17) : 0;
          const tipLift = (shapeRng() < 0.5 ? side : -side) * between(8, 13);
          const curlStart = end - 8;
          let d = `M${fmt(start)} ${fmt(startHook)}`;
          if (form < 0.25) {
            d += `C${fmt(start + length * between(0.32, 0.62))} ${fmt(bend + drift)} ${fmt(curlStart - 8)} ${fmt(drift)} ${fmt(curlStart)} ${fmt(drift)}`;
          } else if (form < 0.56) {
            const near = start + between(8, 14);
            const inner = startHook + bend * between(0.46, 0.79);
            d += `Q${fmt(start + 1)} ${fmt(inner)} ${fmt(near)} ${fmt(inner)}`;
            d += `C${fmt(near + 12)} ${fmt(inner)} ${fmt(curlStart - 8)} ${fmt(drift)} ${fmt(curlStart)} ${fmt(drift)}`;
          } else {
            const mid = length * between(-0.15, 0.15), center = drift * 0.5;
            const handle = Math.min(between(8, 14), mid - start - 11, curlStart - mid - 8);
            const slope = bend * between(0.25, 0.62);
            d += `C${fmt(start + between(4, 10))} ${fmt(bend * 1.5)} ${fmt(mid - handle)} ${fmt(center + slope)} ${fmt(mid)} ${fmt(center)}`;
            d += `S${fmt(curlStart - 8)} ${fmt(drift)} ${fmt(curlStart)} ${fmt(drift)}`;
          }
          d += `C${fmt(end + 4)} ${fmt(drift)} ${fmt(end + 5)} ${fmt(drift + tipLift * 0.94)} ${fmt(end - 2)} ${fmt(drift + tipLift)}`;
          path(d, 'none', 'currentColor', between(5.6, 9.5));
          break;
        }
        case 'crack': {
          const start = between(-43, -35), end = between(37, 46);
          const count = crowded ? 2 : integer(2, 4);
          const first = between(-19, -10);
          const intervals = Array.from({length: count}, () => between(0.60, 1.55));
          const total = intervals.reduce((a, b) => a + b, 0);
          const lean = between(-19, 19);
          const points = [[first, between(-12, 12) - lean / 2]];
          let progress = 0;
          for (const interval of intervals) {
            progress += interval / total;
            points.push([first + (end - first) * progress, between(-11, 11) + lean * (progress - 0.5)]);
          }
          const [firstX, firstY] = points[0];
          const width = between(1.7, 2.55);
          const trunk = `M${fmt(start)} ${fmt(between(-10, 10))}`
            + `Q${fmt(start + 11)} ${fmt(firstY + between(-12, 12))} ${fmt(firstX)} ${fmt(firstY)}`
            + points.slice(1).map(([x, y]) => `L${fmt(x)} ${fmt(y)}`).join('');
          path(trunk, 'none', 'currentColor', width);
          const dominantSide = shapeRng() < 0.5 ? -1 : 1;
          const shortBranch = shapeRng() < 0.83 ? integer(0, count - 1) : -1;
          const longBranch = (shortBranch + integer(1, count - 1) + count) % count;
          for (let k = 0; k < count; k++) {
            const [x, y] = points[k], [nextX, nextY] = points[k + 1];
            const side = k === shortBranch ? -dominantSide : dominantSide;
            // Each branch lives on one side of its own trunk segment.
            const along = (t, offset) => `${fmt(x + (nextX - x) * t)} ${fmt(y + (nextY - y) * t + side * offset)}`;
            const elbow = between(0.22, 0.52), tip = between(0.68, 0.98);
            const reach = k === longBranch ? between(31, 44)
              : k === shortBranch ? between(9, 17) : between(16, 30);
            const elbowReach = reach * between(0.40, 0.72);
            const branch = `M${along(0, 0)} Q${along(elbow * 0.42, elbowReach * between(0.44, 0.78))} ${along(elbow, elbowReach)}`
              + `L${along((elbow + tip) * 0.5, (elbowReach + reach) * 0.5 + between(-2, 2))} ${along(tip, reach)}`;
            path(branch, 'none', 'currentColor', width * between(0.68, 0.91));
            if (shapeRng() < (k === longBranch ? 0.50 : 0.18)) {
              const forkReach = reach + between(7, 14);
              const forkEnd = tip - 0.09;
              path(`M${along(elbow, elbowReach)} Q${along(elbow + (forkEnd - elbow) * 0.4, forkReach - 4)} ${along(forkEnd, forkReach)}`,
                'none', 'currentColor', width * 0.63);
            }
          }
          break;
        }
        case 'doodle': {
          const form = shapeRng(), width = between(6.7, 9.8);
          const point = (x, y) => fmt(x) + ' ' + fmt(y);
          const side = shapeRng() < 0.5 ? -1 : 1;
          let d;
          if (form < 0.42) {
            // The sketches include an uneven pair, a broad cupped pair, and a
            // single loop with a long return. Keep the crossings open in each.
            const layout = integer(0, 2);
            const reaches = [
              [between(22, 27), between(36, 42)],
              [between(30, 38), between(26, 32)],
              [between(37, 46)],
            ][layout];
            let anchorX = reaches.length === 2 ? -39 : -19;
            let anchorY = side * between(-18, 3);
            const leadDepth = layout === 1 ? between(39, 55) : between(19, 34);
            let cursorX = anchorX - between(23, 35), cursorY = anchorY + side * leadDepth;
            let slope = -side * between(0.12, 0.48);
            d = 'M' + point(cursorX, cursorY);
            for (const [k, reach] of reaches.entries()) {
              const loopSide = k === 1 && layout === 0 ? -side : side;
              const crossing = between(47, 82);
              const approachAngle = (k === 0 ? -side : side) * between(18, 38);
              // Keep both passes moving along the meander even at steep crossings.
              const heading = loopSide * Math.max(loopSide * approachAngle, crossing - 72);
              const pitch = Math.tan(heading * Math.PI / 180);
              const loft = loopSide * reach * between(0.36, 0.42) * (1 + pitch * pitch);
              const [returnDx, returnDy] = polar(heading - loopSide * crossing, 1);
              const normal = pitch * returnDx - returnDy;
              const returnLength = Math.min(between(5.5, 8.5), Math.abs(loft * 0.62 / normal));
              const returnX = returnLength * returnDx, returnY = returnLength * normal;
              const landing = between(0.36, 0.47);
              const cuspX = reach * between(0.53, 0.72);
              const cuspY = -loft * between(0.85, 1.08);
              const localY = (x, y) => anchorY + pitch * x + y;
              const local = (x, y) => point(anchorX + x, localY(x, y));
              const approach = (anchorX - cursorX) / 3;
              // One long curve to the loop avoids a short bend at the lead-in.
              d += 'C' + point(cursorX + approach, cursorY + slope * approach)
                + ' ' + local(-approach * 3 * landing, 0) + ' ' + local(0, 0);
              // Keep the loop in one half-plane and route the continuing stroke
              // through the other one until it has passed the rounded far end.
              d += 'C' + local(reach * 0.40, 0) + ' ' + local(reach * 0.95, loft * 0.04)
                + ' ' + local(reach, loft * 0.44)
                + 'C' + local(reach * 1.03, loft * 0.68) + ' ' + local(reach * 0.80, loft * 0.98)
                + ' ' + local(reach * 0.48, loft * 0.98)
                + 'C' + local(reach * 0.16, loft * 0.98) + ' ' + local(-returnX, returnY)
                + ' ' + local(0, 0);
              const exitX = reach + between(5, 10);
              const exitY = -loft * between(0.30, 0.55);
              const exitHandle = exitX * between(0.12, 0.18);
              const exitControlY = exitY - loft * between(0.09, 0.33);
              // Round the opposite turn without moving the loop or its crossing.
              const rounding = Math.min(reach * 0.22, (cuspX - returnX) * 0.48,
                (exitX - exitHandle - cuspX) * 0.55);
              const shoulder = loft * 0.38;
              d += 'C' + local(returnX * 1.15, -returnY * 1.15)
                + ' ' + local(cuspX - rounding * 1.55, cuspY + shoulder * 1.55)
                + ' ' + local(cuspX - rounding, cuspY + shoulder)
                + 'Q' + local(cuspX, cuspY) + ' ' + local(cuspX + rounding, cuspY + shoulder)
                + 'C' + local(cuspX + rounding * 1.55, cuspY + shoulder * 1.55)
                + ' ' + local(exitX - exitHandle, exitControlY) + ' ' + local(exitX, exitY);
              cursorX = anchorX + exitX;
              cursorY = localY(exitX, exitY);
              slope = pitch + (exitY - exitControlY) / exitHandle;
              anchorX = cursorX + between(16, 26);
              anchorY = cursorY + side * (layout === 1 ? between(19, 36) : between(-7, 10));
            }
            const tail = layout === 2 ? between(33, 47) : between(22, 33);
            const tailHandle = between(0.62, 0.78);
            const tailBend = side * between(18, 32);
            const tailEnd = cursorX + tail * between(0.90, 1.08);
            const tailRise = side * (layout === 0 ? between(-17, -9) : between(22, 38))
              + slope * tail * 0.28;
            d += 'C' + point(cursorX + tail / 3, cursorY + slope * tail / 3)
              + ' ' + point(cursorX + tail * tailHandle, cursorY + tailRise + (tailBend - tailRise) * 0.35)
              + ' ' + point(tailEnd, cursorY + tailRise);
          } else if (form < 0.72) {
            // Unequal outer lobes with deep, narrow folds in part of the rim.
            const count = integer(6, 9), step = between(255, 306) / count;
            const angle = between(-155, 0), stretch = between(0.74, 1.24);
            const firstFold = integer(2, count - 3), secondFold = integer(count - 2, count - 1);
            const rim = (turn, radius) => {
              const [x, y] = polar(angle + turn, radius);
              return point(x * stretch, side * y);
            };
            const startRadius = between(24, 38);
            d = 'M' + rim(0, startRadius);
            for (let k = 0; k < count; k++) {
              const turn = k * step;
              const outer = between(35, 49);
              const notch = k === firstFold || k === secondFold ? between(9, 18) : between(27, 39);
              d += 'C' + rim(turn + step * between(0.14, 0.40), outer)
                + ' ' + rim(turn + step * between(0.48, 0.73), outer + between(2, 11))
                + ' ' + rim(turn + step, notch);
            }
            d += 'Q' + rim(step * count + between(9, 20), between(22, 34))
              + ' ' + rim(step * count + between(21, 36), between(14, 29));
          } else {
            // Traverse an open perimeter with successive tight switchbacks.
            const length = between(67, 83), offset = -length / 2;
            const count = integer(3, 4), stretch = between(0.90, 1.25);
            const turn = between(-40, 40);
            const along = (x, y) => point(...rotatePoint(turn, x + offset, y * side * stretch));
            const widths = Array.from({length: count}, () => between(0.63, 1.41));
            const total = widths.reduce((sum, value) => sum + value, 0);
            const entry = between(10, 24);
            let x = 0, y = entry;
            d = 'M' + along(x, y);
            for (const weight of widths) {
              const step = length * weight / total;
              const outer = between(18, 32), inner = between(-2, 12), nextY = between(9, 23);
              d += 'C' + along(x + step * 0.12, y + between(5, 12))
                + ' ' + along(x + step * 0.80, outer + between(4, 10))
                + ' ' + along(x + step * between(0.81, 0.94), outer);
              d += (shapeRng() < 0.31 ? 'L' : 'Q' + along(x + step * 0.75, inner - 4) + ' ')
                + along(x + step * between(0.27, 0.47), inner);
              d += 'Q' + along(x + step * 0.21, inner - between(7, 15)) + ' ' + along(x + step, nextY);
              x += step;
              y = nextY;
            }
            const wrap = between(9, 17);
            d += 'C' + along(length + wrap, y - 4) + ' ' + along(length + wrap * 0.8, -20)
              + ' ' + along(length * 0.76, -between(18, 29));
            const fold = length * between(0.41, 0.57);
            d += 'Q' + along(length * 0.60, -between(21, 33)) + ' ' + along(fold, -between(6, 17));
            d += 'Q' + along(fold - 7, -between(5, 13)) + ' ' + along(length * between(0.24, 0.41), -between(19, 32));
          }
          path(d, 'none', 'currentColor', width);
          break;
        }
        case 'flutter': {
          // The four rotated sketch crops are composition anchors, not finished
          // SVGs. Each list is a stroke's editable centerline knots, in the
          // reference frame (screen up is outward). Preserve the relative
          // placement and character of marks before introducing variation.
          const layouts = [
            [
              [[70,167],[51,143],[32,130],[19,125],[15,130],[20,138]],
              [[98,151],[99,119],[104,93],[109,68],[101,55],[96,53],[89,59]],
              [[99,191],[108,177],[115,148],[125,120],[138,104],[145,102],[152,109],[151,117]],
              [[137,63],[149,39],[159,24],[183,16],[198,20],[198,25],[187,36]],
              [[128,198],[146,180],[160,175],[180,178],[187,182],[178,190]],
            ],
            [
              [[117,51],[101,32],[88,19],[81,16],[78,20]],
              [[130,81],[130,61],[138,35],[151,19],[163,24]],
              [[120,140],[113,119],[108,94],[99,79],[91,72],[84,78]],
              [[131,194],[129,169],[138,134],[145,115],[158,105],[166,109]],
              [[103,168],[103,150],[95,138],[85,131],[82,134],[85,146]],
              [[76,184],[61,172],[41,163],[16,161]],
              [[155,201],[166,183],[185,165],[197,161],[209,169],[210,178]],
            ],
            [
              [[69,66],[71,49],[74,32],[69,18],[60,16],[50,23],[49,29],[53,35]],
              [[86,104],[89,85],[98,65],[111,51],[122,48],[128,54],[126,62]],
              [[67,140],[64,119],[56,100],[50,97],[40,103],[40,108],[46,115]],
              [[78,161],[84,142],[96,124],[111,116],[119,118],[124,126],[118,137]],
              [[53,166],[48,156],[39,147],[31,146],[16,153]],
              [[108,172],[122,158],[138,149],[146,150],[154,161],[156,166],[152,170]],
            ],
            [
              [[110,62],[106,39],[95,21],[86,16],[79,22],[81,26]],
              [[113,103],[122,84],[137,67],[148,66],[158,71],[157,76],[151,83]],
              [[101,177],[95,153],[92,128],[83,106],[76,98],[69,104],[66,112]],
              [[73,167],[60,147],[40,131],[31,128],[16,135],[18,141],[31,146]],
              [[125,175],[136,151],[146,139],[157,138],[178,147],[185,154],[181,159],[175,162]],
            ],
          ];
          const layout = layouts[integer(0, layouts.length - 1)];
          const scale = 0.56, stroke = between(2.6, 3.25);
          const all = layout.flat();
          const mx = (Math.min(...all.map(p=>p[0])) + Math.max(...all.map(p=>p[0]))) / 2;
          const my = (Math.min(...all.map(p=>p[1])) + Math.max(...all.map(p=>p[1]))) / 2;
          const aspect = between(0.90, 1.10);
          const base = layout.map(mark => mark.map(([x,y]) => [(my-y)*scale, (x-mx)*scale*aspect]));
          // The outermost hook sets the silhouette. Keep its pose closer to
          // the traced reference while the inner strokes vary more freely.
          const reach = mark => Math.max(...mark.map(([x]) => x));
          const outermost = base.reduce((outer, mark) => reach(mark) > reach(outer) ? mark : outer);
          const placed = [];
          // Interpolate the irregular centerline with shared tangent vectors.
          // A shorter handle at tightly spaced knots retains the small curl.
          const geometry = knots => {
            const tangent = knots.map((p,i) => {
              const a = knots[Math.max(0,i-1)], b = knots[Math.min(knots.length-1,i+1)];
              const dx = b[0]-a[0], dy = b[1]-a[1], n = Math.hypot(dx,dy);
              return [dx/n,dy/n];
            });
            const curves = [], samples = [knots[0]];
            for (let i=0;i<knots.length-1;i++) {
              const a=knots[i], b=knots[i+1], d=Math.hypot(b[0]-a[0],b[1]-a[1]);
              const h=d*0.30;
              const c=a.map((v,j)=>v+tangent[i][j]*h);
              const e=b.map((v,j)=>v-tangent[i+1][j]*h);
              curves.push([c,e,b]);
              const n=Math.max(4,Math.ceil(d*2));
              for(let j=1;j<=n;j++){
                const t=j/n,u=1-t;
                samples.push(a.map((v,k)=>u*u*u*v+3*u*u*t*c[k]+3*u*t*t*e[k]+t*t*t*b[k]));
              }
            }
            return {knots,curves,samples};
          };
          const separated = (g, w) => placed.every(other => {
            const gap=(w+other.width)/2+0.85;
            return g.samples.every(p=>other.samples.every(q=>
              (p[0]-q[0])**2+(p[1]-q[1])**2>gap*gap));
          });
          // Retry the whole composition, rather than pushing individual marks
          // into a ladder when their variations collide.
          for (let attempt=0;attempt<25;attempt++) {
            placed.length=0;
            const strength=attempt<16?1:attempt<24?0.40:0;
            for(const mark of base){
              const center=mark.reduce((a,p)=>[a[0]+p[0]/mark.length,a[1]+p[1]/mark.length],[0,0]);
              const variation = mark === outermost ? strength * 0.4 : strength;
              const angle=between(-12,12)*variation*Math.PI/180;
              const co=Math.cos(angle),si=Math.sin(angle);
              const sx=1+between(-0.16,0.16)*variation,sy=1+between(-0.16,0.16)*variation;
              const dx=between(-4,4)*variation,dy=between(-4,4)*variation;
              const knots=mark.map((p,i)=>{
                const x=(p[0]-center[0])*sx, y=(p[1]-center[1])*sy;
                const jitter=i===0||i===mark.length-1?0.9:0.6;
                return [center[0]+x*co-y*si+dx+between(-jitter,jitter)*variation,
                  center[1]+x*si+y*co+dy+between(-jitter,jitter)*variation];
              });
              const g=geometry(knots), w=stroke*between(0.92,1.08);
              if(!separated(g,w))break;
              placed.push({...g,width:w});
            }
            if(placed.length===base.length)break;
          }
          // The traced references are known to be detached. Keep every mark
          // even if a densely sampled jitter attempt fails to fit.
          if(placed.length!==base.length){
            placed.length=0;
            for(const mark of base)placed.push({...geometry(mark),width:stroke});
          }
          for(const g of placed){
            const p=point=>point.map(fmt).join(' ');
            path('M'+p(g.knots[0])+g.curves.map(c=>'C'+c.map(p).join(' ')).join(''),
              'none','currentColor',g.width);
          }
          break;
        }
        case 'glimpse': {
          const lineStart = between(3, 10), lineEnd = between(30, 43), level = between(-12, -5);
          const tilt = between(-4, 4), gap = between(7, 11), width = between(3.2, 4.3);
          const point = (along, outward) => fmt(outward) + ' ' + fmt(along);
          const lineLength = lineEnd - lineStart;
          // A single cubic keeps the slight wobble without angular joins.
          path('M' + point(lineStart, level) + 'C' + point(lineStart + lineLength * between(0.20, 0.39), level + between(-2, 2))
            + ' ' + point(lineStart + lineLength * between(0.57, 0.81), level + tilt * 0.67 + between(-2, 1.8))
            + ' ' + point(lineEnd, level + tilt), 'none', 'currentColor', width);
          const upper = level + gap + Math.max(0, tilt);
          const upperStart = lineStart + between(-2, 5), upperEnd = lineEnd + between(-6, 4);
          const eyebrow = (start, end, begin, finish, height, peak) => {
            const length = end - start;
            const crest = start + length * peak;
            const left = crest - start, right = end - crest;
            // Keep a single outward crest even when endpoint heights differ.
            const top = Math.max(begin + height, finish + height * 0.35);
            // Equal tangent handles at the shared crest give C1 continuity.
            const handle = Math.min(left, right) * between(0.22, 0.48);
            const riseAlong = start + (left - handle) * between(0.22, 0.75);
            const riseOut = begin + (top - begin) * between(0.28, 0.77);
            const fallAlong = end - (right - handle) * between(0.22, 0.75);
            const fallOut = finish + (top - finish) * between(0.28, 0.77);
            return 'M' + point(start, begin)
              + 'C' + point(riseAlong, riseOut) + ' ' + point(crest - handle, top)
              + ' ' + point(crest, top)
              + 'C' + point(crest + handle, top) + ' ' + point(fallAlong, fallOut)
              + ' ' + point(end, finish);
          };
          path(eyebrow(upperStart, upperEnd, upper, upper + between(-2, 4), between(10, 23), between(0.39, 0.64)),
            'none', 'currentColor', width * between(0.87, 1.07));
          const sideEnd = Math.min(lineStart, upperStart) - gap;
          const sideStart = sideEnd - between(29, 47);
          const low = level + between(-9, 7);
          path(eyebrow(sideStart, sideEnd, low + between(-5, 3), low + between(-8, 5), between(9, 23), between(0.41, 0.72)),
            'none', 'currentColor', width * between(0.88, 1.10));
          break;
        }
        case 'hiccup': {
          const paired = shapeRng() < 0.29, spread = between(20, 22);
          const count = paired ? 2 : 1;
          const width = between(1.55, 2.45);
          const extraDots = shapeRng() < 0.58 ? 0 : paired ? 1 : integer(1, 2);
          const extraCluster = paired ? integer(0, 1) : 0;
          for (let cluster = 0; cluster < count; cluster++) {
            const centerX = paired ? (cluster ? 1 : -1) * between(4, 7) : 0;
            const centerY = paired ? (cluster ? 1 : -1) * spread : 0;
            const arms = shapeRng() < 0.37 ? 4 : 3;
            const weights = Array.from({length: arms}, () => between(0.67, 1.38));
            const total = weights.reduce((a, b) => a + b, 0);
            let start = between(-22, 46);
            const scale = paired ? between(0.60, 0.65) : between(0.87, 1.15);
            const dotAngles = [];
            for (const weight of weights) {
              const sector = 360 * weight / total;
              const angle = start + sector * between(0.42, 0.58);
              const gap = between(3.8, 6.5);
              const spread = Math.tan(Math.min(31, sector * 0.29) * Math.PI / 180);
              start += sector;
              dotAngles.push(start);
              const point = (radius, sideways) => {
                const [x, y] = rotatePoint(angle, radius, sideways);
                return fmt(centerX + x * scale) + ' ' + fmt(centerY + y * scale);
              };
              const arm = side => {
                const radius = gap + between(8, 16);
                return point(radius, side * radius * spread * between(0.53, 0.98));
              };
              const elbow = Math.min(between(0.9, 3.7), gap * spread * 0.8);
              const d = 'M' + arm(-1) + 'Q' + point(gap + between(3, 9), -elbow * 1.9) + ' '
                + point(gap + elbow, -elbow) + 'Q' + point(gap - elbow, 0) + ' ' + point(gap + elbow, elbow)
                + 'Q' + point(gap + between(4, 10), elbow * 1.8) + ' ' + arm(1);
              path(d, 'none', 'currentColor', width * between(0.78, 1.12));
            }
            const dots = 1 + (cluster === extraCluster ? extraDots : 0);
            for (let k = 0; k < dots; k++) {
              const angle = dotAngles.splice(integer(0, dotAngles.length - 1), 1)[0];
              const [x, y] = polar(angle, between(24, 29) * scale);
              circle(centerX + x, centerY + y, between(1.45, 2.15), 'currentColor', 'none');
            }
          }
          break;
        }
        case 'bell': {
          // Choose a distinct palette color with the largest RGB separation
          // from the ribbon, whose color is inherited from its attachment.
          const rgb=c=>c.slice(1).match(/../g).map(v=>parseInt(v,16));
          const base=rgb(attachment.color);
          const distance=c=>rgb(c).reduce((sum,v,k)=>sum+(v-base[k])**2,0);
          const bellColor=palette.filter(c=>c!==attachment.color)
            .sort((a,b)=>distance(b)-distance(a))[0]
            || (distance('#000000')>distance('#ffffff')?'#000000':'#ffffff');
          // Mostly straight ribbon runs joined by short circular fillets.
          // No broad one-piece C-shaped sweep or continuously curved S.
          const sign=shapeRng()<0.5?-1:1, stepped=shapeRng()<0.65;
          const p=q=>q.map(fmt).join(' '),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
          const angles=stepped
            ? (shapeRng()<0.5?[between(1,12),between(76,89),between(2,17)]
              :[between(77,89),between(1,14),between(72,89)])
            :[between(77,89),between(1,13)];
          const lengths=stepped?[between(32,45),between(40,52),between(34,48)]
            :[between(48,65),between(40,61)];
          const unit=a=>[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)];
          const dirs=angles.map(unit),knots=[[0,0]];
          for(let i=0;i<dirs.length;i++)knots.push(knots.at(-1).map((v,k)=>v+dirs[i][k]*lengths[i]));
          const minX=0,minY=0,maxX=knots.at(-1)[0],maxY=knots.at(-1)[1];
          const shift=q=>[sign*(q[0]-(minX+maxX)/2),q[1]-(minY+maxY)/2];
          const pieces=[];
          const line=(a,b,d)=>pieces.push({length:Math.hypot(b[0]-a[0],b[1]-a[1]),at:t=>({q:mix(a,b,t),u:d,r:Infinity})});
          let cursor=knots[0];
          for(let i=1;i<knots.length-1;i++){
            const q=knots[i],u=dirs[i-1],v=dirs[i],turn=(angles[i]-angles[i-1])*Math.PI/180,side=Math.sign(turn);
            const radius=between(10,15),trim=radius*Math.tan(Math.abs(turn)/2);
            const pre=q.map((x,k)=>x-u[k]*trim),post=q.map((x,k)=>x+v[k]*trim);
            line(cursor,pre,u);
            const origin=[pre[0]-side*u[1]*radius,pre[1]+side*u[0]*radius];
            const startAngle=Math.atan2(pre[1]-origin[1],pre[0]-origin[0]);
            pieces.push({length:radius*Math.abs(turn),at:t=>{
              const a=startAngle+t*turn,c=Math.cos(a),s=Math.sin(a);
              return {q:[origin[0]+radius*c,origin[1]+radius*s],u:[-side*s,side*c],r:radius};
            }});
            cursor=post;
          }
          line(cursor,knots.at(-1),dirs.at(-1));
          const total=pieces.reduce((sum,p)=>sum+p.length,0);
          const widths=[between(4.0,6.1),between(5.8,8.0),between(4.1,6.5)];
          const center=[],directions=[],normals=[],halfWidths=[];
          for(let j=0;j<=32;j++){
            const t=j/32;let dist=t*total,index=0;
            while(index<pieces.length-1&&dist>pieces[index].length){dist-=pieces[index].length;index++;}
            const seg=pieces[index],sample=seg.at(Math.max(0,Math.min(1,dist/seg.length)));
            const u=[sign*sample.u[0],sample.u[1]],n=[-u[1],u[0]];
            const width=t<0.5?widths[0]+(widths[1]-widths[0])*Math.sin(t*Math.PI):widths[2]+(widths[1]-widths[2])*Math.sin(t*Math.PI);
            center.push(shift(sample.q));directions.push(u);normals.push(n);
            halfWidths.push(Math.min(width,sample.r*0.72));
          }
          // Smooth sudden changes in the curvature cap without increasing it.
          for(let j=1;j<halfWidths.length;j++)halfWidths[j]=Math.min(halfWidths[j],halfWidths[j-1]+0.7);
          for(let j=halfWidths.length-2;j>=0;j--)halfWidths[j]=Math.min(halfWidths[j],halfWidths[j+1]+0.7);
          const last=center.length-1;
          const caps=[{depth:between(0.85,1.25),asym:between(0.28,0.73),tip:between(1,3)},
            {depth:between(0.85,1.25),asym:between(0.28,0.73),tip:between(1,3)}];
          const geometry=scale=>{
            const left=center.map((q,i)=>q.map((v,k)=>v+normals[i][k]*halfWidths[i]*scale));
            const right=center.map((q,i)=>q.map((v,k)=>v-normals[i][k]*halfWidths[i]*scale));
            const cap=(i,a,b,dir,s)=>{
              const u=directions[i],depth=halfWidths[i]*scale*s.depth;
              return [mix(a,b,s.asym).map((v,k)=>v-dir*u[k]*depth),b.map((v,k)=>v+dir*u[k]*s.tip),b];
            };
            const capEnd=cap(last,left[last],right[last],1,caps[0]),capStart=cap(0,right[0],left[0],-1,caps[1]);
            return {left,right,capEnd,capStart,rim:[...left,...capEnd,...right.slice(0,-1).reverse(),...capStart.slice(0,-1)]};
          };
          const intersects=poly=>{
            const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
            for(let i=0;i<poly.length;i++)for(let j=i+2;j<poly.length;j++){
              if(i===0&&j===poly.length-1)continue;
              const a=poly[i],b=poly[(i+1)%poly.length],c=poly[j],d=poly[(j+1)%poly.length];
              if(cross(a,b,c)*cross(a,b,d)<-1e-8&&cross(c,d,a)*cross(c,d,b)<-1e-8)return true;
            }return false;
          };
          let g=geometry(1);
          for(let scale=0.85;intersects(g.rim)&&scale>=0.35;scale-=0.1)g=geometry(scale);
          const {left,right,capEnd,capStart,rim}=g;
          const sidePath=a=>a.slice(1,-1).map((q,i)=>'Q'+p(q)+' '+p(mix(q,a[i+2],0.5))).join('')+'L'+p(a.at(-1));
          path('M'+p(left[0])+sidePath(left)+capEnd.map(q=>'L'+p(q)).join('')
            +sidePath([...right].reverse())+capStart.map(q=>'L'+p(q)).join('')+'Z','none','currentColor',between(2.6,3.5));
          const segmentDistance=(q,a,b)=>{
            const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
            return Math.hypot(q[0]-a[0]-t*dx,q[1]-a[1]-t*dy);
          };
          const clearance=q=>{
            let inside=false,min=Infinity;
            for(let i=0,j=rim.length-1;i<rim.length;j=i++){
              const a=rim[j],b=rim[i];
              if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;
              min=Math.min(min,segmentDistance(q,a,b));
            }
            return inside?-min:min;
          };
          const placed=[],count=shapeRng()<0.33?3:2;
          for(let k=0;k<count;k++){
            const rx=between(7,11),ry=between(8,13),tilt=between(-42,42),phase=between(0,360);
            const notch=integer(0,7),deep=shapeRng()<0.65;
            const face=Array.from({length:8},(_,j)=>{
              const a=phase+j*45+between(-8,8),r=j===notch?between(deep?0.38:0.66,deep?0.65:0.91):between(0.88,1.13);
              const [x,y]=polar(a,r);return [x*rx,y*ry];
            });
            const radius=Math.max(...face.map(q=>Math.hypot(...q)))+1.5;
            // Search actual curve clearance on both sides; prefer the inside
            // of bends and compact, staggered placements rather than a distant ring.
            let best=null;
            for(let i=3;i<last-2;i+=2){
              const q=center[i],u=directions[i],n=[-u[1],u[0]];
              const turn=directions[i+1][0]*directions[i-1][1]-directions[i+1][1]*directions[i-1][0];
              for(const side of [-1,1]){
                for(let d=radius+4;d<=radius+37;d+=1.8){
                  const c=q.map((x,j)=>x+side*n[j]*d),clear=clearance(c);
                  if(clear<radius+1.8||placed.some(v=>Math.hypot(v.x-c[0],v.y-c[1])<radius+v.r+3))continue;
                  const target=(k+0.75)/(count+0.5),score=(clear-radius)*1.5+Math.abs(i/last-target)*12
                    +Math.hypot(...c)*0.08+side*turn*22+between(0,2);
                  if(!best||score<best.score)best={c,score};break;
                }
              }
            }
            if(!best){
              const far=Math.max(...rim.map(q=>Math.hypot(...q)))+radius+5;
              for(let j=0;j<24;j++){
                const c=polar(j*15+phase,far);
                if(placed.every(v=>Math.hypot(v.x-c[0],v.y-c[1])>radius+v.r+3)){best={c};break;}
              }
            }
            const [x,y]=best.c;placed.push({x,y,r:radius});
            glyphBits.push('<g data-jingle-bell="true" transform="translate('+p([x,y])+') rotate('+fmt(tilt)+')">');
            let d='M'+p(mix(face.at(-1),face[0],0.5)),interior=Infinity;
            for(let j=0;j<face.length;j++){
              const vertex=face[j],before=mix(face[(j+face.length-1)%face.length],vertex,0.5);
              const after=mix(vertex,face[(j+1)%face.length],0.5);
              d+='Q'+p(vertex)+' '+p(after);
              // The entire quadratic lies within its control hull. Project
              // that hull onto the radial axis to bound a safe interior disk.
              const length=Math.hypot(...vertex);
              const projection=q=>(q[0]*vertex[0]+q[1]*vertex[1])/length;
              interior=Math.min(interior,projection(before),projection(vertex),projection(after));
            }
            path(d+'Z','none',bellColor,between(2.0,3.0));
            const offset=Math.min(2.4,interior*0.42),dotRadius=Math.min(1.4,interior*0.27);
            for(const side of [-1,1])circle(side*offset,0,dotRadius,bellColor,'none');
            glyphBits.push('</g>');
          }
          break;
        }
        case 'explosion': {
          const baseRadius=between(33,43),topRadius=baseRadius*between(0.57,0.88);
          const [dx,dy]=polar(between(0,360),between(5,15));
          const colors=palette.filter(c=>c!==attachment.color);
          const rgb=c=>c.slice(1).match(/../g).map(v=>parseInt(v,16)),base=rgb(attachment.color);
          const contrast=c=>rgb(c).reduce((s,v,k)=>s+(v-base[k])**2,0);
          colors.sort((a,b)=>contrast(b)-contrast(a));
          const back=colors[0]||palette[0],front='currentColor',outlines=[];
          const burst=(cx,cy,r,count,style,phase,color)=>{
            const weights=Array.from({length:count},()=>between(0.48,1.65)),total=weights.reduce((a,b)=>a+b,0);
            const valleys=weights.map(()=>r*between(style==='blob'?0.36:0.15,style==='blob'?0.66:0.37));
            const p=q=>q.map(fmt).join(' '),pt=(a,r)=>{const [x,y]=polar(a,r);return [cx+x,cy+y];};
            let a=phase,first=pt(a,valleys[0]),cur=first,d='M'+p(first),outline=[first];
            const cubic=(b,c,e)=>{
              d+='C'+p(b)+' '+p(c)+' '+p(e);
              for(let j=1;j<=12;j++){const t=j/12,u=1-t;outline.push(cur.map((v,k)=>u*u*u*v+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*e[k]));}
              cur=e;
            };
            for(let k=0;k<count;k++){
              const step=360*weights[k]/total,peak=a+step*between(0.34,0.66);
              const reach=r*between(0.55,1.23)*(k===0?between(1.14,1.40):1);
              const next=valleys[(k+1)%count],tip=style==='sharp'||(style==='mixed'&&shapeRng()<0.46);
              const half=step*between(style==='blob'?0.19:0.065,style==='blob'?0.38:0.17);
              const edge=tip?peak:peak-half,far=tip?peak:peak+half;
              const tipR=tip?reach:reach*0.92;
              cubic(pt(a+step*0.10,r*between(0.20,0.47)),pt(edge-step*0.035,reach*0.70),pt(edge,tipR));
              if(!tip)cubic(pt(edge,reach*1.07),pt(far,reach*1.07),pt(far,tipR));
              cubic(pt(far+step*0.04,reach*0.71),pt(a+step*0.90,r*between(0.22,0.49)),pt(a+step,next));
              a+=step;
            }
            path(d+'Z',color,'none');outlines.push(outline);
          };
          const styles=['sharp','finger','blob','mixed'],style=styles[integer(0,3)];
          const others=styles.filter(s=>s!==style),topStyle=others[integer(0,others.length-1)];
          burst(-dx*0.45,-dy*0.45,baseRadius,integer(4,7),style,between(0,360),back);
          // Exactly two burst silhouettes; detached marks are debris only.
          burst(dx*0.55,dy*0.55,topRadius,integer(4,7),topStyle,between(0,360),front);
          const clear=(x,y,r)=>outlines.every(o=>{
            let inside=false;
            for(let i=0,j=o.length-1;i<o.length;j=i++){
              const a=o[j],b=o[i],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));
              if(Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)<r+2)return false;
              if((a[1]>y)!==(b[1]>y)&&x<dx*(y-a[1])/dy+a[0])inside=!inside;
            }return !inside;
          });
          const dots=[],count=integer(3,7);
          for(let attempt=0;attempt<100&&dots.length<count;attempt++){
            const [x,y]=polar(between(0,360),baseRadius*between(0.70,1.62)),r=between(2.1,4.3);
            if(!clear(x,y,r)||dots.some(q=>Math.hypot(x-q.x,y-q.y)<r+q.r+2))continue;
            circle(x,y,r,shapeRng()<0.78?front:back,'none');dots.push({x,y,r});
          }
          break;
        }
        case 'lob': {
          // A transparent hole is formed by an oppositely wound inner contour.
          const cx=between(23,34),cy=between(-17,-3),rx=between(15,22),ry=rx*between(0.76,1.24);
          const p=q=>q.map(fmt).join(' '),mid=(a,b)=>a.map((v,k)=>(v+b[k])/2);
          const outer=[],inner=[],phase=between(0,45),bias=between(0,360);
          for(let k=0;k<9;k++){
            const a=phase+k*40+between(-5,5),r=between(0.86,1.16),[x,y]=polar(a,r);
            outer.push([cx+x*rx,cy+y*ry]);
            const t=between(0.52,0.74)+0.08*Math.cos((a-bias)*Math.PI/180);
            inner.push([cx+x*rx*t,cy+y*ry*t]);
          }
          const contour=pts=>{
            let d='M'+p(mid(pts.at(-1),pts[0]));
            for(let k=0;k<pts.length;k++)d+='Q'+p(pts[k])+' '+p(mid(pts[k],pts[(k+1)%pts.length]));
            return d+'Z';
          };
          const count=shapeRng()<0.49?2:3,gap=between(8,12);
          const touch=shapeRng()<0.25,contact=outer.reduce((a,b)=>b[0]<a[0]?b:a);
          const span=between(48,70),lift=span*between(1.02,1.14);
          // Lift the middle of the trajectory away from the attachment.
          // This makes the final tangent turn back toward the body.
          const mirrorY=mirrorFor(seed,'suffix',name,i).y;
          const [outwardX,outwardY]=polar(-rotation,1);
          for(let k=0;k<count;k++){
            const touches=k===0&&touch;
            const target=touches?contact[0]+1:cx-rx;
            const offset=touches?contact[1]:cy+(k-(count-1)/2)*gap;
            const a=k===0?between(0,0.13):between(0.04,0.46);
            const b=touches?1:between(0.89,0.98);
            const point=t=>[target-span*(1-t)+outwardX*lift*t*(1-t),
              offset+outwardY*mirrorY*lift*t*(1-t)];
            const q0=point(a),q1=point(b),half=point((a+b)/2);
            const control=half.map((v,j)=>2*v-(q0[j]+q1[j])/2);
            path('M'+p(q0)+'Q'+p(control)+' '+p(q1),'none','currentColor',between(2.3,3.4));
          }
          path(contour(outer)+contour(inner.slice().reverse()),'currentColor','none');
          break;
        }
        case 'mizzle': {
          // Independent piecewise-linear trajectories, rounded at the bends.
          // Each is a graph over the tangential coordinate and occupies its
          // own disjoint corridor, so neither crossings nor loops are possible.
          const count=shapeRng()<0.22?2:3,gap=between(20,25),length=between(69,90);
          const tilt=between(-0.18,0.18),amp=gap*0.30,strokes=[],dots=[];
          const p=q=>fmt(-(q[1]+tilt*q[0]))+' '+fmt(q[0]);
          const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
          const long=integer(0,count-1);
          for(let k=0;k<count;k++){
            const offset=(k-(count-1)/2)*gap;
            const len=length*(k===long?between(0.82,1):between(0.38,0.82));
            const start=between(-length/2,length/2-len),end=start+len;
            const shape=integer(0,3),side=shapeRng()<0.5?-1:1;
            const levels=shape===0?[-0.85,-0.85,0.85,0.85]
              :shape===1?[0.85,0.85,-0.8,-0.8,0.32]
              :shape===2?[-0.1,-0.8,-0.8,0.8,0.8]
              :[0.75,-0.55,-0.55,0.55,-0.15];
            const weights=levels.slice(1).map(()=>between(0.48,1.7)),sum=weights.reduce((a,b)=>a+b,0);
            let t=0;
            const pts=levels.map((v,i)=>{
              if(i)t+=weights[i-1]/sum;
              return [start+len*t,offset+amp*Math.max(-1,Math.min(1,side*v+between(-0.17,0.17)))];
            });
            let d='M'+p(pts[0]),cursor=pts[0],samples=[cursor],width=between(2.7,4.1);
            const lineTo=q=>{
              const steps=Math.max(1,Math.ceil(Math.hypot(q[0]-cursor[0],q[1]-cursor[1])));
              for(let j=1;j<=steps;j++)samples.push(mix(cursor,q,j/steps));
              d+='L'+p(q);cursor=q;
            };
            for(let i=1;i<pts.length-1;i++){
              const a=pts[i-1],b=pts[i],c=pts[i+1],r=between(0.16,0.34);
              const pre=mix(b,a,r),post=mix(b,c,r);lineTo(pre);
              for(let j=1;j<=16;j++){const t=j/16; samples.push(mix(mix(pre,b,t),mix(b,post,t),t));}
              d+='Q'+p(b)+' '+p(post);cursor=post;
            }
            lineTo(pts.at(-1));
            path(d,'none','currentColor',width);
            strokes.push({width,samples:samples.map(q=>[q[0],q[1]+tilt*q[0]])});
          }
          const countDots=integer(6,12),limit=(count-1)*gap/2+amp+12;
          for(let attempt=0;attempt<100&&dots.length<countDots;attempt++){
            const x=between(-length/2-5,length/2+5),y=between(-limit,limit)+tilt*x,r=between(1.4,2.6);
            if(strokes.some(s=>s.samples.some(q=>Math.hypot(x-q[0],y-q[1])<r+s.width/2+1.6)))continue;
            if(dots.some(q=>Math.hypot(x-q.x,y-q.y)<r+q.r+2))continue;
            circle(-y,x,r,'currentColor','none');dots.push({x,y,r});
          }
          break;
        }
        case 'nuzzle': {
          // A single stroke, with one inward loop and distinct crossing tangents.
          const r=between(7,12),tail=between(9,19),span=between(50,79);
          const side=shapeRng()<0.5?-1:1,h=r*between(1.35,1.95);
          const x0=-span*.30,y0=between(-6,6),aspect=between(.78,1.18);
          const p=(x,y)=>fmt(x+x0)+' '+fmt(y0+side*y*aspect);
          const far=between(-27,27),mid=between(-26,-8);
          // The main stroke stays outside the loop until the final approach.
          const d='M'+p(span,far)
            +'C'+p(span*.82,far+between(-12,12))+' '+p(span*.70,mid)+' '+p(span*.52,mid)
            +'C'+p(span*.35,mid)+' '+p(r*.95,-r*.62)+' '+p(0,0)
            +'C'+p(-r*.72,r*.47)+' '+p(-r*.65,h)+' '+p(0,h)
            +'C'+p(r*.90,h)+' '+p(r*.85,r*.68)+' '+p(0,0)
            +'C'+p(-tail*.38,-tail*.304)+' '+p(-tail*.82,-r*.75)+' '+p(-tail,-r*between(.38,1.05));
          path(d,'none','currentColor',between(4.6,6.2));
          break;
        }
        case 'puffin': {
          // Irregular open cloud expanding outward. The missing inward
          // arc leaves space for two or three independent motion strokes.
          const count=integer(3,6),rx=between(37,48),ry=between(34,47);
          const first=between(-145,-112),last=between(112,145);
          const weights=Array.from({length:count},()=>between(.68,1.38)),sum=weights.reduce((a,b)=>a+b,0);
          const p=(a,r)=>{const t=a*Math.PI/180;return fmt(Math.cos(t)*rx*r)+' '+fmt(Math.sin(t)*ry*r);};
          let a=first,d='M'+p(a,between(.69,.91));
          for(let k=0;k<count;k++){
            const step=(last-first)*weights[k]/sum,next=a+step,bulge=between(1.16,1.64);
            d+='C'+p(a+step*between(.06,.30),bulge)+' '+p(a+step*between(.66,.94),bulge*between(.88,1.09))+' '+p(next,between(.68,.92));
            a=next;
          }
          path(d,'none','currentColor',between(1.6,2.4));
          // Interior geometry is independent of the exterior and of placement.
          // Ordered control points in a shared fan keep the motion strokes
          // separate even with different endpoints and cropped lengths.
          const stems=integer(2,3),spacing=between(5,9),spread=between(12,24);
          const x0=-43,x1=-1,skew=between(-9,9),bow=between(-9,9);
          const p2=q=>q.map(fmt).join(' ');
          const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
          const cubic=(a,b,c,d,t)=>mix(mix(mix(a,b,t),mix(b,c,t),t),mix(mix(b,c,t),mix(c,d,t),t),t);
          const split=(a,b,c,d,t)=>{
            const ab=mix(a,b,t),bc=mix(b,c,t),cd=mix(c,d,t),abc=mix(ab,bc,t),bcd=mix(bc,cd,t),q=mix(abc,bcd,t);
            return [[a,ab,abc,q],[q,bcd,cd,d]];
          };
          for(let k=0;k<stems;k++){
            const side=k-(stems-1)/2,base=side*spacing,end=side*spread;
            const y0=base+between(-1.3,1.3),y1=end+skew+between(-2.5,2.5);
            // Control x coordinates are shared, so each y control can be
            // independently varied within its lane without creating crossings.
            const controls=[[x0,y0],[x0+14,base+bow*.35+side*2+between(-1.4,1.4)],
              [x1-14,end+bow+skew*.5+between(-2,2)],[x1,y1]];
            const begin=between(0,.37),finish=between(.67,1);
            let curve=split(...controls,finish)[0];
            curve=split(...curve,begin/finish)[1];
            let d;
            const style=integer(0,4);
            if(style===0){
              // A gently angular or broken motion mark, following the same
              // lane as its smooth counterpart rather than a new direction.
              const a=cubic(...curve,.34),b=cubic(...curve,.66);
              d='M'+p2(curve[0])+'L'+p2(a)+(shapeRng()<.45?'M':'L')+p2(b)+'L'+p2(curve[3]);
            }else if(style===1){
              const t=between(.32,.68),q=cubic(...curve,t);
              d='M'+p2(curve[0])+'Q'+p2(mix(curve[0],curve[1],.7))+' '+p2(q)
                +'Q'+p2(mix(curve[2],curve[3],.3))+' '+p2(curve[3]);
            }else{
              d='M'+p2(curve[0])+'C'+curve.slice(1).map(p2).join(' ');
            }
            path(d,'none','currentColor',between(1.5,2.2));
          }
          // An optional nested contour is generated from its own variable
          // knot sequence, not a scaled copy of a two-lobe template.
          if(shapeRng()<.49){
            const lobes=integer(1,4),x=between(9,14),center=between(-6,6);
            const length=between(13,23),lean=between(-5,5),depth=between(4,9);
            const sizes=Array.from({length:lobes},()=>between(.55,1.6));
            const sum=sizes.reduce((a,b)=>a+b,0);
            const knots=[[x,center-length/2]];
            let pos=0;
            for(let k=0;k<lobes;k++){
              pos+=length*sizes[k]/sum;
              knots.push([x+lean*(pos/length-.5)+between(-2,2),center-length/2+pos]);
            }
            const broken=lobes>=3&&shapeRng()<.23?integer(1,lobes-2):-1;
            let d='M'+p2(knots[0]);
            for(let k=0;k<lobes;k++){
              const a=knots[k],b=knots[k+1],dy=b[1]-a[1];
              if(k===broken){d+='M'+p2(b);continue;}
              const bulge=depth*between(.45,1.15),mode=integer(0,2);
              if(mode===0){
                d+='Q'+p2([(a[0]+b[0])/2+bulge,a[1]+dy*between(.2,.8)])+' '+p2(b);
              }else{
                const h1=dy*between(.08,.43),h2=dy*between(.57,.94);
                d+='C'+p2([a[0]+bulge*between(.6,1.2),a[1]+h1])+' '+p2([b[0]+bulge*between(.65,1.25),a[1]+h2])+' '+p2(b);
              }
            }
            path(d,'none','currentColor',between(1.5,2));
          }
          break;
        }
        case 'quibble': {
          // Opposing open Vs occupy opposite half-planes. Detached marks
          // radiate from the central gap on both sides.
          const gap=between(17,24),width=between(4,5.8);
          for(const side of [-1,1]){
            const vx=side*gap/2,vy=between(-2,2),p=(x,y)=>fmt(vx+side*x)+' '+fmt(vy+y);
            const a=between(24,47),b=between(24,47),h=between(15,34),j=between(15,34);
            path('M'+p(a,-h)+'Q'+p(a*.37,-h*.46+between(-5,5))+' '+p(0,0)
              +'Q'+p(b*.46,j*.46+between(-5,5))+' '+p(b,j),'none','currentColor',width*between(.87,1.10));
          }
          for(const side of [-1,1]){
            const count=integer(2,3);
            for(let k=0;k<count;k++){
              const x=((k+.5)/count-.5)*gap*.75,y=side*between(10,13),dx=x*between(.34,.62),ey=y+side*between(7,13);
              path(`M${fmt(x)} ${fmt(y)}Q${fmt(x+dx*.45+between(-.5,.5))} ${fmt((y+ey)/2)} ${fmt(x+dx)} ${fmt(ey)}`,'none','currentColor',between(2.5,3.5));
            }
          }
          break;
        }
        case 'razzle': {
          // Unequal open rays, with a contrasting longer inward accent and
          // exactly two detached dots continuing the accent's trajectory.
          const rgb=c=>c.slice(1).match(/../g).map(v=>parseInt(v,16)),base=rgb(attachment.color);
          const contrast=c=>rgb(c).reduce((s,v,k)=>s+(v-base[k])**2,0);
          const accent=palette.filter(c=>c!==attachment.color).sort((a,b)=>contrast(b)-contrast(a))[0]||palette[0];
          const count=integer(4,7),start=between(-150,-127),end=between(127,150),step=(end-start)/count;
          const p=(a,r)=>{const t=a*Math.PI/180;return fmt(Math.cos(t)*r)+' '+fmt(Math.sin(t)*r);};
          for(let k=0;k<count;k++){
            const a=start+step*(k+between(.25,.75)),len=between(26,52),bend=between(-.22,.22)*step;
            path('M'+p(a,between(6,10))+'Q'+p(a+bend,len*.55)+' '+p(a+bend*.7,len),'none','currentColor',between(2.6,4));
          }
          const len=between(51,65),bend=between(-13,13),y=t=>bend*t*t;
          const q=t=>fmt(-7-len*t)+' '+fmt(y(t));
          path('M'+q(0)+'Q'+fmt(-7-len/2)+' 0 '+q(1),'none',accent,between(3.8,5));
          const gap=between(9,11),dotStep=between(9,12);
          for(let k=0;k<2;k++){
            const t=1+(gap+k*dotStep)/len;
            circle(-7-len*t,y(t),between(1.9,2.8),accent,'none');
          }
          break;
        }
        case 'snicker': {
          // +x is outward, y is tangential. The eyes stay clear of the mouth.
          const count=integer(4,8),span=between(37,63),amp=between(4,9);
          const phase=shapeRng()<.5?-1:1,lean=between(-.22,.22),bow=between(-8,2);
          const weights=Array.from({length:count},()=>between(.65,1.45)),total=weights.reduce((a,b)=>a+b,0);
          let t=0;
          const pts=Array.from({length:count+1},(_,k)=>{
            if(k)t+=weights[k-1]/total;
            const y=span*(t-.5);
            return [-10+lean*y+bow*(1-4*(t-.5)**2)+phase*(k%2?1:-1)*amp*between(.45,1),y];
          });
          const peak=Math.max(...pts.slice(1,-1).map(q=>q[0]));
          // Both arms turn outward above the interior bends.
          pts[0][0]=peak+between(8,14);
          pts[count][0]=peak+between(8,14);
          const p=q=>q.map(fmt).join(' '),mix=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t);
          let d='M'+p(pts[0]);
          for(let k=1;k<count;k++){
            const r=between(.08,.24);
            d+='L'+p(mix(pts[k-1],pts[k],1-r))+'Q'+p(pts[k])+' '+p(mix(pts[k],pts[k+1],r));
          }
          path(d+'L'+p(pts.at(-1)),'none','currentColor',between(3.7,5.5));
          const outer=Math.max(...pts.map(q=>q[0]));
          for(const side of [-1,1])circle(outer+between(8,14),side*span*between(.15,.30),between(2,3.1),'currentColor','none');
          break;
        }
        case 'tizzy': {
          // Radial progression; narrow inward end, expanding outward excursions.
          const count=integer(5,12),span=between(63,100),lean=between(-.08,.08),bow=between(-3,3);
          const big=integer(Math.ceil(count*.55),count-1),phase=shapeRng()<.5?-1:1;
          const weights=Array.from({length:count},(_,k)=>k===big?between(1.5,3.1):between(.28,1.5));
          const sum=weights.reduce((a,b)=>a+b,0),amp=between(20,39);
          let t=0;
          const pts=Array.from({length:count+1},(_,k)=>{
            if(k)t+=weights[k-1]/sum;
            const x=span*(t-.5),envelope=(.075+.925*t)*(k===big||k===big+1||k===count?between(.85,1):between(.48,.83));
            return [x,lean*x+bow*Math.sin(t*Math.PI)+phase*(k%2?1:-1)*amp*envelope];
          });
          const p=q=>q.map(fmt).join(' '),mix=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t);
          let d='M'+p(pts[0]);
          for(let k=1;k<count;k++){
            const round=shapeRng()<.32?0:between(.10,.42);
            if(!round)d+='L'+p(pts[k]);
            else d+='L'+p(mix(pts[k-1],pts[k],1-round))+'Q'+p(pts[k])+' '+p(mix(pts[k],pts[k+1],round));
          }
          path(d+'L'+p(pts.at(-1)),'none','currentColor',between(2.4,4.4));
          break;
        }
        case 'rumpus': {
          const count=integer(3,6), spread=between(18,30), reach=between(32,60);for(let k=0;k<(crowded?Math.min(count,4):count);k++){const x=between(-spread,spread),y=between(-spread,spread),a=between(-reach,reach),b=between(-reach,reach),c=between(-spread,spread),d=between(-spread,spread);path(`M${x+n(-2,2)} ${y+n(-2,2)}q${a} ${b} ${c} ${d}`);}star(between(14,20),integer(5,9),between(.35,.55));
          break;
        }
        case 'uproar': {
          // Three organic lobes, contrasting dots and outward-only zigzags.
          const phase=between(-24,24),angles=[phase,phase+between(92,145),phase+between(212,266)];
          const radii=angles.map(()=>between(30,48)),valleys=angles.map(()=>between(11,23));
          const p=q=>q.map(fmt).join(' '),pt=(a,r)=>polar(a,r);
          const rgb=c=>c.slice(1).match(/../g).map(v=>parseInt(v,16)),base=rgb(attachment.color);
          const contrast=c=>rgb(c).reduce((sum,v,i)=>sum+(v-base[i])**2,0);
          const accent=palette.filter(c=>c!==attachment.color).sort((a,b)=>contrast(b)-contrast(a))[0]||palette[0];
          const bounds=angles.map((a,k)=>(a+(angles[(k+1)%3]+(k===2?360:0)))/2);
          let d='M'+p(pt(bounds[2]-360,valleys[2]));
          for(let k=0;k<3;k++){
            const a=angles[k],r=radii[k],lo=k?bounds[k-1]:bounds[2]-360,hi=bounds[k];
            const half=between(.28,.53),left=a-(a-lo)*half,right=a+(hi-a)*half;
            const before=pt(left,r*between(.84,1.03)),after=pt(right,r*between(.84,1.03));
            d+='C'+p(pt(lo+(a-lo)*.28,valleys[(k+2)%3]))+' '+p(pt(left-(left-lo)*.30,r*.87))+' '+p(before);
            d+='C'+p(pt(a-(a-left)*.42,r*between(1.12,1.25)))+' '+p(pt(a+(right-a)*.43,r*between(1.12,1.25)))+' '+p(after);
            d+='C'+p(pt(right+(hi-right)*.30,r*.83))+' '+p(pt(hi-(hi-a)*.28,valleys[k]))+' '+p(pt(hi,valleys[k]));
          }
          path(d+'Z','currentColor','none');
          for(let k=0;k<3;k++){
            const [x,y]=pt(angles[k]+between(-9,9),radii[k]*between(.37,.76));
            circle(x,y,between(4.2,8.5),accent,'none');
          }
          // Sample the actual emitted cubic silhouette (including rounding),
          // so bolt roots follow the edge of each individual organic shape.
          const outline=[];
          let previous;
          for(const [,command,args] of d.matchAll(/([MC])([^MC]+)/g)){
            const n=args.trim().split(/\s+/).map(Number);
            if(command==='M'){previous=n;outline.push(n);continue;}
            const [b,c,e]=[n.slice(0,2),n.slice(2,4),n.slice(4,6)];
            for(let i=1;i<=48;i++){
              const t=i/48,u=1-t;
              outline.push(previous.map((x,j)=>u*u*u*x+3*u*u*t*b[j]+3*u*t*t*c[j]+t*t*t*e[j]));
            }
            previous=e;
          }
          const count=integer(3,4),spread=between(44,66);
          for(let k=0;k<count;k++){
            // All bolts occupy the +x hemisphere and advance outward.
            const a=-spread+2*spread*k/(count-1)+between(-5,5);
            const [dx,dy]=pt(a,1);
            // Intersect the ray with the rounded silhouette. Angularly
            // ordered lobes give one outward exit on each ray.
            const cross=(x,y)=>x[0]*y[1]-x[1]*y[0];
            let edge=Infinity;
            for(let i=0;i<outline.length;i++){
              const p=outline[i],q=outline[(i+1)%outline.length],seg=q.map((x,j)=>x-p[j]);
              const det=cross([dx,dy],seg);
              if(Math.abs(det)<1e-9)continue;
              const r=cross(p,seg)/det,t=cross(p,[dx,dy])/det;
              if(r>0&&t>=0&&t<=1)edge=Math.min(edge,r);
            }
            if(!Number.isFinite(edge))throw Error('Uproar ray misses silhouette');
            const inside=edge*between(.48,.65),outside=edge+between(17,26);
            const j=between(3.5,7),side=shapeRng()<.5?-1:1;
            // Keep x strictly increasing; the start and end lie on the
            // same ray, on opposite sides of the filled boundary.
            const q=(r,k)=>p([dx*r,dy*r+k]);
            path('M'+q(inside,0)+'L'+q(inside+(edge-inside)*.30,side*j*.35)
              +'L'+q(edge+3,-side*j)+'L'+q(outside,0),'none',accent,between(2.5,4));
          }
          break;
        }
        case 'vizzle': {
          // The oscillating boundary is tangential; emissions travel +x.
          const span=between(65,98),count=integer(7,13),bow=between(5,21),lean=between(-.12,.12);
          const amp=between(2.1,5.4),width=between(2.8,6.1);
          const baseline=y=>-19+bow*(1-(2*y/span)**2)+lean*y;
          const p=q=>q.map(fmt).join(' '),weights=Array.from({length:count},()=>between(.60,1.45)),total=weights.reduce((a,b)=>a+b,0);
          let t=0;
          const pts=Array.from({length:count+1},(_,k)=>{
            if(k)t+=weights[k-1]/total;
            const y=span*(t-.5);
            return [baseline(y)+(k%2?1:-1)*amp*between(.45,1),y];
          });
          let d='M'+p(pts[0]);
          for(let k=1;k<=count;k++){
            const a=pts[k-1],b=pts[k],dy=b[1]-a[1];
            d+='C'+p([a[0],a[1]+dy*.40])+' '+p([b[0],b[1]-dy*.40])+' '+p(b);
          }
          path(d,'none','currentColor',width);
          const emissions=integer(3,5),lane=span/emissions;
          for(let k=0;k<emissions;k++){
            const y=-span/2+lane*(k+between(.36,.64)),x=baseline(y)+amp+width/2+between(7,11);
            const len=between(14,29),dy=(y/span)*lane*.58+between(-lane*.13,lane*.13);
            const end=[x+len,y+dy],stroke=between(2.1,3.4);
            if(shapeRng()<.55)path('M'+p([x,y])+'Q'+p([x+len*.45,y+dy*between(.1,.8)])+' '+p(end),'none','currentColor',stroke);
            else path('M'+p([x,y])+'L'+p(end),'none','currentColor',stroke);
            circle(end[0]+between(12,17),end[1]+dy*.30+y*.12,between(1.1,2.3),'currentColor','none');
          }
          break;
        }
        case 'wobble': {
          // Separate lanes on a shared convex arc, with independent lengths.
          const count=integer(2,4),span=between(51,85),gap=between(9,14),bow=between(0,25),lean=between(-.18,.18);
          const width=between(2.7,4.5),base=y=>bow*(1-(2*y/span)**2)+lean*y;
          const p=q=>q.map(fmt).join(' '),ends=[];
          for(let k=0;k<count;k++){
            const offset=(k-(count-1)/2)*gap,lo=-span/2+between(0,span*.29),hi=span/2-between(0,span*.29);
            const delta=between(-gap*.09,gap*.09),x=y=>base(y)+offset+delta*(2*y/span);
            const a=[x(lo),lo],b=[x(hi),hi],mid=(lo+hi)/2;
            const c=[2*x(mid)-(a[0]+b[0])/2,mid];
            path('M'+p(a)+'Q'+p(c)+' '+p(b),'none','currentColor',width*between(.85,1.1));
            ends.push([a,b]);
          }
          const dots=integer(1,3),used=new Set();
          for(let k=0;k<dots;k++){
            const available=ends.flatMap((pair,i)=>pair.map((q,j)=>({q,i,j}))).filter(({i,j})=>!used.has(i*2+j));
            const {q,i,j}=available[integer(0,available.length-1)];used.add(i*2+j);
            const y=(j?Math.max(...ends.map(e=>e[1][1])):Math.min(...ends.map(e=>e[0][1])))+(j?1:-1)*between(5,10);
            circle(q[0]+between(-1,1),y,between(1.3,2.1),'currentColor','none');
          }
          break;
        }
        case 'xizzle': {
          const count=integer(2,4), w=between(5,9), h=between(7,13);for(let k=0;k<count;k++){const x=-18+36*k/(count-1);line(x-w,-h,x+w,h);line(x+w,-h,x-w,h);}circle(30,-18,between(1.5,3),'currentColor');
          break;
        }
        case 'yapper': {
          const count=integer(2,4), w=between(8,17), h=between(10,18);for(let k=0;k<count;k++)path(`M${-30+60*k/(count-1)} ${-h}l${w} ${h} ${-w} ${h}`,'none','currentColor',3);
          break;
        }
        case 'zinger': {
          const w=between(35,50), h=between(6,15), tail=between(15,25);path(`M${-w} ${h}L40 ${-h} ${between(3,16)} 13 45 ${tail}Z`,'currentColor','none');
          break;
        }
        case 'babble': {
          const count=integer(2,4), phase=between(0,Math.PI*2), orbit=between(11,20);for(let k=0;k<count;k++){const a=phase+2*Math.PI*k/count;bubble(Math.cos(a)*orbit,Math.sin(a)*orbit,between(11,19));}
          break;
        }
        case 'chirp': {
          const h=between(13,24), rise=between(-5,7), gap=between(12,20);path(`M-20 12Q-14 ${-h} 0 -8M${-20+gap} 17Q8 ${-h+rise} 22 ${rise}`);
          break;
        }
        case 'doink': {
          const height = between(19, 41);
          const bend = between(-14, 14) + n(-2, 2);
          const width = between(10, 23);
          path(
            `M${fmt(-width)} 15a${fmt(width)} 6 0 1 0 ${fmt(2 * width)} 0a${fmt(width)} 6 0 1 0 ${fmt(-2 * width)} 0Z`,
          );
          path(
            `M0 12L${fmt(-10 + bend * 0.25)} ${fmt(12 - height * 0.28)} ${fmt(10 + bend * 0.52)} ${fmt(12 - height * 0.52)} ${fmt(-8 + bend * 0.76)} ${fmt(12 - height * 0.76)} ${fmt(bend)} ${fmt(12 - height)}`,
          );
          line(-width - 5, 25, width + 5, 25);
          break;
        }
        case 'flump': {
          const w=between(34,46), h=between(8,22), lobes=integer(3,5);let d=`M${-w} 15`;for(let k=0;k<lobes;k++){const step=2*w/lobes;d+=`q${step/2} ${-h*2} ${step} 0`;}path(d+`Q0 ${between(24,35)} ${-w} 15Z`,'currentColor','none',1,.35);line(-w*.7,30,w*.7,30);
          break;
        }
        case 'grizzle': {
          const count=integer(6,12), height=between(20,36), spread=between(5,13);for(let k=0;k<(crowded?Math.min(count,8):count);k++){const dx=between(-spread,spread);path(`M${-30+60*k/(count-1)} 15l${dx+n(-2,2)} ${-height*between(.8,1.1)}`,'none','currentColor',1);}
          break;
        }
        case 'honk': {
          const flare=between(15,25), length=between(7,17);path(`M-30 -8H-12L${length} ${-flare}V${flare}L-12 8H-30Z`);glyphBits.push('<g transform="translate(20 0)">');sound(between(10,15),integer(2,3),between(7,10));glyphBits.push('</g>');
          break;
        }
        case 'jounce': {
          const count=integer(3,5), h=between(24,46), step=80/count;let d='M-40 20';for(let k=0;k<count;k++)d+=`q${step/2} ${-h*between(.8,1.1)} ${step} 0`;path(d);line(-42,26,42,26,1);
          break;
        }
        case 'klaxon': {
          const w=between(17,25), h=between(20,32);path(`M${-w} 12V-12L5 ${-h} ${w} -12V12ZM-28 18H33`,'none','currentColor',3);const rays=integer(3,5);for(let k=0;k<rays;k++){const a=Math.PI+k*Math.PI/(rays-1);line(Math.cos(a)*33,Math.sin(a)*37,Math.cos(a)*46,Math.sin(a)*50);}
          break;
        }
        case 'lurk': {
          const w=between(32,43), h=between(20,34), gap=between(7,13), tilt=between(2,9);path(`M${-w} 20Q${-w-5} -20 0 ${-h}Q${w+5} -20 ${w} 20Z`,'currentColor','none',1,.13);path(`M${-gap-15} 0l15 ${-tilt}M${gap} ${-tilt}l15 ${tilt}`,'none','currentColor',2,.5);
          break;
        }
        case 'mump': {
          const count=integer(3,5), orbit=between(12,21), phase=between(0,6.28);for(let k=0;k<count;k++){const a=phase+k*Math.PI*2/count;circle(Math.cos(a)*orbit,Math.sin(a)*orbit,between(12,21),'currentColor','none',1,.3);}
          break;
        }
        case 'nerp': {
          const w=between(10,20), h=between(27,39), stem=between(7,15);path(`M-12 -12Q-12 ${-h} ${w} -28Q32 -15 5 -1V${stem}`);circle(5,stem+12,between(2,4),'currentColor','none');
          break;
        }
        case 'plonk': {
          const r=between(12,19), w=between(27,36);circle(0,27-r,r,'currentColor','none');line(-w,27,w,27,4);for(const side of [-1,1])line(side*(r+8),10,side*(r+16),between(-3,5));
          break;
        }
        case 'quonk': {
          const rx=between(24,32), ry=between(12,21), tail=between(9,16);glyphBits.push(`<ellipse rx="${fmt(rx)}" ry="${fmt(ry)}" fill="none" stroke="currentColor" stroke-width="3"/>`);path(`M${rx*.83} 8l${tail} 10 -7 8`);
          break;
        }
        case 'skitter': {
          const count=integer(3,6), stride=60/(count-1), w=between(6,11), h=between(7,12), offset=between(3,10);for(let k=0;k<count;k++){const x=-28+k*stride,y=-15+(k%2)*offset;path(`M${x} ${y}l${-w} ${h} ${w} ${h}`);}
          break;
        }
        case 'thunk': {
          const w=between(27,40), h=between(23,34);rect(-w/2,20-h,w,h,'currentColor',.5);path(`M-35 28H35M${-w/2-9} 10l-12 ${-between(5,12)}M${w/2+9} 10l12 ${-between(5,12)}`,'none','currentColor',3);
          break;
        }
        case 'zipper': {
          const opening = between(15, 38);
          const split = between(-11, 14) + n(-2, 2);
          const pairs = Math.floor(between(3, 6)) - Number(crowded);
          const toothWidth = between(6, 9), toothHeight = between(3, 5);
          for (const side of [-1, 1]) {
            path(`M${fmt(side * opening)} -32L${side * 5} ${fmt(split)}V32`);
            for (let k = 0; k < pairs; k++) {
              const y = -26 + (k * 50) / (pairs - 1);
              const spread = Math.max(0, (split - y) / (split + 32));
              const x = side * (5 + (opening - 5) * spread);
              rect(side === -1 ? x - 2 : x - 6, y + side * 1.5, toothWidth, toothHeight);
            }
          }
          break;
        }
        case 'vroom': {
          const trails = Math.floor(between(2, 5));
          const stagger = between(2, 11);
          const curve = between(-18, 18) + n(-1, 1);
          for (let k = 0; k < trails; k++) {
            const y = (k - (trails - 1) / 2) * 10;
            const x = -45 + k * stagger;
            path(
              `M${fmt(x)} ${y}Q${fmt((x + 31) / 2)} ${fmt(y + curve)} ${31 - k * 5} ${y}`,
              'none',
              'currentColor',
              3 - k * 0.3,
            );
          }
          path('M31 -21l15 21 -15 21');
          break;
        }
        case 'whomp': {
          const count=integer(5,9), rx=between(32,42), ry=between(20,33), puff=between(1.22,1.55);let d=`M${rx} 0`;for(let k=0;k<count;k++){const a=(k+.5)*2*Math.PI/count,b=(k+1)*2*Math.PI/count;d+=`Q${Math.cos(a)*rx*puff} ${Math.sin(a)*ry*puff} ${Math.cos(b)*rx} ${Math.sin(b)*ry}`;}path(d+'Z','currentColor','none',1,.35);for(let k=0;k<3;k++){const a=2*Math.PI*k/3-Math.PI/2;line(Math.cos(a)*rx*1.35,Math.sin(a)*ry*1.35,Math.cos(a)*rx*1.6,Math.sin(a)*ry*1.6);}
          break;
        }
        case 'xyzzle': {
          const h=between(18,28), w=between(24,32), kink=between(6,13);for(const side of [-1,1])path(`M${side*w} ${-h}L${side*kink} -5 ${side*kink*2} 7 ${-side*w} ${h}`,'none','currentColor',3);
          break;
        }
        case 'yowl': {
          const count=integer(2,4), amplitude=between(22,36), gap=between(9,15);for(let k=0;k<count;k++){const y=(k-(count-1)/2)*gap;path(`M-45 ${y}Q-10 ${y-amplitude} 10 ${y}T50 ${y}`);}
          break;
        }
        case 'zonk': {
          const count=integer(2,3), shrink=between(.65,.88);for(let k=0;k<count;k++){const w=24*shrink**(count-1-k), x=-32+k*62/count,y=-25+k*45/count;path(`M${x} ${y}h${w}l${-w} ${w}h${w}`,'none','currentColor',3);}
          break;
        }
        default:
          throw Error('Unimplemented suffix ' + kind);
      }
      const glyph = glyphBits.join('');
      const nativeRadius = suffixGlyphRadius(glyph);
      const size = (attachment.extent / nativeRadius) * (iconSize / 2) * variation;
      if (glyphBounds) {
        const [x, y, angle] = attachment.point;
        const [dx, dy] = rotatePoint(angle, fmt(outward), fmt(tangent));
        glyphBounds(x + dx, y + dy, fmt(size) * nativeRadius);
      }
      bits.push(
        `<g data-family-part="${attachment.id}" transform="${attachment.transform}"><g data-adornment-radius="${attachment.extent}" data-rotation="${fmt(rotation)}" data-native-radius="${fmt(nativeRadius)}" data-attachment-profile="${profile}" data-attachment-strength="${fmt(strength)}" transform="translate(${fmt(outward)} ${fmt(tangent)}) rotate(${fmt(rotation)}) scale(${fmt(size)}) ${mirror === 'outward' ? 'scale(1 ' + mirrorFor(seed, 'suffix', name, i).y + ')' : mirrorTransform(seed, 'suffix', name, i)}" color="${attachment.color}">`,
      );
      bits.push(glyph, '</g></g>');
    }
    bits.push('</g>');
    return bits.join('');
  }
  // Smooth closed specimen boundary. The seed alone controls its proportions and lobes.
  function cropParameters(seed) {
    const rng = random('crop:v1:' + String(seed));
    return {
      radius: 338 + rng() * 12,
      stretch: 0.91 + rng() * 0.18,
      rotation: rng() * Math.PI * 2,
      lobes: 3 + Math.floor(rng() * 4),
      amplitude: 10 + rng() * 17,
      secondary: 4 + rng() * 8,
      phase: rng() * Math.PI * 2,
      phase2: rng() * Math.PI * 2,
    };
  }
  function cropPath(seed) {
    return cropGeometry(seed).path;
  }
  function cropGeometry(seed, measure = false) {
    const p = cropParameters(seed),
      points = [];
    for (let i = 0; i < 64; i++) {
      const a = (i * Math.PI) / 32,
        r =
          p.radius +
          p.amplitude * Math.sin(a * p.lobes + p.phase) +
          p.secondary * Math.sin(a * (p.lobes + 1) + p.phase2);
      const x = Math.cos(a) * r * p.stretch,
        y = (Math.sin(a) * r) / p.stretch;
      points.push([
        400 + x * Math.cos(p.rotation) - y * Math.sin(p.rotation),
        400 + x * Math.sin(p.rotation) + y * Math.cos(p.rotation),
      ]);
    }
    const at = (i) => points[(i + 64) % 64],
      pair = (v) => v.map(fmt).join(' ');
    const perimeter = [];
    let path = 'M' + pair(points[0]);
    for (let i = 0; i < 64; i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
      const first = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
      const second = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
      path += 'C' + [first, second, c].map(pair).join(' ');
      if (measure) {
        for (let j = 0; j < 4; j++) {
          const t = j / 4, u = 1 - t;
          perimeter.push(b.map((v, axis) =>
            u ** 3 * v + 3 * t * u ** 2 * first[axis]
            + 3 * u * t ** 2 * second[axis] + t ** 3 * c[axis] - 400));
        }
      }
    }
    return { path: path + 'Z', perimeter };
  }
  // Size-aware ring packing keeps bodies apart, with a little edge overlap.
  // Dense plates use one central body and an outer ring instead of a random pile.
  function instanceLayout(seed) {
    const rng = random('plate-instances:v1:' + seed);
    // Prefer one or two prominent specimens; crowded plates are uncommon.
    // Use one draw as before so layout randomness is unchanged when counts match.
    const roll = rng();
    const count = 1 + [0.35, 0.65, 0.77, 0.85, 0.90, 0.94, 0.97, 0.99]
      .filter(threshold => roll >= threshold).length;
    const scales = Array.from({ length: count }, () =>
      Math.max(0.6, countScale(count) * (0.96 + rng() * 0.08)),
    );
    if (count === 1)
      return [{ x: 400 + (rng() - 0.5) * 30, y: 400 + (rng() - 0.5) * 30, scale: scales[0] }];
    const hasCenter = count >= 7;
    const ringCount = count - (hasCenter ? 1 : 0);
    const phase = rng() * Math.PI * 2;
    // Nominal fitted body radius is 170 units. Allow about 10% edge
    // intrusion for sparse plates; dense plates use the available perimeter.
    const maxScale = Math.max(...scales);
    const ringRadius = hasCenter
      ? 230
      : Math.min(230, (170 * maxScale * 0.92) / Math.sin(Math.PI / ringCount));
    const instances = [];
    if (hasCenter)
      instances.push({
        x: 400 + (rng() - 0.5) * 10,
        y: 400 + (rng() - 0.5) * 10,
        scale: scales[0],
      });
    for (let i = 0; i < ringCount; i++) {
      const angle = phase + (i * Math.PI * 2) / ringCount + (rng() - 0.5) * 0.025;
      const radius = ringRadius + (rng() - 0.5) * 4;
      instances.push({
        x: 400 + Math.cos(angle) * radius,
        y: 400 + Math.sin(angle) * radius,
        scale: scales[instances.length],
      });
    }
    return instances;
  }
  // Fit Cwm body disks independently of the crop: shrinking the entire
  // plate would also shrink center distances and would not cure overlaps.
  function fitCwmInstances(instances, seed, viewportWidth) {
    if (instances.length < 2) return instances;
    const radii = instances.map((instance,index) => {
      const instanceSeed = index === 0 ? seed : seed + ':instance:' + index;
      const pose = random('pose:Cwm:' + instanceSeed);
      pose();
      const size = 1.7 * iconScale('family','Cwm') * (0.96 + pose()*0.08);
      // 47 is the largest ellipse semiaxis; radial distortion is <= 5.5%.
      return (47*1.055 + .03)*size;
    });
    // Non-scaling outlines are 2 CSS pixels; reserve 2 more pixels of
    // visible clearance, with a minimum of 12 plate units.
    const gap = Math.max(12, 4*800/Math.max(1,viewportWidth));
    let factor=1;
    for(let i=0;i<instances.length;i++) for(let j=i+1;j<instances.length;j++){
      const a=instances[i],b=instances[j];
      const distance=Math.hypot(fmt(a.x)-fmt(b.x),fmt(a.y)-fmt(b.y));
      const extent=(a.scale+.005)*radii[i]+(b.scale+.005)*radii[j];
      factor=Math.min(factor,Math.max(0,(distance-gap)/extent));
    }
    return instances.map(p=>({...p,scale:Math.floor(p.scale*factor*100)/100}));
  }
  // Non-scaling strokes are measured in displayed CSS pixels, even through
  // viewBox, body, mesh, and instance transforms. Apply to raw SVG primitives
  // as well as helper-generated paths so no motif bypasses the floor.
  function readableStrokes(svg, category, thumbnail = false) {
    // Preserve proportional clearance in fine motifs as they scale,
    // including the space between Giggle's eyebrows and eyes.
    if (category === 'suffix' && /data-trait="(?:Fizzle|Flitter|Giggle)"/.test(svg)) return svg;
    const fineSuffix = category === 'suffix' &&
      /data-trait="(?:Bouncer|Crackle|Hiccup)"/.test(svg);
    const boldSuffix = category === 'suffix' && svg.includes('data-trait="Bumble"');
    const lobber = category === 'suffix' && svg.includes('data-trait="Lobber"');
    const jingle = category === 'suffix' && svg.includes('data-trait="Jingle"');
    const doodle = category === 'suffix' && svg.includes('data-trait="Doodle"');
    const puffin = category === 'suffix' && svg.includes('data-trait="Puffin"');
    const thinDrawnSuffix = category === 'suffix' && /data-trait="(?:Snicker|Uproar|Vizzle|Whisper)"/.test(svg);
    const finalDrawnSuffix = category === 'suffix' && /data-trait="(?:Tizzy|Wobble)"/.test(svg);
    const nuzzle = category === 'suffix' && svg.includes('data-trait="Nuzzle"');
    const razzle = category === 'suffix' && svg.includes('data-trait="Razzle"');
    const quibble = category === 'suffix' && svg.includes('data-trait="Quibble"');
    const finalFamily = category === 'family' &&
      /data-trait="(?:Hollow|Murmur|Rhyme|Tizzy|Myrrh|Quark|Velour|Skald|Umber|Wrack)"/.test(svg);
    const weightedStroke = finalFamily && !/data-trait="(?:Hollow|Umber|Wrack)"/.test(svg);
    return svg.replace(
      /<(path|circle|ellipse|rect|line|polyline|polygon)\b[^>]*\/?>/g,
      (element) => {
        const stroke = element.match(/\bstroke="([^"]+)"/);
        if (!stroke || stroke[1] === 'none') return element;
        const width = Number(element.match(/\bstroke-width="([^"]+)"/)?.[1] ?? 1);
        const filled = /\bfill="(?!none")[^"]+"/.test(element);
        // Fine crosshatching is part of Aether's silhouette even in icons.
        const hairline = category === 'family' && width === 0.8 && svg.includes('data-trait="Aether"');
        if (thumbnail && !filled && width < 2 && !hairline && !fineSuffix && !jingle && !puffin) return '';
        const weight = jingle ? (thumbnail ? 0.72 : 1.05)
          : lobber ? fmt(thumbnail ? width * 0.27 : width * 0.55)
          : puffin ? fmt(thumbnail ? 0.65 : width * 0.62)
          : thinDrawnSuffix ? fmt(thumbnail ? Math.max(0.38, width * 0.16) : width * 0.32)
          : finalDrawnSuffix ? fmt(thumbnail ? Math.max(.7,width*.24) : width*.52)
          : nuzzle ? fmt(width * (thumbnail ? 0.14 : 0.30))
          : razzle ? fmt(thumbnail ? Math.max(0.48, width * 0.18) : width * 0.32)
          : quibble ? fmt(thumbnail ? Math.max(0.75, width * 0.23) : width * 0.48)
          : doodle ? fmt(thumbnail ? width * 0.075 : width * 0.14)
          : boldSuffix ? fmt(thumbnail ? width * 0.27 : width * 0.52)
          : fineSuffix ? fmt(thumbnail ? Math.max(0.65, width * 0.41) : Math.max(1, width * 0.65))
          : category === 'family' && svg.includes('data-trait="Cinder"') ? (thumbnail ? width * 0.8 : width) : hairline ? (thumbnail ? 0.55 : 0.9) : finalFamily
          ? (thumbnail ? 0.92 : weightedStroke ? Math.min(3, width * 0.65) : width >= 4 ? 2.2 : 1.75)
          : thumbnail ? 1
          : category === 'prefix'
            ? Math.max(1.15, Math.min(width, 3))
            : category === 'suffix'
              ? 1.5
              : width >= 4
                ? 2.5
                : 2;
        element = element.replace(/\s(?:stroke-width|vector-effect)="[^"]*"/g, '');
        if (category === 'suffix')
          element = element.replace(
            /\bopacity="([\d.]+)"/g,
            (_, opacity) => `opacity="${Math.max(0.85, Number(opacity))}"`,
          );
        return element.replace(
          /\/?>$/,
          (end) => ` stroke-width="${weight}" vector-effect="non-scaling-stroke"${end}`,
        );
      },
    );
  }
  // Keep the outer ring clear of the seeded crop while preserving relative
  // specimen spacing. Each disk encloses a body or a single suffix glyph.
  function fitPlate(perimeter, disks) {
    let fit = 1;
    for (const [x, y] of perimeter) {
      const radius = Math.hypot(x, y);
      const ux = x / radius, uy = y / radius;
      for (const [cx, cy, extent] of disks) {
        const lateral = Math.abs(cx * uy - cy * ux);
        const paddedExtent = extent + 6;
        if (lateral >= paddedExtent) continue;
        const reach = cx * ux + cy * uy + Math.sqrt(paddedExtent ** 2 - lateral ** 2);
        if (reach > radius) fit = Math.min(fit, radius / reach);
      }
    }
    return fit;
  }
  function rippleBoundary(seed, instances) {
    const rng = random('ripple-wall-pose:' + seed);
    const ring = instances.length >= 7 ? instances.slice(1) : instances;
    const i = Math.floor(rng()*ring.length);
    let angle = rng()*360;
    if (ring.length > 1) {
      const a = ring[i], b = ring[(i+1)%ring.length];
      angle = Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+90;
      const [nx,ny] = polar(angle,1);
      if ((a.x+b.x-800)*nx+(a.y+b.y-800)*ny > 0) angle += 180;
    }
    const normal = polar(angle,1);
    const nearest = Math.min(...instances.map(({x,y})=>(fmt(x)-400)*normal[0]+(fmt(y)-400)*normal[1]));
    const nominal = 1.7*iconScale('family','Ripple')*Math.min(...instances.map(({scale})=>scale));
    return { angle, normal, offset:nearest-nominal*12 };
  }
  // Recipe validation and final SVG composition.
  function render(recipe, catalog, options = {}) {
    const thumbnail = options.thumbnail === true;
    const { prefix, family, suffix } = recipe,
      seed = String(recipe.seed);
    for (const k of ['prefix', 'family', 'suffix'])
      if (!catalog[k].includes(recipe[k])) throw Error('Unknown ' + k);
    const { background: bg, colors: palette } = paletteFor(prefix, seed);
    const title = [prefix, suffix, family].join(' ');
    const measured = ['Wrack', 'Umber', 'Skald', 'Velour', 'Quark', 'Myrrh', 'Tizzy', 'Rhyme', 'Murmur', 'Hollow', 'Drizzle', 'Ember', 'Glimmer', 'Hyrax', 'Ibex', 'Jowl', 'Jumble', 'Kindle', 'Oxbow', 'Pollen', 'Pulse', 'Pylon', 'Quiver', 'Ripple', 'Tangle', 'Voxel', 'Wobble', 'Xebec', 'Zephyr', 'Zymic'].includes(family);
    const crop = cropGeometry(seed, measured);
    const disks = [];
    const layout = instanceLayout(seed);
    const instances = family === 'Cwm'
      ? fitCwmInstances(layout,seed,options.viewportWidth ?? (thumbnail ? 96 : 320))
      : layout;
    const boundary = family === 'Ripple' && rippleReflects(seed) ? rippleBoundary(seed,instances) : null;
    const crowded = instances.length >= 7;
    const wheels = [];
    const chainRoll = random('chain:' + seed)();
    const chainMode = chainRoll < 0.55 ? 'bare' : instances.length === 2 ? 'pair' : 'exit';
    // A paired drive has a common pitch. Choose an even tooth count for
    // opposite tangencies and fit a whole number of links between centers.
    let pair = null;
    if (family === 'Sprocket' && chainMode === 'pair') {
      const [a,b]=instances;
      const dx=fmt(b.x)-fmt(a.x), dy=fmt(b.y)-fmt(a.y);
      const distance=Math.hypot(dx,dy);
      const teeth=8+2*Math.floor(random('paired-teeth:'+seed)()*5);
      const chord=2*Math.sin(Math.PI/teeth);
      const nominal=39*1.7*iconScale('family',family)*(a.scale+b.scale)/2;
      const links=Math.max(Math.ceil(2.9/chord),Math.round(distance/(nominal*chord)));
      pair={ teeth, radius:distance/(links*chord),
        axis:Math.atan2(dy,dx)*180/Math.PI+90-180/teeth };
    }
    const specimens = instances
      .map((instance, index) => {
        const instanceSeed = index === 0 ? seed : seed + ':instance:' + index;
        let drive=null;
        if (pair) {
          const [x,y]=polar(pair.axis,1);
          const mirror=mirrorFor(instanceSeed,'family',family,0);
          drive={ teeth:pair.teeth, size:pair.radius/(39*fmt(instance.scale)),
            phase:Math.atan2(y*mirror.y,x*mirror.x)*180/Math.PI };
        }
        if (family === 'Ripple') drive = { rippleBoundary:boundary, instance };
        if (family === 'Cinder') drive = { instanceScale: fmt(instance.scale), viewportWidth: options.viewportWidth ?? (thumbnail ? 96 : 320) };
        // Each specimen independently selects a primary prefix color and hue.
        // Rotate the palette roles together so a specimen's parts remain coherent.
        const specimenColors = paletteFor(prefix, instanceSeed).colors;
        const colorRng = random('specimen-color:v1:' + prefix + ':' + instanceSeed);
        const colorIndex = Math.floor(colorRng() * specimenColors.length);
        const specimenPalette = specimenColors.slice(colorIndex).concat(specimenColors.slice(0, colorIndex));
        const application = familyLayer(family, instanceSeed, specimenPalette, drive, prefix);
        const scale = instance.scale;
        let glyphBounds;
        if (measured) {
          const { x, y } = boundary ? { x:1, y:1 } : mirrorFor(instanceSeed, 'family', family, 0);
          const mirrorY = ['Hyrax', 'Jowl', 'Jumble', 'Kindle', 'Pylon', 'Quiver', 'Myrrh', 'Skald', 'Umber', 'Wrack', 'Wobble', 'Xebec', 'Zymic', 'Zephyr'].includes(family) ? 1 : y;
          const factor = fmt(scale) * application.size;
          const cx = fmt(instance.x) - 400, cy = fmt(instance.y) - 400;
          disks.push([cx, cy, 52 * factor]);
          glyphBounds = (u, v, radius) =>
            disks.push([cx + u * x * factor, cy + v * mirrorY * factor, radius * factor]);
        }
        if (family === 'Sprocket') {
          const mirror=mirrorFor(instanceSeed,'family',family,0);
          const [x,y]=application.attachments[0].point;
          wheels.push({
            x:fmt(instance.x), y:fmt(instance.y), radius:39*fmt(scale)*application.size,
            step:360/application.attachments.length,
            phase:Math.atan2(y*mirror.y,x*mirror.x)*180/Math.PI,
          });
        }
        const transform = `translate(${fmt(instance.x)} ${fmt(instance.y)}) scale(${fmt(scale)}) translate(-400 -400)`;
        const adornments = suffixLayer(
          suffix, instanceSeed, specimenPalette, application, Number(fmt(scale)), crowded, glyphBounds,
        );
        return `<g data-instance="${index}" transform="${transform}">${readableStrokes(application.svg, 'family', thumbnail)}${readableStrokes(adornments, 'suffix', thumbnail)}</g>`;
      })
      .join('');
    let surface = '';
    if (boundary) {
      const [nx,ny] = boundary.normal;
      const x = 400+nx*boundary.offset, y = 400+ny*boundary.offset;
      const from = svgPoint([x-ny*850,y+nx*850]), to = svgPoint([x+ny*850,y-nx*850]);
      surface = readableStrokes(`<path data-ripple-boundary="shared" d="M${from}L${to}" fill="none" stroke="${palette[1]}" stroke-width="3" opacity="0.77"/>`,
        'family',thumbnail);
    }
    const fit = measured ? fitPlate(crop.perimeter, disks) : 1;
    const specimenArt = fit < 1
      ? `<g data-plate-fit="${fit}" transform="translate(400 400) scale(${fit}) translate(-400 -400)">${surface}${specimens}</g>`
      : surface+specimens;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 800 800"><title>${esc(title)}</title><desc>Funfection Art Lab. Semantic recipe version 7. Seed: ${esc(seed)}. ${esc(traits.prefixes[prefix][3])}; ${esc(traits.suffixes[suffix][3])}; ${esc(traits.families[family][4])}.</desc><defs><clipPath id="art-crop"><path d="${crop.path}"/></clipPath></defs><g clip-path="url(#art-crop)"><rect width="800" height="800" fill="${bg}"/>${thumbnail ? '' : readableStrokes(textureLayer(prefix, seed, palette), 'prefix')}${specimenArt}${wheels.length ? readableStrokes(sprocketChain(wheels, chainMode, palette, prefix), 'family', thumbnail) : ''}</g></svg>`;
  }
  root.FunfectionArt = {
    render,
    hash,
    traits,
    familyApplication: familyLayer,
    jumbleGeometry,
    readableStrokes,
    adornmentPlacements,
    suffixAttachmentProfile,
    suffixAttachmentDistribution,
    instanceLayout,
    countScale,
    suffixGlyphRadius,
    paletteFor,
    rotateHue,
    cropPath,
    cropParameters,
    iconScale,
    config,
    mirroringParameters,
    mirrorFor,
  };
  if (typeof module !== 'undefined') module.exports = root.FunfectionArt;
})(globalThis);
