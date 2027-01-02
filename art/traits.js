/* Explicit art interpretations of Funfection names. Never derive traits from enum order. */
(function (root) {
  'use strict';
  // Prefix: [background, space-separated palette, texture kind, description].
  const prefixes = {
    Neon: ['#070b20', '#00f5ff #ff35d3 #a0ff36', 'glow', 'Fluorescent outlined rings with soft outer glows on a dark field'],
    Velvet: ['#160d28', '#c281df #e0a0bd #9787ce', 'nap', 'Soft clusters of curved parallel fibers in violet and pink on dark purple'],
    Wild: ['#f7fff7', '#13834b #e84065 #e5b62c', 'splatter', 'Organic splashes of green, pink and gold with scattered satellite droplets'],
    Lucky: ['#f7fff5', '#16834a #74bb45 #c69c24', 'clover', 'Four-leaf clovers with short stems in green and gold'],
    Static: ['#f3f5f7', '#65798d #798b9b #8c9aa7', 'noise', 'Dense scattered rectangular interference marks in cool gray and slate'],
    Sunny: ['#ffffff', '#ffbf00 #ff7619 #ffdf55', 'rays', 'Eight-rayed sunbursts in bright yellow and orange'],
    Amber: ['#fff9ec', '#ce750d #e9a52b #8f471d', 'resin', 'Translucent amber-toned resin shapes with small inclusions'],
    Brisk: ['#f6fcff', '#1988ae #5acde0 #25416d', 'speed', 'Crisp blue and teal directional strokes'],
    Curly: ['#fffaff', '#9144b8 #e064a1 #335eba', 'curls', 'Decorative curling tendrils in purple, pink and blue'],
    Dizzy: ['#ffffff', '#7e47d9 #e8568c #24a8bb', 'spiral', 'Scattered compact spirals in purple, pink and teal'],
    Electric: ['#070c21', '#26e9ff #c9ff00 #805cff', 'lightning', 'Solid jagged lightning bolts in bright cyan, lime and violet on a dark field'],
    Frosty: ['#f9fdff', '#90cfee #458fb8 #c4e7f6', 'frost', 'Six-armed branching frost crystals in pale icy blues'],
    Golden: ['#fffcf1', '#c89719 #f4d660 #927014', 'foil', 'Angular gold-leaf fragments in warm metallic tones'],
    Hazy: ['#f6f8ff', '#9aa9cc #b2a1c7 #a2c5cc', 'haze', 'Soft overlapping translucent discs in muted lavender and blue-gray'],
    Icy: ['#f7fdff', '#92e4f4 #3a9fce #c4f3ff', 'facets', 'Translucent elongated diamond facets with central seams in icy blues'],
    Jazzy: ['#121326', '#ec4294 #efb328 #37c9c3', 'rhythm', 'Paired bars and dots in bright pink, gold and teal on a dark field'],
    Keen: ['#ffffff', '#12505c #39ad9a #142638', 'edge', 'Sharp filled triangular slashes in dark teal and blue'],
    Lunar: ['#080f29', '#b9c6e4 #6b7fb4 #e1e7ff', 'craters', 'Shaded crater discs with pale upper rims on a dark blue field'],
    Misty: ['#f2f7fa', '#a5bbc8 #7793a5 #c5d6df', 'mist', 'Broad translucent curved horizontal veils in blue-gray'],
    Nimble: ['#fbffff', '#0a9c9a #64c454 #426ed0', 'skip', 'Short directional strokes accompanied by small dots in teal, green and blue'],
    Odd: ['#fffaff', '#8246a8 #c7b733 #ed6b45', 'odd', 'A mixture of spirals, off-center circles and line-and-dot marks'],
    Prickly: ['#fffdf8', '#447d47 #94ae40 #b87b34', 'needles', 'Sharp open needle-like angular strokes in green and brown'],
    Quaint: ['#ffffff', '#6d87a4 #b2739e #60a49b', 'stitch', 'Fine diagonal cross-stitches in muted blue, mauve and teal'],
    Rusty: ['#fcfcfc', '#a54a30 #c97743 #765342', 'rust', 'Clusters of tiny oxide-colored pits and speckles'],
    Spicy: ['#fffafa', '#d42c24 #f07629 #84144c', 'pepper', 'Angular filled pepper flakes in red, orange and burgundy'],
    Twinkly: ['#09152d', '#cbeaff #fff5ba #a893ff', 'stars', 'Four-point star glints in pale blue, cream and violet on a dark field'],
    Ultra: ['#0c0927', '#7735f0 #f63aca #27d7f4', 'halo', 'Concentric thin rings and broad translucent halos in violet, pink and cyan'],
    Vivid: ['#ffffff', '#ee245b #1466e3 #00b784', 'confetti', 'Scattered rectangular confetti in strong red, blue and green'],
    Whimsy: ['#fbfaff', '#b17ce7 #e579b1 #72bcc5', 'whimsy', 'Playful outlined heart doodles in pastel purple, pink and teal'],
    Xeno: ['#080f20', '#96ef30 #20c8c0 #c34fdb', 'cells', 'Outlined alien cells with offset inner discs and membrane buds'],
    Young: ['#ffffff', '#79c95e #f9a4c6 #6bc9df', 'sprouts', 'Small two-leaf sprouts in fresh green, pink and blue'],
    Zesty: ['#ffffff', '#e6d720 #67bd2c #f29619', 'zest', 'Open citrus-peel curls in yellow, green and orange'],
    Awkward: ['#fcfcff', '#8b79ae #c89c55 #5b9f9c', 'elbows', 'Uneven right-angle bends in muted purple, gold and teal'],
    Breezy: ['#f9fdff', '#67b9d4 #a1d9d7 #4d90ae', 'wind', 'Long horizontal air strokes curling at their ends in light blues'],
    Crux: ['#ffffff', '#933f7b #e15b48 #345689', 'cross', 'Bold diagonal crosses in purple, red and blue'],
    Dapple: ['#ffffff', '#719c63 #b4c47b #487c83', 'spots', 'Paired overlapping translucent color spots in green and teal'],
    Ebon: ['#060a12', '#6284ac #8a9db5 #c2d1e5', 'grain', 'Parallel slanted grain strokes in cool blue-gray on a near-black field'],
    Fuzzy: ['#fcfbff', '#a97bc1 #70a9c1 #d58baf', 'fur', 'Fans of short irregular curved fibers in soft purple, blue and pink'],
    Gawky: ['#ffffff', '#70a748 #b56094 #d39635', 'stilts', 'Tall angular zigzag limbs in green, mauve and ochre'],
    Hushed: ['#fbfcff', '#96a4bc #bab1ce #9ebbb5', 'quiet', 'Sparse soft dots and segmented dashes that fade along their length'],
    Inky: ['#ffffff', '#10263f #253f62 #4d6389', 'ink', 'Dark blue ink pools with tiny satellite droplets'],
    Jaunty: ['#ffffff', '#e54575 #257bab #e4b22c', 'ticks', 'Upward-slanting strokes in pink, blue and gold'],
    Knobby: ['#fbfcff', '#547f9e #9c75a6 #79a787', 'knots', 'Outlined rings with solid central knobs in muted blue, purple and green'],
    Lopsided: ['#ffffff', '#c75a83 #6092b8 #a4ae41', 'lean', 'Unequal pairs of outlined rings and small filled discs'],
    Murky: ['#101d25', '#658f7b #8293aa #a79d70', 'murk', 'Broad translucent irregular pools in muted green, slate and olive on a dark field'],
    Nubby: ['#ffffff', '#9c8abe #77b6a3 #c391aa', 'nubs', 'Paired small rounded bumps in pastel purple, green and pink'],
    Ochre: ['#ffffff', '#bb8523 #dbad47 #896025', 'pigment', 'Clusters of small rectangular earthy pigment granules'],
    Pithy: ['#ffffff', '#35475e #a1b13c #cd694c', 'pith', 'Short economical straight dashes in slate, green and rust'],
    Quirky: ['#ffffff', '#bf4794 #3fa5a1 #d2ac37', 'quirks', 'Curved hooks ending near small solid dots'],
    Ragged: ['#ffffff', '#6a799b #b76274 #82964b', 'rips', 'Filled jagged fragments with torn-looking edges'],
    Sylvan: ['#fafffb', '#2e784c #79a74b #428b83', 'leaves', 'Curved woodland leaf silhouettes in greens and teal'],
    Thorny: ['#ffffff', '#386c53 #7d9845 #9b5269', 'thorns', 'Filled curved triangular thorns in green and muted red'],
    Uneven: ['#ffffff', '#557fb1 #ae5f98 #6da383', 'steps', 'Angular stair-step strokes with unequal segments'],
    Vortex: ['#0c1429', '#5e8ee5 #a466de #3fc6cc', 'vortex', 'Three-armed swirling pinwheels in blue, violet and cyan on a dark field'],
    Wonky: ['#ffffff', '#c96e45 #6a6db0 #68a083', 'bent', 'Asymmetric outlined bent polygons in rust, violet and teal'],
    Xylic: ['#ffffff', '#8a663e #b79058 #5f7446', 'wood', 'Parallel bowed wood-grain contours in earthy brown and green'],
    Yappy: ['#ffffff', '#d85281 #f0b43d #457fbc', 'yap', 'Clusters of short radiating speech-like ticks'],
    Zonal: ['#ffffff', '#286d9b #679cbd #8c6ac4', 'zones', 'Nested translucent discs and outlined rings in blue and violet'],
  };
  // kind, count, scale, extra parameter, description
  // Family: [motif kind, count, scale, motif parameter, description].
  const families = {
    Spark: ['spark', 19, 20, 6, 'A crosshatched center framed by separate curved strokes with gaps at their tips'],
    Echo: ['echo', 9, 29, 0, 'A filled silhouette with lighter overlapping copies trailing behind it'],
    Mirth: ['face', 12, 30, 0, 'A filled crescent smile following the inside edge of a rounded body'],
    Glitch: ['glitch', 28, 33, 0, 'A solid shield with displaced strips, a circle with rigid extensions or a pixel cluster'],
    Bloom: ['flower', 7, 74, 8, 'A flower with bright rounded petals, a second layer of rounded or pointed petals and one or two centers'],
    Pulse: ['pulse', 7, 40, 0, 'A seeded waveform with end bars or a straight baseline and an occasional marked extremum'],
    Aether: ['ribbon', 9, 75, 0, 'A broken perimeter of ticks and hooks around fine crossed lines or two swashes'],
    Bramble: ['branch', 7, 90, 1, 'A squat stalk crowned by squiggly branching filaments'],
    Cinder: ['ember', 36, 16, 1, 'An angular charred fragment with a dim core, branching cracks and scattered sparks'],
    Drizzle: ['rain', 48, 24, 0, 'An open field of staggered rain marks, from short and long streaks to narrow outlined droplets'],
    Ember: ['ember', 21, 28, 0, 'A softly outlined shell around one lobed nucleus, sometimes joined by paired strands'],
    Fable: ['book', 6, 65, 0, 'A blackboard-bold letter from A to Z with doubled strokes and optional curls'],
    Glimmer: ['glint', 28, 16, 4, 'Four narrow rays with mixed parallel strokes, uneven tip hooks, valley sweeps, dots and dashes'],
    Hollow: ['hollow', 9, 52, 0, 'An incomplete or overlapping rounded outline with turning tips and sparse dots and dashes'],
    Icicle: ['icicle', 15, 70, 0, 'A smooth narrow fork, staggered bolt or cluster of frozen prongs'],
    Jumble: ['jumble', 25, 35, 0, 'A changing mix of shapes in overlapping clusters, mixed groups or a loose row beside a larger form'],
    Kindle: ['flame', 12, 43, 0, 'Two overlapping flames with offset tips and a small crescent in the front flame'],
    Lattice: ['lattice', 12, 26, 0, 'Open woven strips or two crossing fields of oblique lines'],
    Murmur: ['murmur', 16, 40, 0, 'A partially open lip line with one or two enclosed gaps and short outer contours'],
    Nimbus: ['cloud', 7, 64, 0, 'Overlapping cloud masses with a shared outline and soft interior edges'],
    Oracle: ['eye', 5, 76, 0, 'A filled eye with a small pupil under a long sweeping lid'],
    Pollen: ['pollen', 29, 16, 0, 'A rounded grain with uneven radial stalks, open cups and closed or detached tips'],
    Quiver: ['quiver', 18, 35, 0, 'A strapped case with a stitched upper hem and a fan of slender rods'],
    Ripple: ['ripple', 7, 45, 0, 'Curved wavefronts from one or two sources, with faint reflections off a boundary'],
    Sprocket: ['gear', 7, 58, 12, 'A toothed wheel with a central axis, sometimes with a ring of holes or a chain'],
    Tangle: ['tangle', 11, 75, 0, 'Loose wandering strands attached to one or two small knots'],
    Umber: ['strata', 12, 48, 0, 'Layers of scribbled color with staggered turns and dithered strokes where neighboring bands meet'],
    Velour: ['tuft', 20, 33, 0, 'A rounded, pointed or curved coat with clustered bristles and short interior marks'],
    Wobble: ['blob', 9, 31, 5, 'A tilted rounded cylinder or tapered body with an oval rim and detached motion strokes'],
    Xyloid: ['wood', 8, 55, 0, 'A tree with a lobed or angular canopy, visible branches and exposed roots'],
    Yonder: ['horizon', 5, 85, 0, 'A distant skyline, disc or mountain range with a highway or winding trail'],
    Zephyr: ['wind', 13, 31, 0, 'Three closely spaced wind strokes with staggered open curls of independent radii'],
    Axon: ['neuron', 6, 68, 0, 'A directional or radial neuron with tapered arms, or two separate bulbs joined by one spark across a gap'],
    Byway: ['road', 7, 60, 0, 'A broad forked winding path with a fine central trace'],
    Cwm: ['valley', 6, 73, 0, 'A jagged mountain bowl with curved valley contours and a small basin'],
    Djin: ['spirit', 6, 70, 0, 'A translucent rounded spirit with two eyes and a curling smoke-like tail'],
    Eddy: ['eddy', 8, 53, 0, 'A flowing spiral with a trailing stroke and optional surrounding contours'],
    Fjord: ['fjord', 6, 80, 0, 'A single curved bank or two uneven banks framing a pale winding channel'],
    Gyoza: ['dumpling', 9, 49, 7, 'A crimped dumpling with a curved seam just inside its folded edge'],
    Hyrax: ['hyrax', 8, 43, 0, 'A single-eyed head in squat, tall or tilted profile, with a curved mouth and one tooth'],
    Ibex: ['ibex', 6, 56, 0, 'One tapering horn with a ragged root and curved ridges, from long to tightly hooked'],
    Jowl: ['jowl', 8, 50, 0, 'Two rounded side lobes flow tangentially into upright stems above a separate central arch'],
    Krait: ['snake', 5, 82, 9, 'A tapered snake that curves or coils, sometimes striped or spotted'],
    Lyric: ['notes', 13, 35, 0, 'A rounded base with a fan of sweeping lines ending in small particles'],
    Myrrh: ['resin', 17, 28, 0, 'A tall, squat or shallow vessel with a substantial dotted shape emerging through its curved rim'],
    Nexus: ['network', 17, 15, 0, 'A double-contoured hub with two to four spokes ending in filled nodes'],
    Oxbow: ['oxbow', 6, 70, 0, 'An open meandering stroke with reversing bends and detached dashes that continue its curve'],
    Pylon: ['tower', 7, 60, 0, 'A tapered tower with a round apex node and an open halo facing its base'],
    Quark: ['atom', 6, 55, 3, 'Two or three rough elliptical orbits around an unmarked common center, with particles attached to their rims'],
    Rhyme: ['pairs', 9, 28, 0, 'Mirrored arcs or open-center loops joined by a solid, dashed or gently wavy line'],
    Skald: ['harp', 5, 69, 7, 'A helmet with horns, crown lobes or three stubby crown studs, paired with a pointed flap, ear guards or a plain rim'],
    Tizzy: ['burst', 18, 36, 11, 'A non-crossing scribble over a rounded scribble-shaped wash, with occasional strokes beyond the wash'],
    Uvula: ['uvula', 8, 47, 0, 'An open mouth with an inward projection and occasional rows of teeth along part of the rim'],
    Voxel: ['cube', 17, 31, 0, 'A projected block with shaded faces, face markings or dashed hidden edges'],
    Wrack: ['wreck', 16, 42, 0, 'Broken masonry with chipped faces, cracks and irregular rubble around a wall remnant, fallen column or shattered arch'],
    Xebec: ['ship', 5, 31, 3, 'A shallow curved hull with two or three masts bearing independently varied triangular or quadrilateral sails'],
    Yolk: ['yolk', 8, 47, 0, 'An irregular egg with a rounded yolk, occasionally a close pair'],
    Zymic: ['ferment', 16, 27, 0, 'Two or three irregular clustered cells with detached, diminishing, laterally staggered rising bubbles'],
  };
  // Suffix: [gesture kind, count, scale, description].
  const suffixes = {
    Sneezle: ['sneeze', 8, 36, 'Scattered droplets with irregular outward motion strokes'],
    Wiggle: ['wave', 10, 35, 'Loosely parallel nonintersecting undulating strokes'],
    Giggle: ['giggle', 9, 25, 'Playful dotted faces with variable mouths and eyebrows'],
    Whisper: ['whisper', 8, 43, 'Delicate whispering profiles and sparse breath marks'],
    Bouncer: ['bounce', 7, 40, 'Uneven outward arcs with sharp cusps along the virus surface'],
    Fizzle: ['fizzle', 14, 24, 'A thin trail with detached sparks and a depth gap where a loop crosses'],
    Bumble: ['bumble', 7, 36, 'A thick open sweep that curls back at its outer tip'],
    Crackle: ['crack', 12, 31, 'A thin fracture with unequal branches and occasional secondary forks'],
    Doodle: ['doodle', 10, 35, 'A bold open scribble with elongated loops, deep lobes, or tight switchbacks'],
    Flitter: ['flutter', 11, 26, 'Detached hooked curves that alternate sides as they rise'],
    Glimpse: ['glimpse', 7, 30, 'A near-straight mark with separate bowed strokes above and alongside'],
    Hiccup: ['hiccup', 10, 22, 'Tight bursts of inward-pointing corners with one to three dots'],
    Jingle: ['bell', 8, 24, 'A swinging outlined ribbon with two or three detached rounded faces'],
    Kabloo: ['explosion', 4, 64, 'Two overlapping irregular bursts with detached debris dots'],
    Lobber: ['lob', 6, 57, 'A hollow thick-outlined projectile with two or three thin curved trails'],
    Mizzle: ['mizzle', 26, 13, 'Two or three gently meandering drifting strokes with scattered particles'],
    Nuzzle: ['nuzzle', 8, 24, 'A continuous curved stroke with one inward loop and a short tail'],
    Puffin: ['puffin', 6, 28, 'An open irregular cloud with diverging interior motion strokes'],
    Quibble: ['quibble', 8, 26, 'Two opposing open V strokes with detached accents in the central gap'],
    Razzle: ['razzle', 14, 25, 'An irregular open starburst with a contrasting inward ray and two detached dots'],
    Snicker: ['snicker', 8, 25, 'A compact uneven zigzag mouth with raised ends and two detached outward-facing dots'],
    Tizzy: ['tizzy', 12, 30, 'One radial erratic stroke with a narrow inward end and broader outward oscillations'],
    Uproar: ['uproar', 6, 43, 'A filled irregular three-lobed shape with contrasting dots and outward-only zigzags'],
    Vizzle: ['vizzle', 10, 32, 'A tangential wavy boundary with outward detached emission strokes and dots'],
    Wobble: ['wobble', 9, 31, 'Two to four staggered parallel single-bend strokes with sparse detached end dots'],
    Xizzle: ['xizzle', 11, 24, 'Two to four small crossed strokes with a satellite dot'],
    Yapper: ['yapper', 10, 24, 'Two to four open angular mouth-like marks'],
    Zinger: ['zinger', 8, 43, 'A long filled pointed streak with an angular notched tail'],
    Babble: ['babble', 9, 30, 'Two to four clustered round speech bubbles with short tails'],
    Chirp: ['chirp', 12, 19, 'Two offset upward-curving sound strokes'],
    Doink: ['doink', 8, 29, 'An oval impact ring with a rising bent spring and a short baseline'],
    Flump: ['flump', 6, 42, 'A flattened translucent puff with three to five scallops and an underline'],
    Grizzle: ['grizzle', 12, 27, 'A rough tuft of irregular short rising scratch strokes'],
    Honk: ['honk', 7, 36, 'A flared horn with expanding curved sound arcs'],
    Jounce: ['jounce', 8, 34, 'Three to five springy curved hops above a baseline'],
    Klaxon: ['klaxon', 5, 49, 'An angular siren housing above a base with radiating warning strokes'],
    Lurk: ['lurk', 6, 28, 'Two slanted eye marks within a faint rounded shadow'],
    Mump: ['mump', 9, 25, 'Three to five overlapping translucent rounded bumps'],
    Nerp: ['nerp', 8, 25, 'A crooked question-mark hook with a separate dot'],
    Plonk: ['plonk', 7, 34, 'A solid ball resting on a thick impact bar with short side rays'],
    Quonk: ['quonk', 7, 32, 'A flattened outlined ellipse with an angular tail'],
    Rumpus: ['rumpus', 10, 34, 'A cluster of energetic curved scribbles with a small central starburst'],
    Skitter: ['skitter', 15, 19, 'Three to six staggered angular jointed track marks'],
    Thunk: ['thunk', 6, 38, 'A translucent rectangular block over a heavy impact bar with side shock strokes'],
    Unzip: ['zipper', 6, 46, 'Two diverging zipper rails with paired rectangular teeth and a variable opening'],
    Vroom: ['vroom', 7, 54, 'Two to four staggered curved speed trails ending near a forward chevron'],
    Whomp: ['whomp', 5, 53, 'A broad translucent scalloped impact cloud with three outward rays'],
    Xyzzle: ['xyzzle', 9, 27, 'Two opposing interlocking angular zigzag strokes'],
    Yowl: ['yowl', 6, 47, 'Two to four parallel long undulating call strokes'],
    Zonk: ['zonk', 7, 30, 'Two or three stepped angular Z marks of varying size'],
  };
  // Family-local SVG landmarks: bounds radius, adornment radius, and
  // [x, y, outward angle] on the actual motif. The shared body transform
  // carries these landmarks through rotation, reflection, and scaling.
  const adornments = {
    Spark: {
      bodyRadius: 60,
      suffixRadius: 16,
      points: [
        [-39, -23, -150],
        [39, 23, 30],
      ],
    },
    Echo: {
      bodyRadius: 70,
      suffixRadius: 17,
      points: [
        [-38, 0, 180],
        [58, 0, 0],
      ],
    },
    Mirth: {
      bodyRadius: 45,
      suffixRadius: 14,
      points: [
        [-38, 5, 180],
        [38, 5, 0],
      ],
    },
    Glitch: {
      bodyRadius: 65,
      suffixRadius: 13,
      points: [
        [-42, -32, -150],
        [45, 26, 30],
      ],
    },
    Bloom: {
      bodyRadius: 65,
      suffixRadius: 16,
      points: [
        [-50, 0, 180],
        [50, 0, 0],
        [0, -50, -90],
      ],
    },
    Pulse: {
      bodyRadius: 65,
      suffixRadius: 15,
      points: [
        [-54, 0, 180],
        [54, 0, 0],
      ],
    },
    Aether: {
      bodyRadius: 70,
      suffixRadius: 14,
      points: [
        [-58, 18, 165],
        [58, -18, -15],
      ],
    },
    Bramble: {
      bodyRadius: 75,
      suffixRadius: 17,
      points: [
        [-50, 48, 135],
        [40, -50, -45],
      ],
    },
    Cinder: {
      bodyRadius: 48,
      suffixRadius: 13,
      points: [
        [-35, 5, 180],
        [30, -8, 0],
      ],
    },
    Drizzle: {
      bodyRadius: 48,
      suffixRadius: 12,
      points: [
        [0, -40, -80],
        [-13, 34, 100],
      ],
    },
    Ember: {
      bodyRadius: 65,
      suffixRadius: 14,
      points: [
        [-35, 5, 180],
        [30, -8, 0],
      ],
    },
    Fable: {
      bodyRadius: 60,
      suffixRadius: 14,
      points: [
        [-48, 3, 180],
        [48, 3, 0],
        [0, 42, 90],
      ],
    },
    Glimmer: {
      bodyRadius: 48,
      suffixRadius: 13,
      points: [
        [-40, 0, 180],
        [40, 0, 0],
      ],
    },
    Hollow: {
      bodyRadius: 60,
      suffixRadius: 16,
      points: [
        [-44, 0, 180],
        [45, 1, 0],
      ],
    },
    Icicle: {
      bodyRadius: 70,
      suffixRadius: 12,
      points: [
        [-20, -30, 180],
        [18, -30, 0],
        [0, 60, 90],
      ],
    },
    Jumble: {
      bodyRadius: 62,
      suffixRadius: 14,
      points: [
        [-35, -10, 180],
        [44, 32, 30],
      ],
    },
    Kindle: {
      bodyRadius: 65,
      suffixRadius: 15,
      points: [
        [-35, 15, 170],
        [35, 15, 10],
      ],
    },
    Lattice: {
      bodyRadius: 280,
      suffixRadius: 12,
      points: [
        [-1, 0, 180],
        [1, 0, 0],
      ],
    },
    Murmur: {
      bodyRadius: 55,
      suffixRadius: 13,
      points: [
        [-45, -10, 180],
        [45, -10, 0],
      ],
    },
    Nimbus: {
      bodyRadius: 75,
      suffixRadius: 16,
      points: [
        [-53, 8, 180],
        [54, 8, 0],
        [0, -40, -90],
      ],
    },
    Oracle: {
      bodyRadius: 65,
      suffixRadius: 14,
      points: [
        [-55, 0, 180],
        [55, 0, 0],
        [0, -60, -90],
      ],
    },
    Pollen: {
      bodyRadius: 45,
      suffixRadius: 12,
      points: [
        [-40, 0, 180],
        [40, 0, 0],
      ],
    },
    Quiver: {
      bodyRadius: 60,
      suffixRadius: 13,
      points: [
        [-35, 35, 150],
        [40, 35, 30],
      ],
    },
    Ripple: {
      bodyRadius: 70,
      suffixRadius: 14,
      points: [
        [-65, 0, 180],
        [65, 0, 0],
      ],
    },
    Sprocket: {
      bodyRadius: 55,
      suffixRadius: 14,
      points: [
        [-48, 0, 180],
        [48, 0, 0],
      ],
    },
    Tangle: {
      bodyRadius: 80,
      suffixRadius: 15,
      points: [
        [-50, 0, 180],
        [48, 10, 0],
      ],
    },
    Umber: {
      bodyRadius: 65,
      suffixRadius: 14,
      points: [
        [-55, 0, 180],
        [55, 0, 0],
      ],
    },
    Velour: {
      bodyRadius: 60,
      suffixRadius: 13,
      points: [
        [-42, -24, -150],
        [42, -24, -30],
      ],
    },
    Wobble: {
      bodyRadius: 55,
      suffixRadius: 16,
      points: [
        [-43, 0, 180],
        [43, 0, 0],
      ],
    },
    Xyloid: {
      bodyRadius: 80,
      suffixRadius: 15,
      points: [
        [-50, 0, 180],
        [54, 0, 0],
      ],
    },
    Yonder: {
      bodyRadius: 80,
      suffixRadius: 14,
      points: [
        [-70, 10, 180],
        [70, 10, 0],
      ],
    },
    Zephyr: {
      bodyRadius: 72,
      suffixRadius: 14,
      points: [
        [-60, 0, 180],
        [52, 0, 0],
      ],
    },
    Axon: {
      bodyRadius: 75,
      suffixRadius: 13,
      points: [
        [-53, -20, -160],
        [53, -20, -20],
      ],
    },
    Byway: {
      bodyRadius: 65,
      suffixRadius: 14,
      points: [
        [-55, 55, 135],
        [30, -50, -60],
        [55, -15, 0],
      ],
    },
    Cwm: {
      bodyRadius: 75,
      suffixRadius: 14,
      points: [
        [-65, -42, -145],
        [65, -42, -35],
      ],
    },
    Djin: {
      bodyRadius: 65,
      suffixRadius: 15,
      points: [
        [-35, -20, 180],
        [35, -15, 0],
        [30, 50, 60],
      ],
    },
    Eddy: {
      bodyRadius: 62,
      suffixRadius: 15,
      points: [
        [-48, 0, 180],
        [48, 0, 0],
      ],
    },
    Fjord: {
      bodyRadius: 65,
      suffixRadius: 14,
      points: [
        [-55, -55, -135],
        [55, -55, -45],
        [-20, 55, 120],
      ],
    },
    Gyoza: {
      bodyRadius: 60,
      suffixRadius: 15,
      points: [
        [-50, 5, 180],
        [50, 5, 0],
      ],
    },
    Hyrax: {
      bodyRadius: 65,
      suffixRadius: 14,
      points: [
        [-45, 0, 180],
        [45, 12, 0],
      ],
    },
    Ibex: {
      bodyRadius: 80,
      suffixRadius: 13,
      points: [
        [-42, -49, -135],
        [42, -49, -45],
        [0, 35, 90],
      ],
    },
    Jowl: {
      bodyRadius: 62,
      suffixRadius: 16,
      points: [
        [-45, 14, 180],
        [45, 14, 0],
      ],
    },
    Krait: {
      bodyRadius: 78,
      suffixRadius: 13,
      points: [
        [-60, 0, 180],
        [70, 0, 0],
      ],
    },
    Lyric: {
      bodyRadius: 58,
      suffixRadius: 13,
      points: [
        [-32, 25, 150],
        [28, -45, -45],
      ],
    },
    Myrrh: {
      bodyRadius: 58,
      suffixRadius: 15,
      points: [
        [-30, 0, 180],
        [32, 10, 0],
      ],
    },
    Nexus: {
      bodyRadius: 280,
      suffixRadius: 12,
      points: [
        [-1, 0, 180],
        [1, 0, 0],
      ],
    },
    Oxbow: {
      bodyRadius: 70,
      suffixRadius: 14,
      points: [
        [-40, 48, 125],
        [40, 48, 55],
      ],
    },
    Pylon: {
      bodyRadius: 65,
      suffixRadius: 14,
      points: [
        [-36, 55, 150],
        [36, 55, 30],
        [0, -55, -90],
      ],
    },
    Quark: {
      bodyRadius: 60,
      suffixRadius: 13,
      points: [
        [-50, 0, 180],
        [50, 0, 0],
      ],
    },
    Rhyme: {
      bodyRadius: 60,
      suffixRadius: 14,
      points: [
        [-44, 0, 180],
        [50, 0, 0],
      ],
    },
    Skald: {
      bodyRadius: 75,
      suffixRadius: 14,
      points: [
        [-40, -45, -135],
        [40, -25, -30],
        [-20, 50, 90],
      ],
    },
    Tizzy: {
      bodyRadius: 58,
      suffixRadius: 14,
      points: [
        [-46, 0, 180],
        [46, 0, 0],
      ],
    },
    Uvula: {
      bodyRadius: 60,
      suffixRadius: 13,
      points: [
        [-45, 30, 150],
        [45, 30, 30],
      ],
    },
    Voxel: {
      bodyRadius: 48,
      suffixRadius: 13,
      points: [
        [-35, 0, 180],
        [35, 0, 0],
        [0, -40, -90],
      ],
    },
    Wrack: {
      bodyRadius: 58,
      suffixRadius: 14,
      points: [
        [-45, -40, -135],
        [42, -32, -45],
        [22, 44, 60],
      ],
    },
    Xebec: {
      bodyRadius: 80,
      suffixRadius: 13,
      points: [
        [-62, 24, 180],
        [62, 24, 0],
        [0, -47, -90],
      ],
    },
    Yolk: {
      bodyRadius: 60,
      suffixRadius: 14,
      points: [
        [-50, -5, 180],
        [53, -4, 0],
      ],
    },
    Zymic: {
      bodyRadius: 80,
      suffixRadius: 13,
      points: [
        [-27, 0, 180],
        [39, -18, 0],
      ],
    },
  };
  root.FunfectionTraits = { prefixes, families, suffixes, adornments };
  if (typeof module !== 'undefined') module.exports = root.FunfectionTraits;
})(globalThis);
