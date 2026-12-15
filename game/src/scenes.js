// scenes.js — the six twin pictures hanging in the gallery.
//
// Each scene is data plus one drawing routine. The routine receives a
// Painter; on the twin panel (variant 1) `p.alt(id)` is true, and each
// difference is painted differently at exactly the spot its hit circle
// covers. Differences are listed first so their coordinates sit next to
// the code that paints them.
//
// Panel space is 740 x 640 for every picture.

function diff(id, x, y, r, label) {
  return { id, x, y, r, label };
}

// ---------------------------------------------------------------- harbour
function drawHarbour(p) {
  p.wash(0, 0, 740, 400, '#3d2c63', '#e88a5a'); // dusk sky
  p.glow(168, 252, 150, 'rgba(255,190,110,0.9)', 0.8);
  p.circ(168, 252, 52, '#ffd98a'); // low sun
  p.circ(168, 252, 44, '#ffe9b0');
  p.cloud(96, 84, 1.05, 'rgba(88,62,110,0.85)');
  p.cloud(430, 66, 0.85, 'rgba(96,68,116,0.8)');
  p.cloud(612, 118, 0.7, 'rgba(80,56,102,0.75)');
  p.cloud(300, 140, 0.6, 'rgba(240,160,120,0.55)');
  p.speckles(36, 10, 8, 720, 130, 'rgba(255,240,210,0.75)', 1.6);
  // gulls — one of them is missing from the twin
  p.gull(292, 104, 1, '#2e2447');
  if (!p.alt('gull')) p.gull(366, 78, 0.8, '#2e2447');
  p.gull(492, 128, 0.9, '#2e2447');
  p.gull(120, 168, 0.7, '#46345f');
  // far headland
  p.poly([[0, 372], [150, 306], [300, 348], [430, 322], [560, 368], [740, 344], [740, 400], [0, 400]], '#5a4370');
  // sea
  p.wash(0, 392, 740, 150, '#c96f5e', '#3c4a7d');
  for (let i = 0; i < 26; i++) {
    const y = 404 + p.rng() * 126;
    const x = p.rng() * 700;
    const w = 18 + p.rng() * 46;
    p.line(x, y, x + w, y, i % 3 ? 'rgba(255,205,150,0.5)' : 'rgba(160,190,235,0.45)', 3);
  }
  // sun path on the water
  for (let i = 0; i < 9; i++) {
    const y = 402 + i * 15;
    const w = 34 + i * 9;
    p.line(168 - w / 2 + (p.rng() - 0.5) * 22, y, 168 + w / 2, y, 'rgba(255,214,140,0.75)', 4);
  }
  // lighthouse on its rocks
  p.poly([[548, 448], [600, 396], [668, 388], [724, 448], [740, 470], [540, 470]], '#463a5e');
  p.poly([[574, 412], [618, 396], [660, 404], [646, 428], [590, 430]], '#584a72');
  const stripe = p.alt('stripe') ? '#2e8b8b' : '#d94f4f';
  p.poly([[612, 392], [652, 392], [646, 300], [618, 300]], '#f4ead8'); // tower
  p.poly([[615, 356], [649, 356], [647, 322], [617, 322]], stripe);
  p.poly([[611, 392], [653, 392], [652, 376], [612, 376]], stripe);
  p.box(610, 286, 44, 16, 3, '#33415e'); // gallery
  p.box(620, 258, 24, 28, 3, p.alt('beacon') ? '#5a6480' : '#ffe9a3', '#33415e', 3); // lamp room
  if (!p.alt('beacon')) p.glow(632, 272, 62, 'rgba(255,225,140,0.95)', 0.85);
  p.tri(614, 258, 650, 258, 632, 232, '#33415e'); // cap
  p.box(626, 362, 12, 20, 5, '#33415e'); // door
  p.windowLit(626, 306, 12, 14, '#ffd98a', '#33415e');
  // big sailboat, centre
  p.line(322, 300, 322, 452, '#4a3226', 5); // mast
  p.tri(330, 312, 330, 438, 408, 438, p.alt('sail') ? '#7fc4bd' : '#f7ecd2'); // main sail
  p.tri(314, 326, 314, 438, 252, 438, '#efe0c4'); // jib
  p.line(322, 300, 408, 438, 'rgba(40,28,50,0.6)', 2);
  p.line(322, 300, 252, 438, 'rgba(40,28,50,0.6)', 2);
  if (!p.alt('flag')) p.tri(322, 300, 322, 318, 352, 309, '#d94f4f'); // pennant
  p.poly([[238, 452], [424, 452], [398, 488], [266, 488]], '#8a4a3a'); // hull
  p.rect(238, 452, 186, 9, '#6e382c');
  p.circ(300, 470, 7, '#ffd98a');
  p.circ(336, 470, 7, '#ffd98a');
  p.circ(372, 470, 7, '#ffd98a');
  // small fishing boat, left
  p.line(96, 384, 96, 472, '#4a3226', 4);
  p.tri(102, 392, 102, 466, 152, 466, '#e8b4a0');
  p.poly([[52, 474], [168, 474], [150, 500], [70, 500]], '#3f6d7d');
  p.circ(96, 486, 6, '#f4ead8');
  p.circ(126, 486, 6, '#f4ead8');
  // buoy — painted a different colour on the twin
  p.circ(492, 506, 15, p.alt('buoy') ? '#f2c14e' : '#d94f4f');
  p.rect(479, 500, 26, 7, '#f4ead8');
  p.circ(492, 488, 5, '#33415e');
  p.arc(492, 520, 26, Math.PI * 0.15, Math.PI * 0.85, 'rgba(255,220,170,0.7)', 3);
  // dock in the foreground
  p.wash(0, 536, 740, 104, '#6e4a34', '#4e3222');
  for (let x = 0; x < 740; x += 62) p.line(x, 538, x - 14, 640, 'rgba(40,24,16,0.55)', 3);
  p.line(0, 540, 740, 540, '#8a5f42', 5);
  for (const x of [60, 300, 540]) p.rect(x, 512, 16, 40, '#4e3222'); // mooring posts
  // crates, one stencilled with a star that the twin lacks
  p.crate(88, 560, 62, '#a9764e', '#7d5636');
  if (!p.alt('crate-star')) p.star4(119, 591, 15, '#f7ecd2');
  p.crate(158, 576, 48, '#96683f', '#6e4a2c');
  p.barrel(648, 552, 46, 66, '#7d5636', '#4e3222');
  p.barrel(600, 566, 40, 54, '#8a5f42', '#4e3222');
  // dock lantern — lit here, dark on the twin
  p.line(448, 540, 448, 462, '#2e2447', 6);
  p.arc(448, 462, 20, Math.PI, Math.PI * 1.65, '#2e2447', 5);
  p.box(456, 452, 24, 32, 4, p.alt('lantern') ? '#4a5570' : '#ffe9a3', '#2e2447', 3);
  if (!p.alt('lantern')) p.glow(468, 468, 54, 'rgba(255,220,140,0.9)', 0.8);
  // coiled rope and a harbour cat
  p.arc(540, 600, 26, 0, Math.PI * 2, '#c9a876', 6);
  p.arc(540, 600, 15, 0, Math.PI * 2, '#b08d5a', 5);
  p.cat(258, 588, 0.95, '#2e2447');
  p.bunting(20, 470, 250, 512, 26, ['#d94f4f', '#f2c14e', '#7fc4bd', '#f4ead8'], 8);
}

