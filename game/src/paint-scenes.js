// Painting the six corners of the market. Each painter draws one place in
// full — sky, roofs, stalls, goods, people, foreground — and reads the
// `changed` set for the small events that separate 7:11 PM from 7:04 PM.
// The same painter makes both pictures, so nothing differs except the
// named changes in scenes.js.

import {
  AMBER, CREAM, INK, LANTERN_GOLD, LANTERN_JADE, LANTERN_PINK, LANTERN_RED,
  LANTERN_TEAL, LANTERN_VIOLET, disc, fillRound, oval, paintAwning, paintBird,
  paintBicycle, paintBowlStack, paintBunting, paintBulbString, paintCat,
  paintCobbles, paintCrate, paintFlowerBucket, paintFruitPile, paintJar,
  paintLantern, paintLanternString, paintMoon, paintPerson, paintPlantPot,
  paintPuddle, paintRoofline, paintSignBoard, paintStars, paintSteam,
  paintStool, paintStallCounter, paintUmbrella, paintWindow, polygon,
  roundedRect, seededRandom, shade, softGlow, strokeLine, writeText,
} from './paint-primitives.js';

const LANTERN_MIX = [LANTERN_RED, LANTERN_GOLD, LANTERN_TEAL, LANTERN_PINK, LANTERN_GOLD, LANTERN_VIOLET];

function paintSky(ctx, top, horizon, seed) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, top);
  gradient.addColorStop(0.62, horizon);
  gradient.addColorStop(1, '#3a2a55');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 600, 440);
  paintStars(ctx, seed, 70, 150);
  softGlow(ctx, 300, 210, 330, 'rgba(255,170,90,0.16)');
}

function paintSideBuilding(ctx, x, w, topY, colour, seed) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, topY, w, 440 - topY);
  polygon(ctx, [[x - 6, topY], [x + w / 2, topY - 30], [x + w + 6, topY]], shade(colour, -18));
  const rand = seededRandom(seed);
  for (let wy = topY + 24; wy < 330; wy += 44) {
    for (let wx = x + 14; wx < x + w - 24; wx += 38) {
      if (rand() > 0.38) paintWindow(ctx, wx, wy, 20, 28, rand() > 0.3);
    }
  }
}

// ---------------------------------------------------------------- corner 1
function paintLanternGate(ctx, changed, t) {
  paintSky(ctx, '#241d52', '#6b3a63', 11);
  paintMoon(ctx, 536, 52, false);
  paintRoofline(ctx, 21, 196, '#2e2456');
  paintSideBuilding(ctx, -8, 150, 118, '#3d2c5e', 31);
  paintSideBuilding(ctx, 458, 150, 108, '#453064', 41);
  paintWindow(ctx, 502, 146, 28, 44, !changed.has('gate-window'));

  // The gate itself: two pillars, a beam, and the market's name.
  for (const px of [182, 390]) {
    fillRound(ctx, px, 118, 28, 238, 5, '#7a2e22');
    ctx.fillStyle = '#93392a';
    ctx.fillRect(px + 4, 118, 7, 238);
    fillRound(ctx, px - 6, 356, 40, 20, 4, '#5a4632');
    paintLantern(ctx, px + 14, 196, 15, LANTERN_RED, t);
    paintLantern(ctx, px + 14, 262, 13, LANTERN_GOLD, t);
  }
  fillRound(ctx, 158, 88, 284, 34, 7, '#7a2e22');
  fillRound(ctx, 168, 80, 264, 14, 6, '#93392a');
  writeText(ctx, 'L A N T E R N   R O W', 300, 106, 21, '#ffd98a');
  strokeLine(ctx, 300, 122, 300, 136, INK, 2.4);
  paintSignBoard(ctx, 300, 152, 44, 34, changed.has('gate-number') ? '9' : '7', '#4a2c14', '#ffd98a', 22);

  // Market street beyond the gate.
  polygon(ctx, [[210, 440], [258, 300], [342, 300], [396, 440]], '#4a3a63');
  for (let i = 0; i < 6; i++) {
    const y = 318 + i * 21;
    const w = 34 + i * 13;
    oval(ctx, 300, y, w, 6, 'rgba(255,220,170,0.13)');
  }
  paintLanternString(ctx, 228, 196, 372, 196, 14, 5, LANTERN_MIX, t, { radius: 10 });
  paintLanternString(ctx, 238, 238, 362, 238, 10, 5, LANTERN_MIX, t, { radius: 8 });
  for (const [sx, colour] of [[232, '#31556e'], [368, '#7a3a54']]) {
    polygon(ctx, [[sx - 26, 300], [sx, 268], [sx + 26, 300]], colour);
    ctx.fillStyle = '#3d2c4e';
    ctx.fillRect(sx - 22, 300, 44, 34);
    paintLantern(ctx, sx, 292, 8, LANTERN_GOLD, t);
  }
  paintPerson(ctx, 282, 356, 0.82, '#31556e', '#d8c9a8');
  paintPerson(ctx, 326, 368, 0.92, '#7a3a54', null);
  paintPerson(ctx, 300, 332, 0.62, '#3d6b5a', '#f2b134');

  paintCobbles(ctx, 356, '#3c315e', 51);
  paintLanternString(ctx, 16, 38, 584, 38, 18, 9, LANTERN_MIX, t, {
    radius: 13,
    recolour: changed.has('gate-lantern') ? { 1: LANTERN_TEAL } : {},
  });
  paintBunting(ctx, 410, 168, 562, 150, 16, [LANTERN_RED, LANTERN_GOLD, LANTERN_TEAL, LANTERN_PINK],
    changed.has('gate-flag') ? 2 : -1);
  paintBunting(ctx, 190, 168, 44, 152, 15, [LANTERN_GOLD, LANTERN_PINK, LANTERN_TEAL, LANTERN_RED]);

  // Left stall with pickle jars; right stall with hanging charms.
  paintAwning(ctx, 14, 238, 164, ['#c94f30', '#f6ead2']);
  strokeLine(ctx, 24, 264, 24, 362, '#5a4632', 5);
  strokeLine(ctx, 168, 264, 168, 362, '#5a4632', 5);
  paintStallCounter(ctx, 18, 300, 156, '#6b4214', '#8a5a24');
  const jarXs = changed.has('gate-jars') ? [106, 150] : [98, 128, 156];
  jarXs.forEach((jx, i) => paintJar(ctx, jx, 292, 13, ['#7a9a3d', '#c94f30', '#e0a32e'][i % 3]));
  paintSignBoard(ctx, 50, 284, 56, 26, 'PICKLES', '#31556e', CREAM, 11);
  paintPerson(ctx, 96, 300, 0.9, '#31556e', '#e8dcc0');

  paintAwning(ctx, 424, 238, 164, [LANTERN_TEAL, '#f6ead2']);
  strokeLine(ctx, 434, 264, 434, 362, '#5a4632', 5);
  strokeLine(ctx, 578, 264, 578, 362, '#5a4632', 5);
  paintStallCounter(ctx, 428, 300, 156, '#54401e', '#77602c');
  for (let i = 0; i < 6; i++) {
    const cx = 448 + i * 24;
    strokeLine(ctx, cx, 266, cx, 282, INK, 1.4);
    polygon(ctx, [[cx, 282], [cx + 8, 294], [cx, 306], [cx - 8, 294]], LANTERN_MIX[i % LANTERN_MIX.length]);
  }
  paintFruitPile(ctx, 506, 296, '#e4572e', 2);
  paintPerson(ctx, 548, 300, 0.9, '#7a3a54', '#ffd98a');

  paintBicycle(ctx, 58, 398, !changed.has('gate-basket'));
  paintCrate(ctx, 438, 356, 80, 46);
  paintCrate(ctx, 524, 374, 62, 34);
  if (!changed.has('gate-cat')) paintCat(ctx, 478, 358, '#d98a4a');
  paintPuddle(ctx, 300, 420, 74);
  paintPuddle(ctx, 150, 428, 44);
}

