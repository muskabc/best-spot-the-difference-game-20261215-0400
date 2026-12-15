// paint.js — a tiny painter's kit for the gallery's twin pictures.
//
// Every scene is drawn twice from the same code: once as the original
// (variant 0) and once as its twin (variant 1). Inside a scene, `p.alt(id)`
// answers "is this the twin, and is this the spot that changed?", so a
// difference is a single conditional at the exact place it is painted, and
// the hit-test circle declared beside it always matches the picture.
//
// All coordinates are in panel space: 740 wide, 640 tall.

export const PANEL_W = 740;
export const PANEL_H = 640;

// Deterministic little generator so speckles, stars and book spines land in
// exactly the same place on both panels (and in every screenshot).
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class Painter {
  constructor(ctx, variant, seed) {
    this.c = ctx;
    this.variant = variant; // 0 = original, 1 = twin with differences
    this.rng = seeded(seed);
  }

  // True only on the twin panel. The id is documentary: it ties the painted
  // change to the difference entry of the same name in the scene data.
  alt(_id) {
    return this.variant === 1;
  }

  save() { this.c.save(); }
  restore() { this.c.restore(); }
  alpha(a) { this.c.globalAlpha = a; }
  translate(x, y) { this.c.translate(x, y); }
  rotate(a) { this.c.rotate(a); }
  scale(x, y) { this.c.scale(x, y); }

  // Vertical wash from one colour to another, clipped to a rect.
  wash(x, y, w, h, top, bottom) {
    const g = this.c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    this.c.fillStyle = g;
    this.c.fillRect(x, y, w, h);
  }

  rect(x, y, w, h, fill) {
    this.c.fillStyle = fill;
    this.c.fillRect(x, y, w, h);
  }

  // Rounded rectangle, filled and optionally outlined.
  box(x, y, w, h, r, fill, stroke, lineWidth = 2) {
    const c = this.c;
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lineWidth; c.stroke(); }
  }

  circ(x, y, r, fill, stroke, lineWidth = 2) {
    const c = this.c;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lineWidth; c.stroke(); }
  }

  ell(x, y, rx, ry, fill, rot = 0) {
    const c = this.c;
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
  }

  tri(x1, y1, x2, y2, x3, y3, fill) {
    const c = this.c;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.lineTo(x3, y3);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }

  poly(points, fill, stroke, lineWidth = 2) {
    const c = this.c;
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lineWidth; c.stroke(); }
  }

  line(x1, y1, x2, y2, stroke, lineWidth = 3, cap = 'round') {
    const c = this.c;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.strokeStyle = stroke;
    c.lineWidth = lineWidth;
    c.lineCap = cap;
    c.stroke();
  }

  // A stroked arc: smiles, handles, smoke curls, gull wings.
  arc(x, y, r, a0, a1, stroke, lineWidth = 3) {
    const c = this.c;
    c.beginPath();
    c.arc(x, y, r, a0, a1);
    c.strokeStyle = stroke;
    c.lineWidth = lineWidth;
    c.lineCap = 'round';
    c.stroke();
  }

  // Soft radial glow (lamps, suns, lanterns).
  glow(x, y, r, colour, strength = 0.55) {
    const g = this.c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, colour);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    this.c.save();
    this.c.globalAlpha = strength;
    this.c.fillStyle = g;
    this.c.beginPath();
    this.c.arc(x, y, r, 0, Math.PI * 2);
    this.c.fill();
    this.c.restore();
  }

  text(str, x, y, size, fill, align = 'center', weight = 700, font = 'Georgia, serif') {
    const c = this.c;
    c.fillStyle = fill;
    c.font = `${weight} ${size}px ${font}`;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(str, x, y);
  }

  // ---- shared motifs -----------------------------------------------------

  cloud(x, y, s, fill) {
    this.ell(x, y, 46 * s, 20 * s, fill);
    this.ell(x - 34 * s, y + 6 * s, 32 * s, 15 * s, fill);
    this.ell(x + 36 * s, y + 6 * s, 34 * s, 16 * s, fill);
    this.ell(x + 2 * s, y - 13 * s, 30 * s, 17 * s, fill);
  }

  star4(x, y, r, fill) {
    this.poly(
      [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
       [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]],
      fill,
    );
  }

  heart(x, y, s, fill) {
    const c = this.c;
    c.beginPath();
    c.moveTo(x, y + s * 0.85);
    c.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.7, y - s * 1.25, x, y - s * 0.35);
    c.bezierCurveTo(x + s * 0.7, y - s * 1.25, x + s * 1.5, y - s * 0.1, x, y + s * 0.85);
    c.fillStyle = fill;
    c.fill();
  }

  // A gull: two swept arcs.
  gull(x, y, s, stroke) {
    this.arc(x - 13 * s, y, 14 * s, Math.PI * 1.08, Math.PI * 1.72, stroke, 3.4 * s);
    this.arc(x + 13 * s, y, 14 * s, Math.PI * 1.28, Math.PI * 1.92, stroke, 3.4 * s);
  }

  // Round leafy tree with a few darker leaf clusters.
  tree(x, y, s, trunk, leaf, leafDark) {
    this.rect(x - 6 * s, y - 52 * s, 12 * s, 54 * s, trunk);
    this.circ(x, y - 92 * s, 46 * s, leaf);
    this.circ(x - 36 * s, y - 66 * s, 32 * s, leaf);
    this.circ(x + 36 * s, y - 66 * s, 32 * s, leaf);
    this.circ(x - 18 * s, y - 104 * s, 17 * s, leafDark);
    this.circ(x + 24 * s, y - 80 * s, 14 * s, leafDark);
    this.circ(x + 4 * s, y - 58 * s, 12 * s, leafDark);
  }

  // Layered pine.
  pine(x, y, s, green, greenDark, snow) {
    this.rect(x - 5 * s, y - 26 * s, 10 * s, 28 * s, '#5b4030');
    for (let i = 0; i < 3; i++) {
      const w = (58 - i * 14) * s;
      const top = y - (118 - i * 30) * s;
      const bot = y - (30 + i * 6) * s;
      this.tri(x - w / 2, bot, x + w / 2, bot, x, top, i % 2 ? greenDark : green);
      if (snow && i === 0) this.tri(x - w * 0.15, top + 17 * s, x + w * 0.15, top + 17 * s, x, top, snow);
    }
  }

  flower(x, y, s, petal, centre) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      this.circ(x + Math.cos(a) * 8 * s, y + Math.sin(a) * 8 * s, 7 * s, petal);
    }
    this.circ(x, y, 5.5 * s, centre);
  }

  // Sitting cat silhouette with ears and a curled tail. `flip` mirrors it.
  cat(x, y, s, fill, flip = 1) {
    this.save();
    this.translate(x, y);
    this.scale(flip * s, s);
    this.ell(0, 0, 26, 20, fill); // haunches
    this.ell(10, -16, 17, 22, fill); // chest
    this.circ(14, -42, 15, fill); // head
    this.tri(2, -52, 6, -68, 14, -55, fill); // ear
    this.tri(18, -55, 27, -68, 29, -50, fill); // ear
    this.arc(-24, 6, 20, Math.PI * 0.9, Math.PI * 1.9, fill, 8); // tail curl
    this.rect(2, -18, 9, 36, fill); // front leg
    this.ell(10, 18, 13, 6, fill); // paw
    this.restore();
  }

  // Hanging paper lantern with ribs and a tassel.
  lantern(x, y, s, body, rib) {
    this.line(x, y - 34 * s, x, y - 18 * s, 'rgba(30,20,40,0.8)', 2);
    this.ell(x, y, 20 * s, 24 * s, body);
    for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
      this.ell(x + k * 20 * s, y, 3.2 * s, 23 * s, rib);
    }
    this.rect(x - 8 * s, y - 27 * s, 16 * s, 6 * s, '#8a5a2b');
    this.rect(x - 8 * s, y + 21 * s, 16 * s, 6 * s, '#8a5a2b');
    this.line(x, y + 27 * s, x, y + 42 * s, '#d94f4f', 3);
    this.circ(x, y + 45 * s, 3.5 * s, '#d94f4f');
  }

  // String of bunting between two points, sagging in the middle.
  bunting(x1, y1, x2, y2, sag, colours, flags = 9) {
    const c = this.c;
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
    c.strokeStyle = 'rgba(40,28,50,0.75)';
    c.lineWidth = 2.5;
    c.stroke();
    for (let i = 0; i < flags; i++) {
      const t = (i + 0.5) / flags;
      const qx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
      const qy = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
      this.tri(qx - 13, qy, qx + 13, qy, qx, qy + 30, colours[i % colours.length]);
    }
  }

  // Lit window with cross frame.
  windowLit(x, y, w, h, glass, frame) {
    this.box(x, y, w, h, 4, glass, frame, 4);
    this.line(x + w / 2, y + 2, x + w / 2, y + h - 2, frame, 3);
    this.line(x + 2, y + h / 2, x + w - 2, y + h / 2, frame, 3);
  }

  // Striped awning with a scalloped hem.
  awning(x, y, w, h, colourA, colourB) {
    const stripes = Math.max(8, Math.round(w / 36));
    const sw = w / stripes;
    for (let i = 0; i < stripes; i++) {
      const col = i % 2 ? colourB : colourA;
      this.poly(
        [[x + i * sw, y], [x + (i + 1) * sw, y], [x + (i + 1) * sw + 8, y + h], [x + i * sw - 8, y + h]],
        col,
        'rgba(90,50,40,0.28)',
        1.5,
      );
      this.circ(x + i * sw + sw / 2, y + h, sw / 2, col);
    }
  }

  // Wooden crate with crossed planks.
  crate(x, y, s, wood, edge) {
    this.box(x, y, s, s, 3, wood, edge, 3);
    this.line(x + 3, y + 3, x + s - 3, y + s - 3, edge, 3);
    this.line(x + s - 3, y + 3, x + 3, y + s - 3, edge, 3);
    this.rect(x, y + s * 0.42, s, s * 0.16, edge);
  }

  barrel(x, y, w, h, wood, band) {
    this.box(x, y, w, h, w * 0.32, wood);
    this.rect(x - 1, y + h * 0.18, w + 2, 6, band);
    this.rect(x - 1, y + h * 0.72, w + 2, 6, band);
    this.line(x + w / 2, y + 4, x + w / 2, y + h - 4, band, 2);
  }

  // Speckle field: stars, snow, dust, gravel — seeded, so identical twins.
  speckles(count, x, y, w, h, colour, rMax = 2.4) {
    for (let i = 0; i < count; i++) {
      const px = x + this.rng() * w;
      const py = y + this.rng() * h;
      const r = 0.8 + this.rng() * rMax;
      this.circ(px, py, r, colour);
    }
  }
}