const harbour = {
  id: 'harbour',
  title: 'Harbour at Dusk',
  sub: 'The fishing fleet comes home under a plum sky.',
  seed: 1101,
  frame: '#8a5a3a',
  diffs: [
    diff('gull', 366, 78, 34, 'A gull has flown away'),
    diff('stripe', 632, 339, 40, 'The lighthouse changed its stripes'),
    diff('beacon', 632, 272, 36, 'The beacon went dark'),
    diff('sail', 356, 392, 46, 'The big sail changed colour'),
    diff('flag', 336, 309, 32, 'The pennant is missing'),
    diff('buoy', 492, 502, 36, 'The buoy was repainted'),
    diff('crate-star', 119, 591, 38, 'The crate lost its star'),
    diff('lantern', 468, 468, 38, 'The dock lantern went out'),
  ],
  draw: drawHarbour,
};

// ------------------------------------------------------------- greenhouse
function drawGreenhouse(p) {
  p.wash(0, 0, 740, 640, '#cfe8d8', '#8fbf9a'); // glasshouse light
  // arched glass roof
  for (let i = 0; i < 6; i++) {
    const x = i * 128 - 20;
    p.arc(x + 64, 210, 86, Math.PI, Math.PI * 2, 'rgba(70,110,90,0.55)', 5);
    p.line(x + 64, 124, x + 64, 210, 'rgba(70,110,90,0.4)', 4);
  }
  p.line(0, 210, 740, 210, 'rgba(70,110,90,0.55)', 6);
  p.glow(640, 84, 120, 'rgba(255,244,190,0.95)', 0.9);
  p.circ(640, 84, 34, '#fff3b8');
  // sunbeams
  p.poly([[560, 60], [740, 200], [740, 330], [470, 150]], 'rgba(255,250,205,0.28)');
  p.poly([[420, 40], [560, 40], [330, 330], [210, 330]], 'rgba(255,250,205,0.18)');
  // back wall of shelves
  p.rect(28, 238, 684, 10, '#6e4a34');
  p.rect(28, 368, 684, 10, '#6e4a34');
  for (const x of [40, 250, 470, 690]) p.rect(x, 238, 10, 250, '#5b3d2a');
  // pots along the top shelf
  const potCols = ['#c96f4a', '#b85c38', '#d98a5a', '#a94f30'];
  for (let i = 0; i < 8; i++) {
    const x = 66 + i * 82;
    p.poly([[x, 238], [x + 44, 238], [x + 38, 206], [x + 6, 206]], potCols[i % 4]);
    p.rect(x - 2, 200, 48, 10, potCols[(i + 1) % 4]);
    for (let j = 0; j < 5; j++) {
      const a = -Math.PI / 2 + (j - 2) * 0.42;
      p.ell(x + 22 + Math.cos(a) * 22, 196 + Math.sin(a) * 22, 16, 7, j % 2 ? '#3e7d4e' : '#57a05e', a);
    }
  }
  // middle shelf: jars, seedlings, a striped pot
  for (let i = 0; i < 6; i++) {
    const x = 70 + i * 108;
    if (i === 3) continue; // the watering can lives here
    p.box(x, 322, 34, 46, 6, 'rgba(190,225,215,0.75)', 'rgba(90,130,120,0.8)', 3);
    p.ell(x + 17, 348, 11, 16, '#57a05e');
    p.circ(x + 17, 330, 7, '#7fc47f');
  }
  // watering can — a different colour on the twin
  const canCol = p.alt('can') ? '#d94f6a' : '#3f7d8c';
  p.box(392, 318, 56, 50, 8, canCol);
  p.poly([[392, 330], [352, 306], [360, 296], [394, 314]], canCol); // spout
  p.circ(356, 300, 10, canCol);
  p.arc(448, 340, 22, -Math.PI / 2, Math.PI / 2, canCol, 8); // handle
  p.arc(420, 318, 18, Math.PI, Math.PI * 2, canCol, 7);
  // floor
  p.wash(0, 492, 740, 148, '#a9764e', '#7d5636');
  for (let x = -40; x < 760; x += 92) p.line(x, 640, x + 60, 494, 'rgba(70,44,26,0.5)', 3);
  p.line(0, 494, 740, 494, '#5b3d2a', 5);
  // tall monstera, left
  p.poly([[58, 596], [150, 596], [138, 516], [70, 516]], '#b85c38');
  p.rect(54, 504, 100, 16, '#c96f4a');
  for (const [lx, ly, a] of [[104, 430, -0.5], [64, 462, -1.0], [148, 458, 0.15], [104, 386, -0.15], [160, 414, 0.55]]) {
    p.line(104, 512, lx, ly + 26, '#2f6b3e', 5);
    p.ell(lx, ly, 40, 30, '#3e8a52', a);
    p.ell(lx - 8, ly - 8, 26, 18, '#57a05e', a);
  }
  // cactus with a flower — the flower changes colour
  p.poly([[588, 596], [672, 596], [660, 528], [600, 528]], '#c96f4a');
  p.rect(584, 516, 92, 16, '#d98a5a');
  p.box(612, 414, 36, 108, 18, '#3e8a52');
  p.box(578, 452, 24, 52, 12, '#357a47');
  p.box(658, 440, 24, 60, 12, '#357a47');
  p.flower(630, 402, 1.25, p.alt('cactus-flower') ? '#f2c14e' : '#ef7fa8', '#fff3b8');
  // potting bench with tulips, centre
  p.rect(236, 470, 268, 16, '#6e4a34');
  p.rect(252, 486, 14, 84, '#5b3d2a');
  p.rect(474, 486, 14, 84, '#5b3d2a');
  const tulips = ['#ef7fa8', '#f2c14e', '#d94f4f', '#b48ce0', '#ef7fa8'];
  for (let i = 0; i < 5; i++) {
    const x = 272 + i * 50;
    if (i === 4 && p.alt('tulip')) continue; // one tulip never bloomed
    p.poly([[x - 16, 470], [x + 16, 470], [x + 12, 438], [x - 12, 438]], '#a9764e');
    p.line(x, 440, x, 402, '#2f6b3e', 4);
    p.ell(x - 10, 424, 12, 5, '#57a05e', -0.6);
    p.poly([[x - 11, 404], [x + 11, 404], [x + 8, 378], [x + 3, 388], [x, 376], [x - 3, 388], [x - 8, 378]], tulips[i]);
  }
  // hanging planters — one is missing from the twin
  const hang = (x, y) => {
    p.line(x, 210, x, y - 26, 'rgba(70,110,90,0.8)', 3);
    p.poly([[x - 30, y], [x + 30, y], [x + 20, y + 30], [x - 20, y + 30]], '#8a5a8c');
    for (let j = 0; j < 6; j++) {
      const a = (j / 6) * Math.PI * 2;
      p.ell(x + Math.cos(a) * 26, y - 4 + Math.sin(a) * 10, 15, 7, j % 2 ? '#3e7d4e' : '#6db56d', a);
    }
    p.line(x - 24, y + 24, x - 34, y + 66, '#3e7d4e', 4);
    p.line(x + 22, y + 24, x + 32, y + 58, '#57a05e', 4);
    p.circ(x - 34, y + 70, 7, '#57a05e');
    p.circ(x + 32, y + 62, 7, '#3e7d4e');
  };
  hang(150, 262);
  if (!p.alt('hanger')) hang(370, 262);
  hang(592, 262);
  // butterfly — gone from the twin
  if (!p.alt('butterfly')) {
    p.ell(468, 116, 20, 13, '#b48ce0', -0.6);
    p.ell(504, 116, 20, 13, '#b48ce0', 0.6);
    p.ell(474, 138, 15, 10, '#8a5ac0', 0.5);
    p.ell(498, 138, 15, 10, '#8a5ac0', -0.5);
    p.ell(486, 128, 5, 18, '#3a2c50');
    p.arc(480, 106, 10, Math.PI * 1.1, Math.PI * 1.7, '#3a2c50', 2.5);
    p.arc(492, 106, 10, Math.PI * 1.3, Math.PI * 1.9, '#3a2c50', 2.5);
  }
  // painted sign — its emblem changes
  p.box(66, 108, 118, 62, 8, '#f7ecd2', '#6e4a34', 4);
  if (p.alt('sign')) p.heart(125, 140, 17, '#d94f6a');
  else p.star4(125, 139, 21, '#57a05e');
  p.line(66, 108, 52, 76, '#6e4a34', 4);
  p.line(184, 108, 198, 76, '#6e4a34', 4);
  // sleeping cat on a rug — its tail tip changes colour
  p.ell(370, 604, 120, 26, '#b85c6a');
  p.ell(370, 604, 92, 18, '#d98a94');
  p.ell(356, 584, 58, 26, '#e8a35c');
  p.circ(410, 574, 24, '#e8a35c');
  p.tri(392, 556, 396, 536, 408, 552, '#e8a35c');
  p.tri(416, 552, 428, 536, 430, 558, '#e8a35c');
  p.arc(404, 576, 7, Math.PI * 0.15, Math.PI * 0.85, '#7d4a26', 3); // closed eye
  p.arc(306, 592, 30, Math.PI * 0.8, Math.PI * 1.75, '#e8a35c', 13); // tail
  p.circ(282, 574, 10, p.alt('cat-tail') ? '#3a2c50' : '#f7ecd2'); // tail tip
  p.text('z', 448, 540, 26, 'rgba(70,90,80,0.8)');
  p.text('z', 468, 516, 20, 'rgba(70,90,80,0.6)');
  // seed packets and a snail on the bench
  p.box(246, 428, 30, 40, 3, '#f2c14e', '#b8862b', 2);
  p.flower(261, 446, 0.8, '#d94f4f', '#fff3b8');
  if (!p.alt('snail')) {
    p.ell(494, 462, 16, 9, '#c9a876');
    p.circ(486, 452, 11, '#a9764e');
    p.arc(486, 452, 6, 0, Math.PI * 1.6, '#7d5636', 2.5);
  }
}