// ---------------------------------------------------------------- corner 2
function paintNoodleRow(ctx, changed, t) {
  paintSky(ctx, '#2a1e52', '#7a3a52', 61);
  paintRoofline(ctx, 71, 170, '#33265c');
  paintSideBuilding(ctx, -14, 96, 130, '#3d2c5e', 81);
  paintSideBuilding(ctx, 518, 96, 122, '#453064', 91);
  paintLanternString(ctx, 30, 12, 570, 12, 10, 9, LANTERN_MIX, t, { radius: 10 });
  paintSignBoard(ctx, 300, 74, 252, 40, 'NOODLES · SOUP · TEA', '#7a2e22', '#ffd98a', 21);

  // The great stall.
  for (const px of [96, 496]) strokeLine(ctx, px, 140, px, 372, '#5a4632', 7);
  paintAwning(ctx, 82, 112, 436, ['#c94f30', '#f6ead2'],
    changed.has('noodle-awning') ? { 6: LANTERN_TEAL } : null);
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(96, 238, 408, 64);
  for (let i = 0; i < 7; i++) {
    const sx = 122 + i * 58;
    fillRound(ctx, sx, 250, 42, 8, 2, '#6b4a2a');
    paintJar(ctx, sx + 10, 244, 8, LANTERN_MIX[i % LANTERN_MIX.length]);
    paintJar(ctx, sx + 29, 244, 8, LANTERN_MIX[(i + 2) % LANTERN_MIX.length]);
  }
  const menus = [['TEA', '9'], ['SOUP', changed.has('noodle-menu') ? '17' : '12'], ['DUMPLING', '14'], ['EGG', '7']];
  menus.forEach(([word, price], i) => {
    const mx = 172 + i * 90;
    strokeLine(ctx, mx, 146, mx, 178, INK, 1.6);
    fillRound(ctx, mx - 33, 178, 66, 48, 4, '#f0e2c4');
    writeText(ctx, word, mx, 191, 11, '#7a2e22');
    writeText(ctx, price, mx, 211, 21, '#2c2752');
  });
  for (let i = 0; i < 5; i++) {
    const gx = 128 + i * 88;
    strokeLine(ctx, gx, 146, gx, 160, '#3d6b35', 2);
    for (let b = 0; b < 4; b++) disc(ctx, gx + (b % 2 ? 5 : -5), 166 + b * 9, 5, '#efe6d0');
  }

  paintPerson(ctx, 300, 304, 1.18, '#e8eef2', '#f6ead2');
  fillRound(ctx, 286, 222, 28, 7, 3, changed.has('noodle-hat') ? '#c94f30' : LANTERN_TEAL);
  paintPerson(ctx, 402, 304, 1.02, '#31556e', '#d8c9a8');

  paintStallCounter(ctx, 90, 300, 420, '#6b4214', '#96682c');
  // Broth pot, chili jar, bowl stack along the counter.
  fillRound(ctx, 146, 272, 64, 30, 6, '#8b93a5');
  oval(ctx, 178, 272, 32, 8, '#c9cfda');
  oval(ctx, 178, 272, 25, 5.5, '#e0a32e');
  if (!changed.has('noodle-steam')) paintSteam(ctx, 178, 260, t);
  paintJar(ctx, 352, 292, 13, changed.has('noodle-chili') ? '#57b26a' : '#c22e2e');
  paintJar(ctx, 326, 294, 10, '#e0a32e');
  paintJar(ctx, 378, 294, 10, '#7a9a3d');
  paintBowlStack(ctx, 452, 300, changed.has('noodle-bowls') ? 4 : 3);
  paintBowlStack(ctx, 252, 300, 2, '#f6ead2');
  for (const bx of [222, 286, 414]) {
    oval(ctx, bx, 296, 17, 6, '#e8eef2');
    oval(ctx, bx, 294, 13, 4.5, '#e0a32e');
    strokeLine(ctx, bx + 4, 292, bx + 18, 278, '#8a5a24', 2.4);
    strokeLine(ctx, bx + 9, 293, bx + 22, 281, '#8a5a24', 2.4);
  }
  if (!changed.has('noodle-lantern')) paintLantern(ctx, 528, 196, 16, LANTERN_RED, t);
  else strokeLine(ctx, 528, 168, 528, 188, INK, 2);
  paintLantern(ctx, 72, 196, 16, LANTERN_GOLD, t);

  paintCobbles(ctx, 362, '#3c315e', 101);
  for (const [sx, colour] of [[150, '#c94f30'], [260, '#e0a32e'], [370, changed.has('noodle-stool') ? '#3a6ea5' : '#c94f30'], [480, '#2a9d8f']]) {
    paintStool(ctx, sx, 392, colour);
  }
  paintPerson(ctx, 104, 410, 0.95, '#7a3a54', null);
  paintPerson(ctx, 522, 412, 0.95, '#3d6b5a', '#d8c9a8');
  paintCrate(ctx, 24, 392, 58, 38);
  paintPuddle(ctx, 316, 428, 62);
}

