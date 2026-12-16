// LANTERN ROW boot and wiring: paints both pictures every frame, rings
// found changes on each of them, mirrors the hover ring so the eye can
// compare, and turns clicks and keys into hunt decisions.

import { PICTURE_HEIGHT, PICTURE_WIDTH, SCENES } from './scenes.js';
import { paintScene } from './paint-scenes.js';
import { MarketSounds } from './audio.js';
import {
  campaignCompleteCard, pauseCard, renderHud, sceneCompleteCard, timeoutCard,
} from './hud.js';
import {
  changedKeys, createCampaign, markAt, restartScene, startScene, tickHunt, useHint,
} from './hunt.js';

const elements = {
  score: document.getElementById('score-value'),
  scenePips: document.getElementById('scene-pips'),
  sceneKicker: document.getElementById('scene-kicker'),
  sceneName: document.getElementById('scene-name'),
  foundCount: document.getElementById('found-count'),
  leftCount: document.getElementById('left-count'),
  timerText: document.getElementById('timer-text'),
  timerBar: document.getElementById('timer-bar'),
  hintCount: document.getElementById('hint-count'),
  streakCount: document.getElementById('streak-count'),
  mistakeCount: document.getElementById('mistake-count'),
  message: document.getElementById('message'),
  foundChips: document.getElementById('found-chips'),
  lensButton: document.getElementById('btn-lens'),
  hintButton: document.getElementById('btn-hint'),
  pauseButton: document.getElementById('btn-pause'),
  restartButton: document.getElementById('btn-restart'),
  muteButton: document.getElementById('btn-mute'),
  overlay: document.getElementById('overlay'),
  overlayCard: document.getElementById('overlay-card'),
  canvasLeft: document.getElementById('canvas-left'),
  canvasRight: document.getElementById('canvas-right'),
};

const sounds = new MarketSounds();
let campaign = createCampaign();
startScene(campaign, 0);

const pointer = { x: -100, y: -100, inside: false };
let lensOn = false;
const lensBuffers = [document.createElement('canvas'), document.createElement('canvas')];
for (const buffer of lensBuffers) {
  buffer.width = PICTURE_WIDTH;
  buffer.height = PICTURE_HEIGHT;
}
const reticle = { x: PICTURE_WIDTH / 2, y: PICTURE_HEIGHT / 2, visible: false };
let paused = false;
let overlayShownFor = null;
const bootTime = performance.now();
let lastFrame = performance.now();

function nowSeconds() {
  return (performance.now() - bootTime) / 1000;
}

function refreshHud() {
  renderHud(elements, campaign);
}

function showOverlay(html, key) {
  elements.overlayCard.innerHTML = html;
  elements.overlay.hidden = false;
  overlayShownFor = key;
  const button = elements.overlayCard.querySelector('button');
  if (button) button.focus();
}

function hideOverlay() {
  elements.overlay.hidden = true;
  overlayShownFor = null;
}

function syncOverlay() {
  const phase = campaign.scene.phase;
  if (paused && overlayShownFor !== 'pause') showOverlay(pauseCard(), 'pause');
  else if (!paused && phase === 'scene-complete' && overlayShownFor !== 'scene') {
    showOverlay(sceneCompleteCard(campaign), 'scene');
  } else if (!paused && phase === 'campaign-complete' && overlayShownFor !== 'campaign') {
    showOverlay(campaignCompleteCard(campaign), 'campaign');
  } else if (!paused && phase === 'timeout' && overlayShownFor !== 'timeout') {
    showOverlay(timeoutCard(campaign), 'timeout');
  } else if (!paused && phase === 'playing' && overlayShownFor !== null) {
    hideOverlay();
  }
}