const greenhouse = {
  id: 'greenhouse',
  title: 'The Greenhouse',
  sub: 'Morning light, wet leaves, and one very sleepy cat.',
  seed: 2202,
  frame: '#5b7d5a',
  diffs: [
    diff('butterfly', 486, 126, 40, 'The butterfly fluttered off'),
    diff('cactus-flower', 630, 402, 36, 'The cactus flower changed colour'),
    diff('can', 408, 338, 44, 'The watering can was repainted'),
    diff('tulip', 472, 404, 40, 'A tulip never bloomed'),
    diff('hanger', 370, 282, 46, 'A hanging planter is missing'),
    diff('sign', 125, 139, 40, 'The sign has a new emblem'),
    diff('cat-tail', 284, 576, 36, 'The cat dipped its tail in ink'),
    diff('snail', 490, 456, 34, 'The snail slid away'),
  ],
  draw: drawGreenhouse,
};

// ------------------------------------------------------------ night market
function drawMarket(p) {
  p.wash(0, 0, 740, 640, '#1d1b3d', '#4a2c5a'); // night sky
  p.speckles(90, 6, 6, 728, 240, 'rgba(255,244,210,0.85)', 1.8);
  // moon — full here, a crescent on the twin
  p.glow(646, 78, 84, 'rgba(255,240,190,0.8)', 0.75);
  p.circ(646, 78, 34, '#f7e8b8');
  if (p.alt('moon')) p.circ(664, 66, 30, '#23204a');
  p.circ(634, 68, 6, 'rgba(210,190,140,0.7)');
  p.circ(654, 92, 4.5, 'rgba(210,190,140,0.7)');
  // rooftops behind the stalls
  p.poly([[0, 300], [0, 210], [90, 168], [190, 210], [190, 300]], '#2c2650');
  p.poly([[520, 300], [520, 196], [624, 150], [740, 200], [740, 300]], '#2c2650');
  for (const [x, y] of [[36, 238], [96, 238], [140, 262], [566, 232], [640, 218], [688, 248]]) {
    p.windowLit(x, y, 26, 34, '#ffd98a', '#1d1b3d');
  }
  // strings of lanterns overhead
  const lanternRow = (y, sag, cols, skipIndex = -1) => {
    p.arc(370, y - sag * 2.4, 430, Math.PI * 0.18, Math.PI * 0.82, 'rgba(20,14,36,0.9)', 3);
    for (let i = 0; i < 7; i++) {
      if (i === skipIndex) continue;
      const x = 74 + i * 99;
      const ly = y + Math.sin((i / 6) * Math.PI) * sag;
      p.glow(x, ly + 26, 44, 'rgba(255,200,120,0.75)', 0.55);
      p.lantern(x, ly + 26, 0.92, cols[i % cols.length], 'rgba(120,40,40,0.35)');
    }
  };
  lanternRow(96, 30, ['#e8554f', '#f2a541', '#e8554f', '#f2c14e']);
  // second row: one lantern changes colour, handled by hand below
  p.arc(370, 120, 460, Math.PI * 0.2, Math.PI * 0.8, 'rgba(20,14,36,0.9)', 3);
  const row2 = ['#f2c14e', '#e8554f', '#7fc4bd', '#e8554f', '#f2a541', '#e8554f', '#f2c14e'];
  for (let i = 0; i < 7; i++) {
    const x = 96 + i * 92;
    const ly = 196 + Math.sin((i / 6) * Math.PI) * 26;
    const col = i === 3 && p.alt('lantern-colour') ? '#b48ce0' : row2[i];
    p.glow(x, ly + 24, 40, 'rgba(255,200,120,0.7)', 0.5);
    p.lantern(x, ly + 24, 0.8, col, 'rgba(120,40,40,0.35)');
  }
  // street
  p.wash(0, 520, 740, 120, '#3a2c52', '#241c3a');
  for (let i = 0; i < 40; i++) {
    p.ell(p.rng() * 740, 532 + p.rng() * 100, 16 + p.rng() * 20, 5, 'rgba(140,120,180,0.28)');
  }
  p.ell(370, 566, 300, 34, 'rgba(255,190,110,0.14)'); // pooled lamplight

  // ---- left stall: fruit
  p.rect(36, 330, 12, 210, '#5b3d2a');
  p.rect(300, 330, 12, 210, '#5b3d2a');
  p.awning(24, 292, 300, 44, p.alt('awning') ? '#3f7d8c' : '#d94f4f', '#f7ecd2');
  p.box(44, 452, 272, 20, 4, '#6e4a34'); // counter
  p.rect(56, 472, 248, 58, '#54382a');
  // fruit pyramids — the oranges become apples on the twin
  const fruitPile = (cx, cy, col, leafCol) => {
    for (const [dx, dy] of [[-30, 0], [0, 0], [30, 0], [-15, -24], [15, -24], [0, -48]]) {
      p.circ(cx + dx, cy + dy, 16, col);
      p.ell(cx + dx + 6, cy + dy - 14, 8, 4, leafCol, -0.5);
    }
    p.box(cx - 52, cy + 12, 104, 18, 3, '#8a5f42', '#5b3d2a', 2);
  };
  fruitPile(112, 428, p.alt('fruit') ? '#a8d45a' : '#f28c3c', '#3e7d4e');
  fruitPile(240, 428, '#d94f6a', '#3e7d4e');
  // hanging sign — its emblem changes
  p.box(140, 238, 76, 56, 8, '#f7ecd2', '#5b3d2a', 4);
  if (p.alt('sign')) p.heart(178, 268, 16, '#d94f6a');
  else p.star4(178, 266, 20, '#e8554f');
  p.line(150, 238, 150, 214, '#2c2650', 3);
  p.line(206, 238, 206, 214, '#2c2650', 3);

  // ---- right stall: noodles, steam, lanterns for sale
  p.rect(440, 330, 12, 210, '#5b3d2a');
  p.rect(692, 330, 12, 210, '#5b3d2a');
  p.awning(428, 292, 300, 44, '#3f7d8c', '#f7ecd2');
  p.box(448, 452, 272, 20, 4, '#6e4a34');
  p.rect(460, 472, 248, 58, '#54382a');
  // big steaming pot
  p.box(492, 398, 96, 56, 10, '#8a93a8', '#5a6480', 3);
  p.ell(540, 398, 48, 12, '#c9d2e4');
  p.ell(540, 396, 38, 9, '#f2c14e'); // broth
  if (!p.alt('steam')) {
    for (const [sx, sy, sr, sa] of [[518, 372, 10, 0.75], [528, 346, 13, 0.6], [518, 318, 16, 0.45],
                                    [556, 366, 9, 0.7], [548, 340, 12, 0.55], [558, 314, 15, 0.4]]) {
      p.circ(sx, sy, sr, `rgba(240,240,255,${sa})`);
    }
  }
  // bowls in a row
  for (let i = 0; i < 3; i++) {
    const x = 632 + i * 38;
    p.poly([[x - 16, 436], [x + 16, 436], [x + 10, 452], [x - 10, 452]], '#f7ecd2');
    p.ell(x, 436, 16, 5, '#f2a541');
  }
  // paper lanterns for sale on the counter — one is missing on the twin
  p.lantern(476, 424, 0.62, '#e8554f', 'rgba(120,40,40,0.35)');
  if (!p.alt('sale-lantern')) p.lantern(676, 392, 0.72, '#f2c14e', 'rgba(150,100,30,0.4)');
  // flag on the right stall pole — missing on the twin
  if (!p.alt('flag')) p.poly([[698, 330], [698, 356], [732, 343]], '#f2c14e');
  // drum between the stalls
  p.ell(378, 496, 34, 12, '#f7ecd2');
  p.rect(344, 496, 68, 40, '#c94f4f');
  p.ell(378, 536, 34, 10, '#a83e3e');
  p.line(352, 502, 404, 530, '#f7ecd2', 3);
  p.line(404, 502, 352, 530, '#f7ecd2', 3);
  p.line(348, 470, 374, 492, '#c9a876', 5);
  p.line(408, 470, 382, 492, '#c9a876', 5);
  // market cat watching the fruit — gone from the twin
  if (!p.alt('cat')) p.cat(378, 596, 0.9, '#1d1b3d');
  // crates and a basket in the foreground
  p.crate(56, 556, 54, '#8a5f42', '#5b3d2a');
  p.crate(120, 572, 42, '#7d5636', '#54382a');
  p.poly([[606, 606], [690, 606], [676, 556], [620, 556]], '#a9764e');
  for (const dx of [-22, 0, 22]) p.circ(648 + dx, 552, 15, '#e8554f');
  p.line(614, 580, 682, 580, '#7d5636', 4);
  p.bunting(330, 300, 430, 300, 18, ['#e8554f', '#f2c14e', '#7fc4bd'], 4);
}