// ---------------------------------------------------------------- corner 3
function paintFruitFlowerCarts(ctx, changed, t) {
  paintSky(ctx, '#2c2158', '#83506b', 111);
  paintMoon(ctx, 62, 54, false);
  paintRoofline(ctx, 121, 196, '#352a5e');
  paintLanternString(ctx, 20, 30, 580, 30, 16, 9, LANTERN_MIX, t, { radius: 11 });

  // Signpost between the carts, bird on top, arrow below.
  strokeLine(ctx, 300, 158, 300, 352, '#5a4632', 7);
  if (!changed.has('cart-bird')) paintBird(ctx, 300, 140, '#5a6ea8');
  fillRound(ctx, 252, 188, 96, 36, 5, '#4a2c14');
  const dir = changed.has('cart-arrow') ? -1 : 1;
  polygon(ctx, [
    [300 - 34 * dir, 198], [300 + 16 * dir, 198], [300 + 16 * dir, 190],
    [300 + 38 * dir, 206], [300 + 16 * dir, 222], [300 + 16 * dir, 214], [300 - 34 * dir, 214],
  ], '#ffd98a');

  paintUmbrella(ctx, 150, 168, 112, ['#f6ead2', '#c94f30']);
  paintUmbrella(ctx, 452, 168, 112, ['#f6ead2', LANTERN_TEAL],
    changed.has('cart-umbrella') ? { 4: LANTERN_VIOLET } : null);

  // Fruit cart.
  paintPerson(ctx, 196, 306, 0.95, '#7a5a1e', '#e8dcc0');
  fillRound(ctx, 28, 300, 262, 34, 5, '#6b4214');
  ctx.fillStyle = '#96682c';
  ctx.fillRect(24, 294, 270, 10);
  for (const py of [312, 324]) strokeLine(ctx, 34, py, 284, py, 'rgba(40,24,10,0.45)', 2.4);
  for (let px = 62; px < 290; px += 38) strokeLine(ctx, px, 302, px, 332, 'rgba(40,24,10,0.35)', 2);
  for (const wx of [72, 244]) {
    ctx.strokeStyle = '#3d2c18';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(wx, 356, 27, 0, Math.PI * 2);
    ctx.stroke();
    disc(ctx, wx, 356, 6, '#8a5a24');
  }
  paintFruitPile(ctx, 110, 292, '#f28c28', 3, changed.has('cart-oranges'));
  paintFruitPile(ctx, 172, 292, '#c22e2e', 3);
  for (let i = 0; i < 3; i++) {
    const mx = 206 + i * 30;
    oval(ctx, mx, 292, 17, 14, '#7ab648');
    if (!(changed.has('cart-melon') && i === 1)) {
      ctx.strokeStyle = '#4a7a34';
      ctx.lineWidth = 2.4;
      for (const off of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.ellipse(mx + off * 0.4, 292, Math.max(2, 15 - Math.abs(off)), 13, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
  // The weighing scale.
  strokeLine(ctx, 258, 294, 258, 246, '#8b93a5', 4);
  disc(ctx, 258, 232, 17, '#f0e2c4');
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(258, 232, 17, 0, Math.PI * 2);
  ctx.stroke();
  const needle = changed.has('cart-scale') ? -0.5 : -2.2;
  strokeLine(ctx, 258, 232, 258 + Math.cos(needle) * 13, 232 + Math.sin(needle) * 13, '#c22e2e', 2.6);
  disc(ctx, 258, 232, 3, '#5a4632');
  oval(ctx, 258, 252, 20, 6, '#c9cfda');

  // Flower cart.
  paintPerson(ctx, 404, 306, 0.95, '#7a3a54', '#ffd98a');
  fillRound(ctx, 316, 300, 258, 34, 5, '#54401e');
  ctx.fillStyle = '#77602c';
  ctx.fillRect(312, 294, 266, 10);
  for (const py of [312, 324]) strokeLine(ctx, 322, py, 568, py, 'rgba(40,24,10,0.45)', 2.4);
  for (let px = 350; px < 574; px += 38) strokeLine(ctx, px, 302, px, 332, 'rgba(40,24,10,0.35)', 2);
  for (const wx of [360, 532]) {
    ctx.strokeStyle = '#3d2c18';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(wx, 356, 27, 0, Math.PI * 2);
    ctx.stroke();
    disc(ctx, wx, 356, 6, '#8a5a24');
  }
  paintFlowerBucket(ctx, 356, 300, '#ef7aa5', 131);
  paintFlowerBucket(ctx, 414, 300, LANTERN_VIOLET, 141);
  paintFlowerBucket(ctx, 470, 300, changed.has('cart-flowers') ? '#ef7aa5' : '#f28c28', 151);
  paintFlowerBucket(ctx, 532, 300, '#e4572e', 161);

  paintSignBoard(ctx, 300, 262, 76, 30, 'MARKET', '#31556e', CREAM, 14);
  paintCobbles(ctx, 382, '#3c315e', 171);
  paintCrate(ctx, 52, 372, 68, 42, changed.has('cart-crate') ? '9' : '4');
  paintCrate(ctx, 132, 386, 56, 34);
  if (!changed.has('cart-bucket')) paintFlowerBucket(ctx, 520, 382, '#f2b134', 181);
  else oval(ctx, 520, 414, 26, 6, 'rgba(150,180,255,0.3)');
  paintFlowerBucket(ctx, 452, 390, '#ef7aa5', 191);
  paintPerson(ctx, 262, 420, 0.9, '#31556e', null);
  paintPuddle(ctx, 330, 428, 52);
}

// ---------------------------------------------------------------- corner 4
function paintTeaHouse(ctx, changed, t) {
  paintSky(ctx, '#221c4e', '#5e3a63', 201);
  paintMoon(ctx, 552, 48, false);
  paintRoofline(ctx, 211, 150, '#2e2456');
  paintLanternString(ctx, 14, 26, 586, 26, 14, 9, LANTERN_MIX, t, { radius: 11 });

  // The facade.
  ctx.fillStyle = '#4a3560';
  ctx.fillRect(40, 92, 520, 280);
  polygon(ctx, [[28, 94], [300, 52], [572, 94]], '#33244a');
  ctx.fillStyle = 'rgba(255,220,170,0.10)';
  ctx.fillRect(40, 92, 520, 10);
  fillRound(ctx, 228, 92, 144, 58, 6, '#4a2c14');
  ctx.strokeStyle = '#a5712f';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(233, 97, 134, 48);
  writeText(ctx, 'TEA HOUSE', 300, 112, 19, '#ffd98a');
  // The little cup painted under the name.
  const cupColour = changed.has('tea-sign') ? '#f2b134' : '#e8eef2';
  ctx.fillStyle = cupColour;
  ctx.beginPath();
  ctx.moveTo(284, 124);
  ctx.quadraticCurveTo(300, 146, 316, 124);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = cupColour;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(320, 130, 6, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  strokeLine(ctx, 282, 144, 318, 144, cupColour, 2.6);

  paintWindow(ctx, 112, 126, 56, 54, true, changed.has('tea-curtain') ? '#7a3a6e' : '#c94f30');
  paintWindow(ctx, 202, 126, 46, 54, true, '#2a9d8f');
  paintWindow(ctx, 360, 126, 46, 54, false);
  paintWindow(ctx, 434, 126, 56, 54, true, '#e0a32e');
  if (!changed.has('tea-window-cat')) paintCat(ctx, 462, 182, '#a86a3d');
  for (const wx of [112, 202, 360, 434]) paintPlantPot(ctx, wx + 24, 188, '#ef7aa5');

  // Balcony with railing, bulbs, plants and a drying towel.
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(52, 258, 496, 10);
  for (let bx = 60; bx < 548; bx += 16) strokeLine(ctx, bx, 216, bx, 258, '#8a6a42', 3);
  strokeLine(ctx, 52, 216, 548, 216, '#a5712f', 5);
  paintBulbString(ctx, 60, 188, 540, 188, 10, 11, { skip: changed.has('tea-bulb') ? 7 : -1 });
  paintPlantPot(ctx, 238, 232, changed.has('tea-plant') ? '#f6ead2' : '#e4572e');
  paintPlantPot(ctx, 452, 232, LANTERN_VIOLET);
  paintPlantPot(ctx, 120, 232, '#f2b134');
  fillRound(ctx, 322, 216, 36, 44, 3, '#e8eef2');
  ctx.fillStyle = 'rgba(42,157,143,0.55)';
  ctx.fillRect(322, 222, 36, 3);
  ctx.fillRect(322, 252, 36, 3);
  if (!changed.has('tea-towel')) {
    ctx.fillStyle = '#3a6ea5';
    ctx.fillRect(322, 238, 36, 9);
  }
  paintPerson(ctx, 168, 258, 0.85, '#31556e', null);
  paintPerson(ctx, 502, 258, 0.85, '#7a3a54', '#d8c9a8');

  // Ground floor: door, windows, menu.
  fillRound(ctx, 262, 282, 76, 90, 6, '#3d2c18');
  fillRound(ctx, 272, 292, 56, 80, 4, '#54401e');
  disc(ctx, 322, 334, 4, '#ffd98a');
  paintWindow(ctx, 96, 288, 62, 56, true, '#c94f30');
  paintWindow(ctx, 442, 288, 62, 56, true, '#2a9d8f');
  paintSignBoard(ctx, 206, 316, 62, 72, 'MENU', '#31556e', CREAM, 13);
  writeText(ctx, 'jasmine', 206, 336, 11, CREAM, 'center', 'normal');
  writeText(ctx, 'ginger', 206, 352, 11, CREAM, 'center', 'normal');
  paintLantern(ctx, 72, 262, 15, LANTERN_RED, t, changed.has('tea-lantern') ? 'long' : 'round');
  paintLantern(ctx, 528, 262, 15, LANTERN_GOLD, t);

  paintCobbles(ctx, 372, '#3c315e', 221);
  // Two tea tables in the street.
  for (const tx of [150, 452]) {
    oval(ctx, tx, 368, 52, 12, '#6b4a2a');
    oval(ctx, tx, 364, 52, 12, '#8a5f36');
    strokeLine(ctx, tx, 372, tx, 404, '#5a4632', 6);
    paintStool(ctx, tx - 66, 388, '#7a3a54');
    paintStool(ctx, tx + 66, 388, '#31556e');
  }
  // Teapot on the left table.
  const potColour = changed.has('tea-pot') ? '#9fc6b8' : '#c94f30';
  oval(ctx, 150, 352, 21, 15, potColour);
  polygon(ctx, [[166, 346], [184, 338], [170, 356]], potColour);
  ctx.strokeStyle = potColour;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(132, 350, 10, Math.PI * 0.6, Math.PI * 1.7);
  ctx.stroke();
  disc(ctx, 150, 338, 5, shade(potColour, -30));
  paintSteam(ctx, 176, 332, t, 0.7);
  for (const cx of [112, 188]) {
    ctx.fillStyle = '#e8eef2';
    ctx.beginPath();
    ctx.moveTo(cx - 10, 356);
    ctx.quadraticCurveTo(cx, 368, cx + 10, 356);
    ctx.closePath();
    ctx.fill();
  }
  // Right table: a pot and (maybe) two cups.
  oval(ctx, 486, 352, 19, 14, '#31556e');
  polygon(ctx, [[470, 346], [454, 338], [468, 356]], '#31556e');
  disc(ctx, 486, 339, 5, '#24404f');
  const cupXs = changed.has('tea-cup') ? [420] : [420, 452];
  for (const cx of cupXs) {
    ctx.fillStyle = '#e8eef2';
    ctx.beginPath();
    ctx.moveTo(cx - 11, 356);
    ctx.quadraticCurveTo(cx, 370, cx + 11, 356);
    ctx.closePath();
    ctx.fill();
    strokeLine(ctx, cx - 11, 356, cx + 11, 356, '#3a6ea5', 2.4);
  }
  paintPerson(ctx, 84, 414, 0.9, '#3d6b5a', null);
  paintPuddle(ctx, 300, 424, 66);
}

// ---------------------------------------------------------------- corner 5
function paintLanternWorkshop(ctx, changed, t) {
  paintSky(ctx, '#201a48', '#54365e', 231);
  paintRoofline(ctx, 241, 140, '#2c2252');
  paintSignBoard(ctx, 300, 44, 300, 40, 'THE LANTERN MAKER', '#7a2e22', '#ffd98a', 21);

  // Open shopfront with warm back wall and shelves of lanterns.
  ctx.fillStyle = '#4a3560';
  ctx.fillRect(46, 84, 508, 288);
  ctx.fillStyle = '#6b4a3a';
  ctx.fillRect(66, 104, 468, 240);
  const wallGlow = ctx.createRadialGradient(300, 220, 40, 300, 220, 330);
  wallGlow.addColorStop(0, 'rgba(255,190,110,0.35)');
  wallGlow.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = wallGlow;
  ctx.fillRect(66, 104, 468, 240);
  polygon(ctx, [[36, 86], [300, 58], [564, 86]], '#33244a');
  // The bulb string hangs in front of the roof edge, under the sign.
  paintBulbString(ctx, 90, 64, 510, 64, 12, 8, { skip: changed.has('shop-bulb') ? 2 : -1 });
  // Paper patterns pinned to the back wall, sketched with lantern shapes.
  for (const [px, py, colour] of [[128, 140, LANTERN_RED], [188, 146, LANTERN_TEAL], [398, 146, LANTERN_GOLD], [458, 140, LANTERN_VIOLET]]) {
    fillRound(ctx, px - 17, py - 23, 34, 46, 2, '#e8dcc0');
    ctx.strokeStyle = colour;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(px, py, 10, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
    strokeLine(ctx, px, py - 14, px, py + 14, colour, 1.6);
    disc(ctx, px, py - 20, 2.6, '#c22e2e');
  }

  // Wall clock.
  disc(ctx, 300, 128, 21, '#f0e2c4');
  ctx.strokeStyle = '#5a3410';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(300, 128, 21, 0, Math.PI * 2);
  ctx.stroke();
  const hourAngle = changed.has('shop-clock') ? -0.6 : -1.9;
  const minuteAngle = changed.has('shop-clock') ? 2.4 : 0.7;
  strokeLine(ctx, 300, 128, 300 + Math.cos(hourAngle) * 11, 128 + Math.sin(hourAngle) * 11, '#2c2752', 3.4);
  strokeLine(ctx, 300, 128, 300 + Math.cos(minuteAngle) * 16, 128 + Math.sin(minuteAngle) * 16, '#2c2752', 2.4);
  disc(ctx, 300, 128, 2.6, '#c22e2e');

  const shelfRows = [196, 262];
  for (const sy of shelfRows) {
    ctx.fillStyle = '#5a3d20';
    ctx.fillRect(78, sy + 24, 444, 8);
  }
  const shelfXs = [104, 150, 196, 248, 330, 384, 438, 492];
  shelfXs.forEach((lx, i) => {
    if (i === 6 && changed.has('shop-lantern-gone')) {
      strokeLine(ctx, lx, 172, lx, 186, INK, 2);
      return;
    }
    let colour = LANTERN_MIX[(i + 1) % LANTERN_MIX.length];
    if (i === 1 && changed.has('shop-lantern-colour')) colour = LANTERN_JADE;
    if (i === 1 && !changed.has('shop-lantern-colour')) colour = LANTERN_RED;
    paintLantern(ctx, lx, 196, 17, colour, t, i % 3 === 2 ? 'long' : 'round');
  });
  [104, 158, 212, 404, 458, 500].forEach((lx, i) => {
    paintLantern(ctx, lx, 262, 15, LANTERN_MIX[(i + 3) % LANTERN_MIX.length], t, i % 2 ? 'long' : 'round');
  });
  // Pegboard tools between the lower lanterns.
  fillRound(ctx, 258, 238, 118, 52, 4, '#54401e');
  for (const tx of [278, 306, 398]) {
    strokeLine(ctx, tx, 246, tx, 268, '#c9cfda', 3);
    disc(ctx, tx, 274, 5, '#8b93a5');
  }
  if (!changed.has('shop-scissors')) {
    ctx.strokeStyle = '#d8d2e8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(348, 248);
    ctx.lineTo(364, 276);
    ctx.moveTo(364, 248);
    ctx.lineTo(348, 276);
    ctx.stroke();
    ctx.strokeStyle = '#c94f30';
    ctx.beginPath();
    ctx.arc(346, 280, 5, 0, Math.PI * 2);
    ctx.arc(366, 280, 5, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    disc(ctx, 356, 252, 3.4, '#2c2038');
  }
  paintPerson(ctx, 486, 344, 0.95, '#31556e', '#e8dcc0');

  paintCobbles(ctx, 372, '#3c315e', 251);
  // Workbench across the front.
  fillRound(ctx, 146, 330, 330, 16, 4, '#8a5f36');
  for (const lx of [162, 442]) ctx.fillStyle = '#5a3d20', ctx.fillRect(lx, 346, 14, 52);
  ctx.fillStyle = 'rgba(255,230,190,0.12)';
  ctx.fillRect(146, 330, 330, 5);
  // A lantern frame taking shape: round, or a star.
  ctx.strokeStyle = '#d8b878';
  ctx.lineWidth = 3;
  if (changed.has('shop-frame')) {
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? 11 : 24;
      const px = 210 + Math.cos(a) * r;
      const py = 330 + Math.sin(a) * r * 0.82;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(210, 330, 24, 19, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(210, 330, 12, 19, 0, 0, Math.PI * 2);
    ctx.stroke();
    strokeLine(ctx, 186, 330, 234, 330, '#d8b878', 2);
  }
  paintJar(ctx, 272, 336, 11, '#c22e2e');
  paintJar(ctx, 300, 336, 11, changed.has('shop-paint') ? '#3a4a9e' : '#f2b134');
  paintJar(ctx, 328, 336, 11, LANTERN_TEAL);
  if (!changed.has('shop-crane')) {
    polygon(ctx, [[390, 342], [418, 322], [406, 344], [426, 350], [396, 354]], '#f6ead2');
    polygon(ctx, [[390, 342], [370, 326], [384, 350]], '#e8dcc0');
    ctx.strokeStyle = 'rgba(90,70,50,0.7)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(390, 342);
    ctx.lineTo(418, 322);
    ctx.lineTo(406, 344);
    ctx.stroke();
  }
  paintLantern(ctx, 452, 322, 14, LANTERN_PINK, t);

  // Paper rolls in a barrel, crates, and the door sign.
  polygon(ctx, [[66, 352], [126, 352], [118, 410], [74, 410]], '#6b4a2a');
  ctx.fillStyle = '#8a5f36';
  ctx.fillRect(64, 348, 64, 9);
  const rollColours = ['#f6ead2', changed.has('shop-paper') ? '#c22e2e' : '#f2b134', '#9fc6b8', '#ef7aa5'];
  rollColours.forEach((colour, i) => {
    const rx = 80 + i * 13;
    fillRound(ctx, rx, 306 + (i % 2) * 10, 11, 48, 5, colour);
    oval(ctx, rx + 5.5, 308 + (i % 2) * 10, 5.5, 3, shade(colour, -36));
  });
  paintCrate(ctx, 500, 386, 66, 40);
  paintSignBoard(ctx, 522, 286, 66, 36, changed.has('shop-sign') ? 'SHUT' : 'OPEN',
    changed.has('shop-sign') ? '#5a2e2e' : '#2e5a44', CREAM, 16);
  paintPuddle(ctx, 300, 428, 70);
}

// ---------------------------------------------------------------- corner 6
function paintRiverSteps(ctx, changed, t) {
  paintSky(ctx, '#191540', '#4a2f5e', 261);
  paintMoon(ctx, 92, 72, changed.has('river-moon'));
  paintRoofline(ctx, 271, 180, '#2a2150');
  paintSideBuilding(ctx, 470, 140, 104, '#3d2c5e', 281);
  paintWindow(ctx, 514, 140, 28, 40, !changed.has('river-window'));
  paintSideBuilding(ctx, -16, 110, 126, '#352a5c', 291);
  paintLanternString(ctx, 120, 34, 580, 34, 15, 8, LANTERN_MIX, t, { radius: 11 });

  // The bridge arcs behind the steps; its lamp stands at the crown.
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.arc(300, 430, 260, Math.PI * 1.154, Math.PI * 1.846);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(300, 430, 274, Math.PI * 1.154, Math.PI * 1.846);
  ctx.stroke();
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * (1.17 + i * 0.055);
    strokeLine(ctx, 300 + Math.cos(a) * 262, 430 + Math.sin(a) * 262,
      300 + Math.cos(a) * 276, 430 + Math.sin(a) * 276, '#8a6a42', 3.4);
  }
  strokeLine(ctx, 300, 172, 300, 154, '#3d2c18', 5);
  if (!changed.has('river-lamp')) paintLantern(ctx, 300, 142, 15, LANTERN_GOLD, t);
  else {
    oval(ctx, 300, 142, 14, 12, '#4a4270');
    fillRound(ctx, 294, 126, 12, 6, 2, '#5a3410');
  }
  paintPerson(ctx, 238, 180, 0.72, '#7a3a54', null);
  paintPerson(ctx, 366, 180, 0.72, '#31556e', '#d8c9a8');

  // Closing stall on the left bank.
  paintAwning(ctx, 40, 206, 140, ['#31556e', '#f6ead2']);
  ctx.fillStyle = '#4a3560';
  ctx.fillRect(48, 232, 124, 104);
  const shutterBottom = changed.has('river-shutter') ? 300 : 252;
  ctx.fillStyle = '#8b93a5';
  ctx.fillRect(58, 240, 104, shutterBottom - 240);
  ctx.strokeStyle = 'rgba(40,44,64,0.6)';
  ctx.lineWidth = 1.6;
  for (let sy = 248; sy < shutterBottom; sy += 9) {
    ctx.beginPath();
    ctx.moveTo(58, sy);
    ctx.lineTo(162, sy);
    ctx.stroke();
  }
  if (!changed.has('river-shutter')) {
    paintFruitPile(ctx, 86, 300, '#f28c28', 2);
    paintJar(ctx, 138, 296, 11, '#c22e2e');
  }
  paintSignBoard(ctx, 110, 196, 92, 28, 'FISH · RICE', '#31556e', CREAM, 13);

  // Fireflies over the right bank trees.
  strokeLine(ctx, 528, 352, 520, 292, '#3d2c18', 10);
  strokeLine(ctx, 522, 306, 488, 278, '#3d2c18', 6);
  oval(ctx, 528, 262, 62, 54, '#24382e');
  oval(ctx, 486, 282, 44, 40, '#2c4638');
  oval(ctx, 506, 238, 38, 28, '#35543f');
  oval(ctx, 552, 282, 34, 30, '#2c4638');
  paintLantern(ctx, 492, 306, 11, LANTERN_PINK, t);
  const rand = seededRandom(301);
  const fireflies = changed.has('river-fireflies') ? 3 : 14;
  for (let i = 0; i < fireflies; i++) {
    const fx = 478 + rand() * 104;
    const fy = 216 + rand() * 78;
    softGlow(ctx, fx, fy, 12, 'rgba(255,240,160,0.55)');
    disc(ctx, fx, fy, 2.4, '#fff0a0');
  }

  // Stone steps down to the water, pier sign, crates and rope.
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = shade('#5a5478', i * 7);
    ctx.fillRect(196 - i * 14, 316 + i * 15, 208 + i * 28, 15);
  }
  strokeLine(ctx, 300, 300, 300, 330, '#5a4632', 5);
  paintSignBoard(ctx, 300, 286, 76, 32, changed.has('river-sign') ? 'PIER 8' : 'PIER 6', '#31556e', CREAM, 16);
  paintCrate(ctx, 368, 306, 60, 36);
  if (changed.has('river-crates')) paintCrate(ctx, 372, 272, 52, 34);
  if (!changed.has('river-rope')) {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4.4;
    for (const r of [17, 11, 5]) {
      ctx.beginPath();
      ctx.ellipse(248, 338, r, r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  paintLantern(ctx, 196, 292, 13, LANTERN_RED, t);
  paintLantern(ctx, 424, 292, 13, LANTERN_TEAL, t);

  // The river.
  const water = ctx.createLinearGradient(0, 352, 0, 440);
  water.addColorStop(0, '#2c3a6e');
  water.addColorStop(1, '#1a2450');
  ctx.fillStyle = water;
  ctx.fillRect(0, 352, 600, 88);
  const streakRand = seededRandom(311);
  for (let i = 0; i < 46; i++) {
    const sx = streakRand() * 600;
    const sy = 360 + streakRand() * 72;
    const len = 12 + streakRand() * 34;
    ctx.fillStyle = `rgba(255,${190 + Math.floor(streakRand() * 40)},130,${0.10 + streakRand() * 0.22})`;
    ctx.fillRect(sx, sy, len, 2.4);
  }
  if (!changed.has('river-reflection')) {
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = `rgba(255,176,84,${0.55 - i * 0.06})`;
      ctx.fillRect(196 + (i % 3) * 9, 384 + i * 7, 26 - i * 2, 3.4);
    }
  }
  // Moon path on the water.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = `rgba(247,232,189,${0.4 - i * 0.05})`;
    ctx.fillRect(76 + (i % 2) * 12, 366 + i * 11, 34 - i * 3, 3);
  }

  // The boat, its lantern, and the duck.
  polygon(ctx, [[398, 378], [546, 378], [522, 404], [420, 404]], '#6b3a22');
  ctx.fillStyle = '#8a4f2e';
  ctx.fillRect(398, 372, 148, 8);
  fillRound(ctx, 442, 340, 58, 34, 5, '#54401e');
  paintWindow(ctx, 456, 348, 30, 20, true);
  strokeLine(ctx, 468, 340, 468, 322, '#3d2c18', 4);
  paintLantern(ctx, 468, 356 - 44, 13, changed.has('river-boat') ? LANTERN_RED : LANTERN_GOLD, t);
  paintPerson(ctx, 520, 378, 0.8, '#31556e', '#d8c9a8');
  oval(ctx, 472, 412, 52, 6, 'rgba(255,190,110,0.25)');
  if (!changed.has('river-duck')) {
    oval(ctx, 150, 390, 19, 11, '#e8eef2');
    disc(ctx, 166, 380, 8, '#3d7a44');
    polygon(ctx, [[173, 380], [184, 383], [173, 386]], '#f2b134');
    polygon(ctx, [[133, 386], [120, 378], [134, 394]], '#c9cfda');
    oval(ctx, 150, 404, 26, 4.5, 'rgba(200,220,255,0.35)');
  }
  paintCat(ctx, 96, 352, '#2c2752', true);
}

const PAINTERS = {
  gate: paintLanternGate,
  noodles: paintNoodleRow,
  carts: paintFruitFlowerCarts,
  teahouse: paintTeaHouse,
  workshop: paintLanternWorkshop,
  river: paintRiverSteps,
};

// Depth pass shared by every corner: warm pools of lamplight on the
// ground and a fine grain, so both pictures read as one lamplit place
// worth studying. Nothing here covers the pictures themselves.
function paintDepthPass(ctx) {
  for (const [lx, ly, r] of [[120, 404, 130], [300, 420, 160], [480, 404, 130]]) {
    const pool = ctx.createRadialGradient(lx, ly, 8, lx, ly, r);
    pool.addColorStop(0, 'rgba(255,190,110,0.16)');
    pool.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(lx, ly, r, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const rand = seededRandom(4242);
  ctx.fillStyle = 'rgba(255,240,210,0.04)';
  for (let i = 0; i < 130; i++) {
    ctx.fillRect(rand() * 600, rand() * 440, 1.6, 1.6);
  }
  ctx.fillStyle = 'rgba(8,5,26,0.05)';
  for (let i = 0; i < 100; i++) {
    ctx.fillRect(rand() * 600, rand() * 440, 1.8, 1.8);
  }
}

// Extra lived-in detail for the emptier corners, kept clear of every
// difference in scenes.js so the hunt stays fair.
function paintCornerDetail(ctx, sceneId, t) {
  if (sceneId === 'gate') {
    // Shoppers drifting down the middle of the street.
    paintPerson(ctx, 252, 392, 0.92, '#5a4a8a', '#d8c9a8');
    paintPerson(ctx, 312, 402, 1.02, '#8a4a5a', null);
    paintPerson(ctx, 362, 390, 0.88, '#3a6a7a', '#f2b134');
    paintCrate(ctx, 196, 408, 44, 30);
    paintJar(ctx, 408, 414, 13, LANTERN_JADE);
  } else if (sceneId === 'teahouse') {
    // Menu boards and potted plants along the facade.
    paintSignBoard(ctx, 252, 306, 74, 40, 'JASMINE 6', '#3a2410', '#ffd98a', 13);
    paintSignBoard(ctx, 340, 306, 74, 40, 'GINGER 7', '#3a2410', '#ffd98a', 13);
    paintPlantPot(ctx, 206, 338, LANTERN_PINK);
    paintPlantPot(ctx, 392, 338, LANTERN_GOLD);
  } else if (sceneId === 'workshop') {
    // Paper sheets pinned to the right wall, a tool shelf on the left.
    for (const [px, py, colour] of [[486, 150, CREAM], [528, 146, '#f2d8a8'], [506, 196, '#e8eef2']]) {
      fillRound(ctx, px, py, 34, 42, 3, colour);
      strokeLine(ctx, px + 6, py + 12, px + 28, py + 12, 'rgba(90,60,30,0.55)', 2);
      strokeLine(ctx, px + 6, py + 22, px + 24, py + 22, 'rgba(90,60,30,0.45)', 2);
    }
    fillRound(ctx, 36, 238, 96, 8, 3, '#6b4214');
    paintJar(ctx, 58, 226, 11, LANTERN_RED);
    paintJar(ctx, 86, 226, 11, LANTERN_TEAL);
    paintJar(ctx, 114, 226, 11, LANTERN_GOLD);
  }
}

export function paintScene(ctx, sceneId, changedKeys, t) {
  ctx.clearRect(0, 0, 600, 440);
  PAINTERS[sceneId](ctx, changedKeys, t);
  paintCornerDetail(ctx, sceneId, t);
  paintDepthPass(ctx);
  // A gentle vignette so both pictures feel like one lamplit place.
  const vignette = ctx.createRadialGradient(300, 210, 240, 300, 220, 430);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(10,6,30,0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 600, 440);
}