// Rings on found changes, drawn on both pictures so the pair reads at a
// glance: a gold ring, a green inner ring, and a tick at the rim.
function paintFoundMarkers(ctx, t) {
  const hunt = campaign.scene;
  for (const diff of hunt.scene.differences) {
    if (!hunt.found.has(diff.key)) continue;
    const age = t - (hunt.foundAt.get(diff.key) ?? t);
    const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.35 : 1;
    const r = 25 * pop;
    ctx.save();
    ctx.shadowColor = 'rgba(255,200,90,0.9)';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#7ee0b2';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r - 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1d6b44';
    ctx.beginPath();
    ctx.arc(diff.x + r * 0.72, diff.y - r * 0.72, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#eafff2';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(diff.x + r * 0.72 - 4.4, diff.y - r * 0.72);
    ctx.lineTo(diff.x + r * 0.72 - 1.2, diff.y - r * 0.72 + 3.6);
    ctx.lineTo(diff.x + r * 0.72 + 4.8, diff.y - r * 0.72 - 3.8);
    ctx.stroke();
    ctx.restore();
  }
}

function paintWrongMarks(ctx, t) {
  const hunt = campaign.scene;
  hunt.wrongMarks = hunt.wrongMarks.filter((mark) => t - mark.at < 0.95);
  for (const mark of hunt.wrongMarks) {
    const age = t - mark.at;
    const alpha = Math.max(0, 1 - age / 0.95);
    ctx.strokeStyle = `rgba(255,92,92,${alpha})`;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const s = 11 + age * 7;
    ctx.beginPath();
    ctx.moveTo(mark.x - s, mark.y - s);
    ctx.lineTo(mark.x + s, mark.y + s);
    ctx.moveTo(mark.x + s, mark.y - s);
    ctx.lineTo(mark.x - s, mark.y + s);
    ctx.stroke();
  }
}

function paintHintPulse(ctx, t) {
  const hint = campaign.scene.hint;
  if (!hint || t > hint.until) return;
  const pulse = 78 + Math.sin(t * 7) * 10;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,217,138,0.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -t * 46;
  ctx.beginPath();
  ctx.ellipse(hint.cx, hint.cy, pulse, pulse * 0.78, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,217,138,0.10)';
  ctx.fill();
  ctx.restore();
}

function paintPointerRings(ctx) {
  if (pointer.inside && campaign.scene.phase === 'playing' && !paused) {
    ctx.strokeStyle = 'rgba(255,243,214,0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,243,214,0.9)';
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (reticle.visible && campaign.scene.phase === 'playing' && !paused) {
    ctx.strokeStyle = '#7ee0b2';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(reticle.x, reticle.y, 21, 0, Math.PI * 2);
    ctx.stroke();
    for (const [dx, dy] of [[0, -30], [0, 30], [-30, 0], [30, 0]]) {
      ctx.beginPath();
      ctx.moveTo(reticle.x + dx * 0.72, reticle.y + dy * 0.72);
      ctx.lineTo(reticle.x + dx, reticle.y + dy);
      ctx.stroke();
    }
  }
}

// The magnifier lens: a brass-rimmed circle that shows the picture at
// twice size around the pointer (or the keyboard ring), mirrored on both
// panels so a small change can be inspected before committing a tap.
function paintLens(ctx, buffer) {
  if (!lensOn || campaign.scene.phase !== 'playing' || paused) return;
  const focus = pointer.inside ? pointer : reticle.visible ? reticle : null;
  if (!focus) return;
  const radius = 86;
  const zoom = 2;
  const cx = Math.max(radius - 18, Math.min(PICTURE_WIDTH - radius + 18, focus.x));
  const cy = Math.max(radius - 18, Math.min(PICTURE_HEIGHT - radius + 18, focus.y));
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#1a1436';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.clip();
  ctx.drawImage(
    buffer,
    focus.x - radius / zoom, focus.y - radius / zoom, (radius * 2) / zoom, (radius * 2) / zoom,
    cx - radius, cy - radius, radius * 2, radius * 2,
  );
  ctx.restore();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,243,214,0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,217,138,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy);
  ctx.lineTo(cx + 12, cy);
  ctx.moveTo(cx, cy - 12);
  ctx.lineTo(cx, cy + 12);
  ctx.stroke();
}

function paintPicture(canvas, changed, t, buffer) {
  const bufferCtx = buffer.getContext('2d');
  paintScene(bufferCtx, campaign.scene.scene.id, changed, t);
  paintHintPulse(bufferCtx, t);
  paintFoundMarkers(bufferCtx, t);
  paintWrongMarks(bufferCtx, t);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, PICTURE_WIDTH, PICTURE_HEIGHT);
  ctx.drawImage(buffer, 0, 0);
  paintLens(ctx, buffer);
  paintPointerRings(ctx);
}

function frame(frameTime) {
  const dt = Math.min(0.1, (frameTime - lastFrame) / 1000);
  lastFrame = frameTime;
  const t = nowSeconds();
  if (!paused) tickHunt(campaign, dt);
  paintPicture(elements.canvasLeft, new Set(), t, lensBuffers[0]);
  paintPicture(elements.canvasRight, changedKeys(campaign), t, lensBuffers[1]);
  refreshHud();
  syncOverlay();
  requestAnimationFrame(frame);
}

function picturePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PICTURE_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * PICTURE_HEIGHT,
  };
}

function handleMark(x, y) {
  sounds.wake();
  if (paused) return;
  const before = campaign.scene.phase;
  const outcome = markAt(campaign, x, y, nowSeconds());
  if (outcome.result === 'found') {
    sounds.found(campaign.scene.streak);
    if (campaign.scene.phase === 'scene-complete') sounds.sceneComplete();
    if (campaign.scene.phase === 'campaign-complete') sounds.campaignComplete();
  } else if (outcome.result === 'wrong') {
    sounds.wrong();
  }
  if (before === 'playing') refreshHud();
}

for (const canvas of [elements.canvasLeft, elements.canvasRight]) {
  canvas.addEventListener('pointermove', (event) => {
    const point = picturePoint(canvas, event);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.inside = true;
    reticle.visible = false;
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = picturePoint(canvas, event);
    handleMark(point.x, point.y);
  });
}

function togglePause() {
  if (campaign.scene.phase !== 'playing') return;
  paused = !paused;
  elements.pauseButton.textContent = paused ? 'Resume (P)' : 'Pause (P)';
  syncOverlay();
}

function toggleLens() {
  lensOn = !lensOn;
  elements.lensButton.textContent = lensOn ? 'Lens on (Z)' : 'Lens (Z)';
  elements.lensButton.classList.toggle('button-on', lensOn);
}

elements.lensButton.addEventListener('click', () => {
  sounds.wake();
  toggleLens();
});
elements.hintButton.addEventListener('click', () => {
  sounds.wake();
  if (useHint(campaign, nowSeconds())) sounds.hint();
  refreshHud();
});
elements.pauseButton.addEventListener('click', togglePause);
elements.restartButton.addEventListener('click', () => {
  if (campaign.scene.phase === 'campaign-complete') return;
  paused = false;
  hideOverlay();
  restartScene(campaign);
  refreshHud();
});
elements.muteButton.addEventListener('click', () => {
  const muted = sounds.toggleMute();
  elements.muteButton.textContent = muted ? 'Sound off (M)' : 'Sound on (M)';
});

elements.overlayCard.addEventListener('click', (event) => {
  const action = event.target?.dataset?.action;
  if (!action) return;
  sounds.wake();
  if (action === 'next') {
    startScene(campaign, campaign.sceneIndex + 1);
  } else if (action === 'retry') {
    restartScene(campaign);
  } else if (action === 'resume') {
    paused = false;
    elements.pauseButton.textContent = 'Pause (P)';
  } else if (action === 'again') {
    campaign = createCampaign();
    startScene(campaign, 0);
  }
  hideOverlay();
  refreshHud();
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'z') toggleLens();
  else if (key === 'h') elements.hintButton.click();
  else if (key === 'p' || key === 'escape') togglePause();
  else if (key === 'r') elements.restartButton.click();
  else if (key === 'm') elements.muteButton.click();
  else if (key.startsWith('arrow')) {
    event.preventDefault();
    reticle.visible = true;
    pointer.inside = false;
    const step = event.shiftKey ? 34 : 15;
    if (key === 'arrowleft') reticle.x = Math.max(8, reticle.x - step);
    if (key === 'arrowright') reticle.x = Math.min(PICTURE_WIDTH - 8, reticle.x + step);
    if (key === 'arrowup') reticle.y = Math.max(8, reticle.y - step);
    if (key === 'arrowdown') reticle.y = Math.min(PICTURE_HEIGHT - 8, reticle.y + step);
  } else if ((key === 'enter' || key === ' ') && reticle.visible) {
    event.preventDefault();
    handleMark(reticle.x, reticle.y);
  }
});

// A small window for play-testing: where the hunt stands, nothing more.
window.LANTERN_ROW = {
  snapshot() {
    const hunt = campaign.scene;
    return {
      sceneIndex: campaign.sceneIndex,
      sceneId: hunt.scene.id,
      phase: hunt.phase,
      score: campaign.score,
      hintsLeft: campaign.hintsLeft,
      found: [...hunt.found],
      differences: hunt.scene.differences.map(({ key, x, y, r }) => ({ key, x, y, r })),
      timeLeft: hunt.timeLeft,
      lensOn,
      scenes: SCENES.length,
    };
  },
};

refreshHud();
requestAnimationFrame(frame);