const market = {
  id: 'market',
  title: 'The Night Market',
  sub: 'Lanterns, noodle steam, and fruit piled high.',
  seed: 3303,
  frame: '#6a3a5e',
  diffs: [
    diff('moon', 646, 78, 44, 'The moon is waning'),
    diff('lantern-colour', 372, 246, 40, 'One lantern changed colour'),
    diff('awning', 174, 316, 52, 'The fruit stall awning changed'),
    diff('fruit', 112, 404, 50, 'The oranges became apples'),
    diff('sign', 178, 266, 42, 'The stall sign has a new emblem'),
    diff('steam', 534, 348, 46, 'The noodle steam vanished'),
    diff('sale-lantern', 676, 392, 40, 'A lantern for sale is missing'),
    diff('flag', 712, 343, 34, 'The stall flag is missing'),
    diff('cat', 378, 580, 42, 'The market cat wandered off'),
  ],
  draw: drawMarket,
};

// ----------------------------------------------------------- mountain cabin
function drawCabin(p) {
  p.wash(0, 0, 740, 640, '#2c3a6e', '#e8a8b8'); // dawn over snow
  p.speckles(60, 6, 6, 728, 190, 'rgba(255,246,225,0.9)', 1.7);
  p.glow(116, 96, 90, 'rgba(255,236,190,0.85)', 0.8);
  p.circ(116, 96, 30, '#fdf3d0'); // pale moon
  p.circ(128, 86, 26, '#33437a');
  // aurora ribbons
  p.ell(470, 62, 210, 34, 'rgba(110,230,190,0.20)', -0.16);
  p.ell(520, 96, 190, 28, 'rgba(140,180,255,0.16)', -0.13);
  p.ell(430, 36, 150, 22, 'rgba(170,255,220,0.14)', -0.18);
  // peaks
  p.poly([[0, 330], [130, 150], [270, 330]], '#5a6aa8');
  p.poly([[96, 196], [130, 150], [166, 198], [146, 186], [130, 202], [114, 186]], '#f4f7ff');
  p.poly([[180, 340], [360, 120], [540, 340]], '#4a5a96');
  p.poly([[312, 182], [360, 120], [410, 184], [384, 168], [360, 190], [336, 168]], '#f4f7ff');
  p.poly([[470, 340], [620, 180], [740, 300], [740, 340]], '#5a6aa8');
  p.poly([[588, 218], [620, 180], [652, 220], [634, 208], [620, 224], [604, 208]], '#f4f7ff');
  // snowy ground and frozen pond
  p.wash(0, 330, 740, 310, '#eef3ff', '#c9d6f2');
  p.ell(560, 556, 168, 52, '#a8c4e8');
  p.ell(560, 552, 150, 44, '#c2d8f4');
  for (const [x, y, w] of [[470, 540, 70], [540, 566, 96], [600, 538, 54]]) {
    p.line(x, y, x + w, y, 'rgba(255,255,255,0.85)', 4);
  }
  if (p.alt('pond-fish')) {
    // a fish shadows past beneath the ice, only on the twin
    p.ell(560, 552, 30, 11, 'rgba(58,90,140,0.75)');
    p.tri(588, 552, 608, 540, 608, 564, 'rgba(58,90,140,0.75)');
    p.circ(542, 549, 3, '#eef3ff');
  }
  // pine forest edges
  p.pine(52, 452, 1.25, '#2f5d4e', '#26503f', '#f4f7ff');
  p.pine(112, 486, 0.95, '#35705a', '#2a5d4a', '#f4f7ff');
  p.pine(690, 452, 1.2, '#2f5d4e', '#26503f', '#f4f7ff');
  p.pine(638, 492, 0.9, '#35705a', '#2a5d4a', '#f4f7ff');
  p.pine(216, 420, 0.8, '#2a5d4a', '#224e3c', '#f4f7ff');
  // the cabin
  p.box(238, 380, 250, 150, 6, '#7d5636'); // log walls
  for (let y = 398; y < 528; y += 22) p.line(242, y, 484, y, 'rgba(70,44,26,0.65)', 3);
  p.poly([[218, 388], [508, 388], [448, 306], [278, 306]], '#5b3d2a'); // roof
  p.poly([[218, 388], [508, 388], [492, 366], [234, 366]], '#f4f7ff'); // snow on roof
  p.poly([[278, 306], [448, 306], [436, 322], [290, 322]], '#f4f7ff');
  // chimney and its smoke — the top curl is missing on the twin
  p.box(420, 252, 34, 66, 3, '#8a5a4a', '#6e4438', 3);
  p.rect(414, 244, 46, 12, '#f4f7ff');
  p.circ(440, 222, 15, 'rgba(240,244,255,0.85)');
  p.circ(458, 196, 20, 'rgba(240,244,255,0.7)');
  if (!p.alt('smoke')) p.circ(484, 164, 26, 'rgba(240,244,255,0.55)');
  // door with a wreath
  p.box(338, 440, 56, 90, 6, '#54382a', '#3e2a1e', 3);
  p.circ(384, 488, 5, '#f2c14e');
  if (!p.alt('wreath')) {
    p.arc(366, 468, 16, 0, Math.PI * 2, '#2f7d4e', 9);
    p.circ(354, 456, 4.5, '#d94f4f');
    p.circ(378, 456, 4.5, '#d94f4f');
    p.circ(366, 482, 4.5, '#d94f4f');
  }
  // windows — the left one goes dark on the twin
  p.windowLit(262, 420, 52, 52, p.alt('window') ? '#3a4a72' : '#ffd98a', '#54382a');
  if (!p.alt('window')) p.glow(288, 446, 52, 'rgba(255,215,140,0.85)', 0.7);
  p.windowLit(414, 420, 52, 52, '#ffd98a', '#54382a');
  p.glow(440, 446, 52, 'rgba(255,215,140,0.85)', 0.7);
  // icicles along the eaves — one extra on the twin
  for (const x of [246, 286, 330, 398, 442, 482]) {
    p.tri(x, 388, x + 10, 388, x + 5, 388 + 26 + (x % 3) * 6, 'rgba(200,228,255,0.9)');
  }
  if (p.alt('icicle')) p.tri(362, 388, 374, 388, 368, 428, 'rgba(200,228,255,0.95)');
  // woodpile beside the cabin
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4 - (row === 2 ? 1 : 0); i++) {
      const x = 508 + i * 30 + row * 8;
      const y = 508 - row * 26;
      p.circ(x, y, 14, '#a9764e');
      p.circ(x, y, 9, '#c9a876');
      p.circ(x, y, 4, '#a9764e');
    }
  }
  p.rect(492, 448, 8, 84, '#5b3d2a');
  // snowman — his scarf changes colour
  p.circ(140, 556, 42, '#ffffff');
  p.circ(140, 492, 30, '#ffffff');
  p.circ(140, 446, 21, '#ffffff');
  p.circ(133, 442, 3.2, '#2c3550');
  p.circ(147, 442, 3.2, '#2c3550');
  p.tri(140, 448, 140, 456, 168, 452, '#f28c3c'); // carrot nose
  p.arc(140, 452, 11, Math.PI * 0.2, Math.PI * 0.8, '#2c3550', 2.5);
  const scarf = p.alt('scarf') ? '#3f7d8c' : '#d94f4f';
  p.box(118, 460, 46, 13, 6, scarf);
  p.box(152, 468, 14, 34, 5, scarf);
  p.line(114, 492, 72, 462, '#5b3d2a', 5); // stick arms
  p.line(166, 492, 208, 466, '#5b3d2a', 5);
  p.circ(140, 492, 4, '#2c3550');
  p.circ(140, 514, 4, '#2c3550');
  // red sled — repainted on the twin
  const sled = p.alt('sled') ? '#3f7d8c' : '#c94f4f';
  p.box(238, 572, 96, 12, 6, sled);
  p.box(252, 552, 68, 10, 5, sled);
  p.line(262, 584, 262, 596, '#5b3d2a', 5);
  p.line(316, 584, 316, 596, '#5b3d2a', 5);
  p.arc(238, 596, 14, Math.PI * 0.5, Math.PI * 1.4, '#8a93a8', 5);
  p.line(238, 596, 340, 596, '#8a93a8', 5);
  p.line(334, 566, 386, 548, '#8a5f42', 3); // rope
  // deer at the treeline — gone from the twin
  if (!p.alt('deer')) {
    const d = '#3a4470';
    p.ell(606, 402, 34, 20, d);
    p.line(632, 392, 650, 360, d, 13);
    p.ell(656, 356, 15, 10, d, -0.4);
    p.line(650, 346, 640, 322, d, 4);
    p.line(640, 322, 628, 318, d, 3.5);
    p.line(640, 322, 642, 306, d, 3.5);
    p.line(656, 344, 652, 318, d, 4);
    p.line(652, 318, 642, 312, d, 3.5);
    p.line(652, 318, 656, 302, d, 3.5);
    for (const x of [584, 598, 618, 630]) p.line(x, 416, x - 2, 452, d, 6);
    p.tri(574, 392, 562, 404, 576, 408, d);
  }
  // footprints from the door
  for (let i = 0; i < 6; i++) {
    p.ell(366 + (i % 2 ? 14 : -14) + i * 6, 544 + i * 15, 8, 5, 'rgba(150,170,215,0.65)', 0.4);
  }
  // lantern by the path
  p.line(452, 560, 452, 508, '#3a2c50', 5);
  p.box(440, 482, 24, 30, 4, '#ffe9a3', '#3a2c50', 3);
  p.glow(452, 497, 44, 'rgba(255,220,140,0.9)', 0.75);
  p.speckles(50, 6, 300, 728, 330, 'rgba(255,255,255,0.8)', 2);
}

