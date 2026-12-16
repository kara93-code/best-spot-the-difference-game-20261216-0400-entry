// Painting primitives for the night market: every lantern, stall, crate and
// cat in Lantern Row is drawn from these small named pieces, so both pictures
// of a corner share one hand and one style. Coordinates are picture space
// (600x440). `t` is seconds since boot, for lantern sway and steam drift.

export const INK = 'rgba(26,18,48,0.85)';
export const CREAM = '#f6ead2';
export const AMBER = '#ffb054';
export const LANTERN_RED = '#e4572e';
export const LANTERN_GOLD = '#f2b134';
export const LANTERN_TEAL = '#2a9d8f';
export const LANTERN_PINK = '#ef7aa5';
export const LANTERN_JADE = '#57b26a';
export const LANTERN_VIOLET = '#8e6cc8';

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function fillRound(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  roundedRect(ctx, x, y, w, h, r);
  ctx.fill();
}

export function disc(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function oval(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function polygon(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

export function writeText(ctx, text, x, y, size, colour, align = 'center', weight = 'bold') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function softGlow(ctx, x, y, r, colour) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'rgba(255,176,84,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function paintStars(ctx, seed, count, maxY) {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * 600;
    const y = rand() * maxY;
    const r = 0.7 + rand() * 1.3;
    ctx.fillStyle = `rgba(255,244,214,${0.35 + rand() * 0.55})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintMoon(ctx, x, y, flipped) {
  softGlow(ctx, x, y, 52, 'rgba(255,240,200,0.35)');
  disc(ctx, x, y, 21, '#f7e8bd');
  disc(ctx, x + (flipped ? -9 : 9), y - 4, 18, '#2a2358');
  disc(ctx, x - 6, y + 8, 3, 'rgba(214,192,140,0.8)');
  disc(ctx, x + 3, y + 13, 2, 'rgba(214,192,140,0.8)');
}

// One ribbed paper lantern with cap, tassel and a halo of light.
export function paintLantern(ctx, x, y, r, colour, t = 0, shape = 'round') {
  const sway = Math.sin(t * 1.4 + x * 0.05) * 1.6;
  const cx = x + sway;
  softGlow(ctx, cx, y, r * 2.6, 'rgba(255,190,100,0.30)');
  const ry = shape === 'long' ? r * 1.55 : r * 0.86;
  const rx = shape === 'long' ? r * 0.72 : r;
  const body = ctx.createRadialGradient(cx - rx * 0.35, y - ry * 0.35, 2, cx, y, rx * 1.25);
  body.addColorStop(0, '#fff3d6');
  body.addColorStop(0.35, colour);
  body.addColorStop(1, shade(colour, -46));
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,20,0.45)';
  ctx.lineWidth = 1.1;
  for (const f of [-0.62, -0.32, 0, 0.32, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(cx, y, Math.max(1.5, rx * Math.sqrt(1 - f * f) * 0.98), ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  fillRound(ctx, cx - rx * 0.42, y - ry - 4, rx * 0.84, 6, 2, '#5a3410');
  fillRound(ctx, cx - rx * 0.42, y + ry - 2, rx * 0.84, 6, 2, '#5a3410');
  strokeLine(ctx, cx, y + ry + 4, cx, y + ry + 13, '#c94f30', 2.4);
  disc(ctx, cx, y + ry + 15, 2.6, '#c94f30');
}

export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amount);
  const g = clamp(((n >> 8) & 255) + amount);
  const b = clamp((n & 255) + amount);
  return `rgb(${r},${g},${b})`;
}

// A sagging string of lanterns between two points. `skip` drops one index
// (leaving its hook), `recolour` maps an index to a different colour.
export function paintLanternString(ctx, x1, y1, x2, y2, sag, count, colours, t, options = {}) {
  ctx.strokeStyle = 'rgba(20,14,40,0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const f = count === 1 ? 0.5 : i / (count - 1);
    const x = (1 - f) * (1 - f) * x1 + 2 * (1 - f) * f * ((x1 + x2) / 2) + f * f * x2;
    const y = (1 - f) * (1 - f) * y1 + 2 * (1 - f) * f * (Math.max(y1, y2) + sag * 2) + f * f * y2;
    strokeLine(ctx, x, y, x, y + 9, INK, 1.4);
    if (options.skip === i) continue;
    const colour = options.recolour?.[i] ?? colours[i % colours.length];
    paintLantern(ctx, x, y + 24, options.radius ?? 13, colour, t);
  }
}

export function paintBulbString(ctx, x1, y1, x2, y2, sag, count, options = {}) {
  ctx.strokeStyle = 'rgba(20,14,40,0.9)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const f = count === 1 ? 0.5 : i / (count - 1);
    const x = (1 - f) * (1 - f) * x1 + 2 * (1 - f) * f * ((x1 + x2) / 2) + f * f * x2;
    const y = (1 - f) * (1 - f) * y1 + 2 * (1 - f) * f * (Math.max(y1, y2) + sag * 2) + f * f * y2;
    strokeLine(ctx, x, y, x, y + 7, INK, 1.2);
    if (options.skip === i) {
      disc(ctx, x, y + 11, 4, '#4a4270');
    } else {
      softGlow(ctx, x, y + 11, 17, 'rgba(255,205,120,0.5)');
      disc(ctx, x, y + 11, 4.4, '#ffe6ae');
    }
  }
}

export function paintBunting(ctx, x1, y1, x2, y2, sag, colours, skipIndex = -1) {
  ctx.strokeStyle = 'rgba(20,14,40,0.85)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.stroke();
  const count = 9;
  for (let i = 0; i < count; i++) {
    if (i === skipIndex) continue;
    const f = (i + 0.5) / count;
    const x = (1 - f) * (1 - f) * x1 + 2 * (1 - f) * f * ((x1 + x2) / 2) + f * f * x2;
    const y = (1 - f) * (1 - f) * y1 + 2 * (1 - f) * f * (Math.max(y1, y2) + sag * 2) + f * f * y2;
    polygon(ctx, [[x - 10, y], [x + 10, y + 2], [x, y + 22]], colours[i % colours.length]);
  }
}

export function paintRoofline(ctx, seed, baseY, colour) {
  const rand = seededRandom(seed);
  let x = -10;
  while (x < 610) {
    const w = 58 + rand() * 76;
    const h = 34 + rand() * 58;
    ctx.fillStyle = colour;
    ctx.fillRect(x, baseY - h, w, h + 40);
    polygon(ctx, [[x - 5, baseY - h], [x + w / 2, baseY - h - 17 - rand() * 12], [x + w + 5, baseY - h]], shade(colour, -14));
    for (let wy = baseY - h + 13; wy < baseY + 22; wy += 19) {
      for (let wx = x + 9; wx < x + w - 10; wx += 17) {
        if (rand() > 0.46) {
          ctx.fillStyle = rand() > 0.25 ? 'rgba(255,205,120,0.92)' : 'rgba(170,220,255,0.75)';
          ctx.fillRect(wx, wy, 8, 11);
        }
      }
    }
    x += w + 3;
  }
}

export function paintWindow(ctx, x, y, w, h, lit, curtain = null) {
  fillRound(ctx, x - 3, y - 3, w + 6, h + 6, 3, '#3d2c18');
  ctx.fillStyle = lit ? '#ffd98a' : '#2c2752';
  ctx.fillRect(x, y, w, h);
  if (lit) softGlow(ctx, x + w / 2, y + h / 2, w * 1.15, 'rgba(255,205,120,0.35)');
  if (curtain) {
    ctx.fillStyle = curtain;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w * 0.34, y);
    ctx.quadraticCurveTo(x + w * 0.16, y + h * 0.55, x + w * 0.3, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w, y);
    ctx.lineTo(x + w * 0.66, y);
    ctx.quadraticCurveTo(x + w * 0.84, y + h * 0.55, x + w * 0.7, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  }
  strokeLine(ctx, x + w / 2, y, x + w / 2, y + h, 'rgba(61,44,24,0.8)', 2);
  strokeLine(ctx, x, y + h / 2, x + w, y + h / 2, 'rgba(61,44,24,0.55)', 1.6);
}

export function paintAwning(ctx, x, y, w, colours, stripeOverride = null) {
  const stripes = 9;
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = stripeOverride?.[i] ?? colours[i % colours.length];
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y + 26);
    ctx.lineTo(x + i * sw + 7, y);
    ctx.lineTo(x + (i + 1) * sw + 7, y);
    ctx.lineTo(x + (i + 1) * sw, y + 26);
    ctx.arc(x + (i + 0.5) * sw, y + 26, sw / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,220,160,0.16)';
  ctx.fillRect(x, y + 24, w, 4);
}

export function paintStallCounter(ctx, x, y, w, bodyColour, trimColour) {
  fillRound(ctx, x, y, w, 62, 4, bodyColour);
  ctx.fillStyle = trimColour;
  ctx.fillRect(x - 4, y - 7, w + 8, 10);
  ctx.strokeStyle = 'rgba(30,18,8,0.5)';
  ctx.lineWidth = 1.4;
  for (let px = x + 18; px < x + w - 8; px += 24) {
    ctx.beginPath();
    ctx.moveTo(px, y + 8);
    ctx.lineTo(px, y + 56);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,230,190,0.10)';
  ctx.fillRect(x, y + 3, w, 8);
}

export function paintCrate(ctx, x, y, w, h, label = null) {
  fillRound(ctx, x, y, w, h, 3, '#8a5a24');
  ctx.strokeStyle = 'rgba(52,32,10,0.75)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  strokeLine(ctx, x + 3, y + h / 2, x + w - 3, y + h / 2, 'rgba(52,32,10,0.6)', 2);
  if (label !== null) {
    fillRound(ctx, x + w / 2 - 13, y + h / 2 - 12, 26, 24, 3, '#e8dcc0');
    writeText(ctx, label, x + w / 2, y + h / 2 + 1, 17, '#5a3410');
  }
}

export function paintJar(ctx, x, y, r, colour, lidColour = '#5a3410') {
  oval(ctx, x, y, r, r * 1.12, colour);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.36, y - r * 0.3, r * 0.24, r * 0.5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  fillRound(ctx, x - r * 0.55, y - r * 1.28, r * 1.1, 6, 2, lidColour);
}

export function paintBowlStack(ctx, x, y, count, colour = '#e8eef2') {
  for (let i = 0; i < count; i++) {
    const by = y - i * 11;
    ctx.fillStyle = i % 2 ? shade(colour, -22) : colour;
    ctx.beginPath();
    ctx.moveTo(x - 19, by);
    ctx.quadraticCurveTo(x, by + 17, x + 19, by);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a6ea5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 19, by);
    ctx.lineTo(x + 19, by);
    ctx.stroke();
  }
}

export function paintFruitPile(ctx, x, y, colour, rows = 3, topMissing = false) {
  const r = 11;
  for (let row = 0; row < rows; row++) {
    const n = rows + 2 - row;
    for (let i = 0; i < n; i++) {
      if (topMissing && row === rows - 1 && i === Math.floor(n / 2)) continue;
      const fx = x + (i - (n - 1) / 2) * (r * 1.72);
      const fy = y - row * (r * 1.45);
      disc(ctx, fx, fy, r, colour);
      disc(ctx, fx - 3.5, fy - 3.5, 3.2, 'rgba(255,255,255,0.4)');
      strokeLine(ctx, fx, fy - r, fx + 2, fy - r - 4, '#3d6b35', 1.8);
    }
  }
}

export function paintFlowerBucket(ctx, x, y, flowerColour, seed = 7) {
  const rand = seededRandom(seed);
  polygon(ctx, [[x - 17, y], [x + 17, y], [x + 13, y + 34], [x - 13, y + 34]], '#4a5a78');
  ctx.fillStyle = '#64779c';
  ctx.fillRect(x - 17, y, 34, 6);
  for (let i = 0; i < 9; i++) {
    const fx = x - 16 + rand() * 32;
    const fy = y - 8 - rand() * 24;
    strokeLine(ctx, x + (fx - x) * 0.4, y + 2, fx, fy, '#3d6b35', 1.8);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      disc(ctx, fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4.6, flowerColour);
    }
    disc(ctx, fx, fy, 3.4, '#ffd98a');
  }
}

export function paintPerson(ctx, x, y, scale, coat, hat = null, skin = '#e8b58c') {
  const s = scale;
  polygon(ctx, [[x - 13 * s, y], [x - 9 * s, y - 44 * s], [x + 9 * s, y - 44 * s], [x + 14 * s, y]], coat);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x - 2 * s, y - 44 * s, 4 * s, 44 * s);
  disc(ctx, x, y - 54 * s, 10 * s, skin);
  ctx.fillStyle = '#2c2038';
  ctx.beginPath();
  ctx.arc(x, y - 57 * s, 10 * s, Math.PI, Math.PI * 2);
  ctx.fill();
  if (hat) {
    oval(ctx, x, y - 63 * s, 16 * s, 4.5 * s, hat);
    fillRound(ctx, x - 9 * s, y - 74 * s, 18 * s, 12 * s, 4 * s, hat);
  }
  strokeLine(ctx, x - 10 * s, y - 40 * s, x - 17 * s, y - 18 * s, coat, 6 * s);
  strokeLine(ctx, x + 10 * s, y - 40 * s, x + 17 * s, y - 20 * s, coat, 6 * s);
}

export function paintCat(ctx, x, y, colour = '#3a3350', sleeping = false) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (sleeping) {
    ctx.arc(x + 14, y - 4, 13, Math.PI * 0.15, Math.PI * 1.25);
  } else {
    ctx.moveTo(x + 17, y - 6);
    ctx.quadraticCurveTo(x + 32, y - 20, x + 27, y - 38);
  }
  ctx.stroke();
  oval(ctx, x, y - 9, 21, 12, colour);
  disc(ctx, x - 17, y - 19, 10.5, colour);
  polygon(ctx, [[x - 25, y - 25], [x - 23, y - 36], [x - 16, y - 28]], colour);
  polygon(ctx, [[x - 13, y - 28], [x - 8, y - 37], [x - 5, y - 26]], colour);
  if (!sleeping) {
    disc(ctx, x - 20, y - 20, 1.9, '#ffd98a');
    disc(ctx, x - 13, y - 20, 1.9, '#ffd98a');
  } else {
    strokeLine(ctx, x - 22, y - 19, x - 16, y - 19, '#ffd98a', 1.6);
  }
  oval(ctx, x - 8, y + 1, 8, 4, colour);
  oval(ctx, x + 11, y + 1, 8, 4, colour);
}

export function paintBicycle(ctx, x, y, basketFlowers) {
  ctx.strokeStyle = '#d8d2e8';
  ctx.lineWidth = 3;
  for (const wx of [x - 34, x + 36]) {
    ctx.beginPath();
    ctx.arc(wx, y, 21, 0, Math.PI * 2);
    ctx.stroke();
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      strokeLine(ctx, wx, y, wx + Math.cos(a) * 20, y + Math.sin(a) * 20, 'rgba(216,210,232,0.55)', 1.2);
    }
  }
  ctx.strokeStyle = '#c94f30';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.lineTo(x - 6, y - 30);
  ctx.lineTo(x + 30, y - 34);
  ctx.lineTo(x + 36, y);
  ctx.moveTo(x - 6, y - 30);
  ctx.lineTo(x + 2, y);
  ctx.lineTo(x - 34, y);
  ctx.moveTo(x + 2, y);
  ctx.lineTo(x + 30, y - 34);
  ctx.stroke();
  strokeLine(ctx, x - 12, y - 34, x + 2, y - 34, INK, 4);
  strokeLine(ctx, x + 30, y - 34, x + 38, y - 44, INK, 3.4);
  polygon(ctx, [[x + 34, y - 42], [x + 58, y - 42], [x + 54, y - 24], [x + 38, y - 24]], '#a5712f');
  if (basketFlowers) {
    for (const [fx, fy, c] of [[40, -48, '#ef7aa5'], [48, -52, '#f2b134'], [55, -47, '#e4572e'], [45, -44, '#fff3d6']]) {
      disc(ctx, x + fx, y + fy, 5.4, c);
      disc(ctx, x + fx, y + fy, 2, '#ffd98a');
    }
  }
}

export function paintSignBoard(ctx, x, y, w, h, text, board = '#4a2c14', ink = '#ffd98a', size = 17) {
  fillRound(ctx, x - w / 2, y - h / 2, w, h, 5, board);
  ctx.strokeStyle = 'rgba(255,217,138,0.65)';
  ctx.lineWidth = 1.6;
  roundedRect(ctx, x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, 4);
  ctx.stroke();
  writeText(ctx, text, x, y + 1, size, ink);
}

export function paintSteam(ctx, x, y, t, strength = 1) {
  ctx.strokeStyle = `rgba(240,246,255,${0.55 * strength})`;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (const off of [-13, 0, 13]) {
    const drift = Math.sin(t * 2.1 + off) * 4;
    ctx.beginPath();
    ctx.moveTo(x + off, y);
    ctx.bezierCurveTo(x + off - 7 + drift, y - 14, x + off + 8 + drift, y - 24, x + off + drift, y - 40);
    ctx.stroke();
  }
}

export function paintStool(ctx, x, y, colour) {
  oval(ctx, x, y, 21, 7, colour);
  oval(ctx, x, y - 3, 21, 7, shade(colour, 26));
  for (const dx of [-14, 14]) strokeLine(ctx, x + dx, y + 3, x + dx * 1.25, y + 26, shade(colour, -30), 4.4);
}

export function paintUmbrella(ctx, x, y, r, colours, panelOverride = null) {
  const panels = 8;
  for (let i = 0; i < panels; i++) {
    const a1 = Math.PI + (i / panels) * Math.PI;
    const a2 = Math.PI + ((i + 1) / panels) * Math.PI;
    ctx.fillStyle = panelOverride?.[i] ?? colours[i % colours.length];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, a1, a2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(30,20,50,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI, Math.PI * 2);
  ctx.stroke();
  strokeLine(ctx, x, y, x, y + r * 1.5, '#5a4632', 4);
  disc(ctx, x, y - r - 3, 4, '#ffd98a');
}

export function paintPlantPot(ctx, x, y, flowerColour) {
  polygon(ctx, [[x - 15, y], [x + 15, y], [x + 11, y + 24], [x - 11, y + 24]], '#a5502e');
  ctx.fillStyle = '#c1653a';
  ctx.fillRect(x - 16, y - 5, 32, 7);
  for (const [dx, dy] of [[-13, -16], [0, -24], [13, -15], [-6, -11], [7, -12]]) {
    oval(ctx, x + dx, y + dy, 10, 6, '#3d7a44');
  }
  for (const [dx, dy] of [[-11, -20], [2, -27], [12, -18]]) {
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      disc(ctx, x + dx + Math.cos(a) * 4, y + dy + Math.sin(a) * 4, 3.8, flowerColour);
    }
    disc(ctx, x + dx, y + dy, 2.8, '#ffd98a');
  }
}

export function paintCobbles(ctx, y, colour, seed = 31) {
  const rand = seededRandom(seed);
  ctx.fillStyle = colour;
  ctx.fillRect(0, y, 600, 440 - y);
  for (let row = 0; row < 5; row++) {
    const cy = y + 14 + row * 19;
    for (let x = (row % 2) * 24; x < 620; x += 48) {
      ctx.fillStyle = `rgba(255,230,200,${0.045 + rand() * 0.05})`;
      ctx.beginPath();
      ctx.ellipse(x + rand() * 8, cy, 21, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const sheen = ctx.createLinearGradient(0, y, 0, 440);
  sheen.addColorStop(0, 'rgba(255,190,110,0.20)');
  sheen.addColorStop(1, 'rgba(20,14,48,0.25)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, y, 600, 440 - y);
}

export function paintPuddle(ctx, x, y, rx, colour = 'rgba(150,180,255,0.35)') {
  oval(ctx, x, y, rx, rx * 0.22, colour);
  oval(ctx, x - rx * 0.3, y - 2, rx * 0.4, rx * 0.09, 'rgba(255,220,170,0.4)');
}

export function paintBird(ctx, x, y, colour = '#2c2752') {
  oval(ctx, x, y, 13, 9, colour);
  disc(ctx, x + 11, y - 8, 7, colour);
  polygon(ctx, [[x + 17, y - 9], [x + 26, y - 6], [x + 17, y - 4]], '#f2b134');
  polygon(ctx, [[x - 11, y - 2], [x - 25, y - 10], [x - 20, y + 4]], colour);
  disc(ctx, x + 13, y - 9, 1.8, '#fff3d6');
  strokeLine(ctx, x - 2, y + 8, x - 2, y + 15, '#f2b134', 2);
  strokeLine(ctx, x + 5, y + 8, x + 5, y + 15, '#f2b134', 2);
}