const cabin = {
  id: 'cabin',
  title: 'The Mountain Cabin',
  sub: 'First snow, woodsmoke, and a frozen pond.',
  seed: 4404,
  frame: '#4a5a7d',
  diffs: [
    diff('smoke', 484, 164, 42, 'A curl of smoke is missing'),
    diff('window', 288, 446, 44, 'A cabin window went dark'),
    diff('icicle', 368, 406, 34, 'An extra icicle grew'),
    diff('scarf', 141, 474, 40, 'The snowman changed his scarf'),
    diff('sled', 286, 572, 48, 'The sled was repainted'),
    diff('deer', 618, 376, 52, 'The deer slipped away'),
    diff('wreath', 366, 468, 36, 'The door wreath is missing'),
    diff('pond-fish', 568, 552, 48, 'A fish swims under the ice'),
  ],
  draw: drawCabin,
};

// ----------------------------------------------------------------- library
function drawLibrary(p) {
  p.wash(0, 0, 740, 640, '#4a3226', '#33231a'); // panelled wall
  for (let x = 0; x < 740; x += 92) p.line(x, 0, x, 520, 'rgba(30,18,12,0.45)', 3);
  // floorboards and a deep rug
  p.wash(0, 520, 740, 120, '#6e4a34', '#4e3222');
  for (let x = -30; x < 760; x += 84) p.line(x, 640, x + 44, 522, 'rgba(46,28,18,0.55)', 3);
  p.ell(370, 592, 262, 42, '#7d2e3e');
  p.ell(370, 592, 226, 33, '#93384a');
  p.ell(370, 592, 150, 21, '#7d2e3e');

  // a wall of books: shelves of seeded spines
  const spineCols = ['#a83e3e', '#3f6d7d', '#c9a24e', '#4a7d4e', '#6a4a8c', '#b85c38', '#39506e', '#8c3a5e'];
  const shelf = (x, y, w, rows) => {
    p.box(x - 10, y - 14, w + 20, rows * 86 + 26, 6, '#3e2a1e');
    for (let r = 0; r < rows; r++) {
      const sy = y + r * 86;
      let bx = x;
      while (bx < x + w - 16) {
        const bw = 13 + p.rng() * 15;
        const bh = 54 + p.rng() * 16;
        const col = spineCols[Math.floor(p.rng() * spineCols.length)];
        p.box(bx, sy + 72 - bh, bw, bh, 2, col);
        p.rect(bx + 2, sy + 72 - bh + 8, bw - 4, 3, 'rgba(247,236,210,0.65)');
        if (p.rng() < 0.3) p.rect(bx + 2, sy + 58, bw - 4, 3, 'rgba(247,236,210,0.5)');
        bx += bw + 2.5;
      }
      p.rect(x - 6, sy + 72, w + 12, 9, '#54382a');
    }
  };
  shelf(36, 66, 196, 4);
  shelf(508, 66, 196, 4);

  // one bright book on the left shelves changes colour — drawn over its
  // seeded neighbours so the spot is exact
  p.box(120, 244, 24, 66, 2, p.alt('book') ? '#2ec4b6' : '#e8c832');
  p.rect(123, 258, 18, 4, 'rgba(60,40,20,0.7)');
  p.rect(123, 296, 18, 4, 'rgba(60,40,20,0.7)');

  // arched window between the shelves, night outside
  p.box(292, 52, 156, 268, 70, '#1d2a4e', '#54382a', 8);
  p.speckles(40, 306, 66, 128, 240, 'rgba(255,246,225,0.9)', 1.6);
  p.circ(404, 112, 22, '#fdf3d0');
  p.circ(414, 104, 18, '#1d2a4e');
  if (p.alt('window-star')) p.star4(330, 196, 15, '#ffe9a3'); // an extra star
  p.line(370, 56, 370, 316, '#54382a', 6);
  p.line(296, 186, 444, 186, '#54382a', 6);
  p.poly([[292, 320], [448, 320], [428, 262], [312, 262]], 'rgba(90,110,170,0.35)'); // hill silhouette
  // curtains
  p.poly([[292, 52], [330, 52], [318, 320], [292, 320]], '#7d2e3e');
  p.poly([[448, 52], [410, 52], [422, 320], [448, 320]], '#7d2e3e');
  p.rect(284, 40, 172, 14, '#c9a24e');

  // rolling ladder against the right shelves — a rung is missing
  p.line(520, 452, 592, 96, '#8a5f42', 9);
  p.line(572, 452, 644, 96, '#8a5f42', 9);
  for (let i = 0; i < 7; i++) {
    if (i === 3 && p.alt('ladder')) continue;
    const t = i / 6;
    p.line(528 + t * 66, 428 - t * 310, 580 + t * 66, 428 - t * 310, '#a9764e', 7);
  }
  p.circ(520, 462, 11, '#3a2c50');
  p.circ(572, 462, 11, '#3a2c50');

  // globe on a stand — its ocean changes colour
  p.line(128, 512, 128, 452, '#54382a', 8);
  p.ell(128, 516, 40, 9, '#3e2a1e');
  p.arc(128, 398, 58, Math.PI * 0.62, Math.PI * 1.72, '#c9a24e', 5);
  p.circ(128, 398, 52, p.alt('globe') ? '#3a9e8c' : '#3f7db8');
  p.ell(108, 378, 24, 16, '#57a05e', -0.4);
  p.ell(150, 414, 20, 13, '#57a05e', 0.4);
  p.ell(124, 428, 13, 9, '#c9b46a', 0.2);
  p.ell(152, 372, 11, 8, '#c9b46a', -0.3);
  p.arc(128, 398, 52, 0, Math.PI * 2, 'rgba(30,50,90,0.6)', 2.5);

  // reading desk with lamp, open book and candles
  p.box(262, 470, 216, 18, 4, '#54382a');
  p.rect(282, 488, 16, 62, '#3e2a1e');
  p.rect(442, 488, 16, 62, '#3e2a1e');
  // lamp — shade changes colour
  p.line(288, 470, 304, 404, '#c9a24e', 6);
  p.ell(288, 472, 22, 7, '#a8823a');
  p.poly([[280, 404], [334, 404], [320, 366], [294, 366]], p.alt('lamp') ? '#7d2e3e' : '#2f7d5e');
  p.glow(307, 412, 58, 'rgba(255,220,140,0.9)', 0.75);
  p.circ(307, 408, 9, '#ffe9a3');
  // open book
  p.poly([[352, 470], [398, 458], [398, 432], [352, 444]], '#f7ecd2');
  p.poly([[444, 470], [398, 458], [398, 432], [444, 444]], '#efe0c4');
  p.line(398, 432, 398, 458, '#c9b48a', 3);
  for (let i = 0; i < 3; i++) {
    p.line(362, 448 + i * 7, 390, 442 + i * 7, 'rgba(90,70,50,0.7)', 2.5);
    p.line(406, 442 + i * 7, 434, 448 + i * 7, 'rgba(90,70,50,0.7)', 2.5);
  }
  // candelabrum — one flame is out on the twin
  p.line(500, 470, 500, 428, '#c9a24e', 5);
  p.ell(500, 472, 20, 6, '#a8823a');
  for (const [cx, cy] of [[478, 420], [500, 406], [522, 420]]) {
    p.line(500, 436, cx, cy + 14, '#c9a24e', 4);
    p.box(cx - 5, cy - 16, 10, 32, 3, '#f7ecd2');
    if (!(cx === 522 && p.alt('candle'))) {
      p.ell(cx, cy - 26, 6, 11, '#ffb84e');
      p.ell(cx, cy - 23, 3, 6, '#ffe9a3');
      p.glow(cx, cy - 26, 30, 'rgba(255,190,100,0.85)', 0.65);
    }
  }
  // wall clock — it tells a different time on the twin
  p.circ(384, 392, 32, '#f7ecd2', '#54382a', 7);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    p.circ(384 + Math.cos(a) * 24, 392 + Math.sin(a) * 24, 2.2, '#54382a');
  }
  p.line(384, 392, 384, 372, '#33231a', 5); // minute hand up
  if (p.alt('clock')) p.line(384, 392, 400, 403, '#33231a', 5); // hour hand at four
  else p.line(384, 392, 369, 381, '#33231a', 5); // hour hand at ten
  p.circ(384, 392, 4, '#a83e3e');

  // portrait above the desk — the sitter loses her hat
  p.box(606, 396, 96, 118, 6, '#2c3a5e', '#c9a24e', 7);
  p.ell(654, 492, 34, 26, '#7d2e3e'); // dress
  p.circ(654, 448, 21, '#f2c9a0'); // face
  p.arc(654, 444, 21, Math.PI * 1.02, Math.PI * 1.98, '#5b3d2a', 9); // hair
  p.circ(647, 448, 2.6, '#33231a');
  p.circ(661, 448, 2.6, '#33231a');
  p.arc(654, 454, 8, Math.PI * 0.2, Math.PI * 0.8, '#b85c38', 2.5);
  if (!p.alt('portrait-hat')) {
    p.ell(654, 426, 34, 8, '#3f6d7d'); // hat brim
    p.box(634, 398, 40, 30, 6, '#3f6d7d');
    p.rect(634, 420, 40, 8, '#f2c14e');
    p.flower(676, 420, 0.7, '#ef7fa8', '#fff3b8');
  }
  // cat asleep on the rug — gone from the twin
  if (!p.alt('cat')) {
    p.ell(196, 584, 52, 22, '#3a3a4a');
    p.circ(240, 574, 20, '#3a3a4a');
    p.tri(226, 560, 230, 542, 240, 556, '#3a3a4a');
    p.tri(246, 556, 256, 542, 258, 562, '#3a3a4a');
    p.arc(236, 576, 6, Math.PI * 0.15, Math.PI * 0.85, '#c9c9d8', 2.5);
    p.arc(150, 592, 26, Math.PI * 0.8, Math.PI * 1.8, '#3a3a4a', 11);
  }
  // stack of books by the desk
  p.box(548, 528, 74, 18, 3, '#a83e3e');
  p.box(556, 510, 62, 18, 3, '#3f6d7d');
  p.box(564, 492, 48, 18, 3, '#c9a24e');
  p.text('z', 272, 548, 22, 'rgba(247,236,210,0.75)');
}

const library = {
  id: 'library',
  title: 'The Old Library',
  sub: 'Candlelight, old paper, and a cat in the rug pile.',
  seed: 5505,
  frame: '#5e3a2a',
  diffs: [
    diff('book', 132, 280, 40, 'One book changed its binding'),
    diff('window-star', 330, 196, 36, 'An extra star appeared'),
    diff('ladder', 587, 273, 42, 'The ladder lost a rung'),
    diff('globe', 128, 398, 58, 'The globe\'s ocean changed colour'),
    diff('lamp', 307, 388, 42, 'The lamp shade changed colour'),
    diff('candle', 522, 394, 36, 'A candle went out'),
    diff('clock', 384, 392, 42, 'The clock tells another time'),
    diff('portrait-hat', 654, 414, 44, 'The portrait lost her hat'),
    diff('cat', 198, 576, 50, 'The library cat slipped away'),
  ],
  draw: drawLibrary,
};

// ------------------------------------------------------------ bakery street
function drawBakery(p) {
  p.wash(0, 0, 740, 640, '#bfe0f2', '#f7e3c2'); // morning
  p.glow(96, 82, 100, 'rgba(255,240,180,0.95)', 0.9);
  p.circ(96, 82, 36, '#fff3b8');
  p.cloud(300, 72, 0.9, 'rgba(255,255,255,0.92)');
  p.cloud(580, 56, 0.75, 'rgba(255,255,255,0.88)');
  p.cloud(680, 128, 0.6, 'rgba(255,255,255,0.8)');
  p.gull(430, 120, 0.8, '#5a7d9e');
  p.gull(500, 92, 0.65, '#5a7d9e');
  // neighbouring houses
  p.box(0, 210, 150, 330, 4, '#e8b4a0');
  p.poly([[-8, 214], [158, 214], [75, 148]], '#a85a4a');
  p.box(592, 196, 148, 344, 4, '#a8c4d8');
  p.poly([[584, 200], [748, 200], [666, 132]], '#5a7d9e');
  for (const [x, y] of [[30, 258], [86, 258], [30, 348], [622, 248], [678, 248], [622, 338]]) {
    p.windowLit(x, y, 38, 52, '#eaf6ff', '#7d6a5a');
  }
  // flower boxes under two windows — one loses its flowers
  const flowerBox = (x, y, withFlowers) => {
    p.box(x - 4, y, 46, 14, 3, '#7d5636');
    if (withFlowers) {
      for (let i = 0; i < 4; i++) p.flower(x + 4 + i * 11, y - 4, 0.62, i % 2 ? '#ef7fa8' : '#d94f4f', '#fff3b8');
      for (let i = 0; i < 5; i++) p.circ(x + i * 10, y + 2, 6, '#57a05e');
    }
  };
  flowerBox(30, 314, true);
  flowerBox(622, 304, !p.alt('flower-box'));
  // the bakery itself
  p.box(168, 196, 404, 344, 6, '#fdf3e0');
  p.poly([[152, 202], [588, 202], [512, 118], [228, 118]], '#c96f4a'); // roof
  for (let x = 196; x < 560; x += 44) p.line(x, 196, x + 26, 128, 'rgba(150,70,40,0.5)', 4);
  p.box(452, 96, 36, 58, 3, '#b85c38'); // chimney
  p.circ(474, 78, 12, 'rgba(255,255,255,0.85)');
  p.circ(492, 56, 16, 'rgba(255,255,255,0.65)');
  // upstairs windows with curtains — one curtain changes colour
  p.windowLit(216, 238, 56, 72, '#eaf6ff', '#a9764e');
  p.poly([[216, 238], [240, 238], [232, 310], [216, 310]], '#ef7fa8');
  p.poly([[272, 238], [248, 238], [256, 310], [272, 310]], '#ef7fa8');
  p.windowLit(468, 238, 56, 72, '#eaf6ff', '#a9764e');
  const curtain = p.alt('curtain') ? '#3f7d8c' : '#ef7fa8';
  p.poly([[468, 238], [492, 238], [484, 310], [468, 310]], curtain);
  p.poly([[524, 238], [500, 238], [508, 310], [524, 310]], curtain);
  // hanging sign — a croissant here, a pretzel on the twin
  p.line(172, 330, 172, 392, '#5b3d2a', 5);
  p.box(124, 392, 96, 84, 10, '#5b3d2a', '#c9a24e', 4);
  if (p.alt('sign')) {
    p.arc(172, 434, 24, 0, Math.PI * 2, '#e8a35c', 11);
    p.line(154, 454, 190, 418, '#e8a35c', 10);
    p.line(190, 454, 154, 418, '#d98a4a', 10);
    p.circ(162, 422, 3, '#fff3d8');
    p.circ(182, 430, 3, '#fff3d8');
    p.circ(172, 446, 3, '#fff3d8');
  } else {
    p.arc(172, 442, 30, Math.PI * 1.05, Math.PI * 1.95, '#f2b46a', 19);
    p.arc(172, 442, 30, Math.PI * 1.05, Math.PI * 1.95, '#c9762e', 5);
    p.ell(172, 416, 17, 12, '#f2b46a');
    p.ell(144, 430, 11, 9, '#f2b46a', 0.7);
    p.ell(200, 430, 11, 9, '#f2b46a', -0.7);
  }
  // shopfront: awning — its stripes change on the twin
  p.awning(196, 336, 348, 46, p.alt('awning') ? '#7d5aa8' : '#d94f6a', '#fdf3e0');
  // display window full of cakes
  p.box(216, 398, 218, 118, 8, '#dff2fa', '#a9764e', 7);
  p.line(325, 402, 325, 512, '#a9764e', 5);
  p.rect(222, 456, 206, 8, '#c9a876');
  // cakes on the shelf; the tall one loses its cherry
  const cake = (x, y, w, h, body, icing, cherry) => {
    p.box(x, y - h, w, h, 5, body);
    p.box(x - 3, y - h - 9, w + 6, 14, 6, icing);
    if (cherry) {
      p.circ(x + w / 2, y - h - 16, 8, '#d92e4a');
      p.arc(x + w / 2 + 4, y - h - 24, 7, Math.PI * 1.1, Math.PI * 1.8, '#2f6b3e', 2.5);
    }
    p.ell(x + w / 2, y + 4, w * 0.62, 6, '#e8e0d0');
  };
  cake(240, 452, 52, 34, '#f2c9a0', '#ef7fa8', false);
  cake(312, 452, 44, 48, '#8a5a3a', '#5b3d2a', !p.alt('cherry'));
  cake(372, 452, 48, 30, '#fdf3e0', '#f2c14e', false);
  // croissants and loaves below
  for (let i = 0; i < 3; i++) {
    const x = 252 + i * 62;
    p.arc(x, 500, 20, Math.PI * 1.05, Math.PI * 1.95, '#e8a35c', 12);
    p.ell(x, 484, 12, 8, '#f2b46a');
  }
  p.ell(404, 496, 26, 15, '#d98a4a');
  p.line(390, 488, 398, 496, '#a85a2a', 3);
  p.line(404, 486, 412, 494, '#a85a2a', 3);
  // door with a round window and an OPEN sign
  p.box(462, 398, 82, 142, 8, '#3f7d6e', '#2f5d52', 5);
  p.circ(503, 446, 26, '#dff2fa', '#2f5d52', 5);
  p.box(474, 486, 58, 26, 5, '#fdf3e0');
  p.text('OPEN', 503, 500, 17, '#3f7d6e', 'center', 800, 'Verdana, sans-serif');
  p.circ(532, 474, 5, '#c9a24e');
  // street and pavement
  p.wash(0, 540, 740, 100, '#c9b8a8', '#a89480');
  for (let x = 0; x < 740; x += 92) p.line(x, 542, x - 18, 640, 'rgba(120,100,84,0.55)', 3);
  p.line(0, 542, 740, 542, '#8a7662', 5);
  p.ell(370, 600, 330, 30, 'rgba(255,240,210,0.35)');
  // bicycle with a basket of flowers — the flowers change colour
  const bike = '#3a4a6e';
  p.arc(120, 576, 34, 0, Math.PI * 2, bike, 5);
  p.arc(232, 576, 34, 0, Math.PI * 2, bike, 5);
  p.line(120, 576, 168, 524, bike, 5);
  p.line(168, 524, 224, 528, bike, 5);
  p.line(224, 528, 232, 576, bike, 5);
  p.line(168, 524, 182, 576, bike, 5);
  p.line(182, 576, 120, 576, bike, 4);
  p.line(224, 528, 216, 506, bike, 5);
  p.arc(216, 502, 14, Math.PI * 0.9, Math.PI * 1.9, bike, 5);
  p.ell(162, 518, 17, 6, '#5b3d2a'); // saddle
  p.poly([[232, 514], [276, 514], [268, 548], [240, 548]], '#a9764e'); // basket
  p.line(236, 530, 272, 530, '#7d5636', 3);
  const basketFlower = p.alt('basket') ? '#b48ce0' : '#ef7fa8';
  for (let i = 0; i < 4; i++) p.flower(242 + i * 10, 506 - (i % 2) * 7, 0.72, basketFlower, '#fff3b8');
  // chalkboard menu — its doodle changes
  p.box(592, 452, 96, 104, 6, '#33473e', '#7d5636', 6);
  p.line(606, 478, 674, 478, 'rgba(247,236,210,0.8)', 3);
  p.line(606, 496, 660, 496, 'rgba(247,236,210,0.65)', 3);
  p.line(606, 514, 668, 514, 'rgba(247,236,210,0.65)', 3);
  if (p.alt('chalkboard')) p.star4(640, 466, 11, '#ffe9a3');
  else p.heart(640, 466, 10, '#ef7fa8');
  p.line(604, 556, 592, 592, '#7d5636', 6);
  p.line(676, 556, 688, 592, '#7d5636', 6);
  // pigeons — one is missing from the twin
  const pigeon = (x, y, flip) => {
    p.ell(x, y, 20, 14, '#8a93a8');
    p.circ(x + 18 * flip, y - 12, 9, '#5a7d9e');
    p.tri(x + 26 * flip, y - 12, x + 36 * flip, y - 9, x + 26 * flip, y - 6, '#f2a541');
    p.circ(x + 20 * flip, y - 14, 2.2, '#1d2436');
    p.poly([[x - 18 * flip, y - 4], [x - 38 * flip, y - 12], [x - 36 * flip, y + 4]], '#6a748c');
    p.line(x - 4, y + 13, x - 4, y + 22, '#d94f6a', 3);
    p.line(x + 6, y + 13, x + 6, y + 22, '#d94f6a', 3);
  };
  pigeon(392, 588, 1);
  if (!p.alt('pigeon')) pigeon(462, 604, -1);
  pigeon(540, 584, 1);
  // crates of bread and a street tree
  p.crate(300, 560, 52, '#a9764e', '#7d5636');
  p.ell(326, 556, 24, 12, '#e8a35c');
  p.tree(704, 566, 0.85, '#5b3d2a', '#57a05e', '#3e7d4e');
  p.bunting(168, 150, 572, 150, 30, ['#d94f6a', '#f2c14e', '#7fc4bd', '#ef7fa8'], 11);
}

const bakery = {
  id: 'bakery',
  title: 'The Bakery on Lark Lane',
  sub: 'Warm croissants and pigeons with opinions.',
  seed: 6606,
  frame: '#a85a4a',
  diffs: [
    diff('flower-box', 645, 302, 40, 'A window box lost its flowers'),
    diff('curtain', 496, 274, 46, 'The curtains changed colour'),
    diff('sign', 172, 434, 48, 'The sign now shows a pretzel'),
    diff('awning', 370, 362, 58, 'The awning changed colour'),
    diff('cherry', 334, 392, 38, 'The tall cake lost its cherry'),
    diff('basket', 254, 506, 40, 'The basket flowers changed colour'),
    diff('chalkboard', 640, 466, 38, 'The chalkboard doodle changed'),
    diff('pigeon', 462, 596, 42, 'A pigeon flew off'),
  ],
  draw: drawBakery,
};

export const SCENES = [harbour, greenhouse, market, cabin, library, bakery];
