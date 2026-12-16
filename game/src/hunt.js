// The hunt itself: campaign state, marking a change, hints, scoring and
// the closing-time grade. Painting and DOM live elsewhere; this file only
// decides what a click means, so the rules stay readable in one place.

import { SCENES, TOTAL_DIFFERENCES } from './scenes.js';

export const WRONG_TAP_SECONDS = 5;
export const WRONG_TAP_POINTS = 25;
export const HINT_POINTS = 50;

export function createCampaign() {
  return {
    sceneIndex: 0,
    score: 0,
    hintsLeft: 3,
    totalFound: 0,
    totalMistakes: 0,
    totalHintsUsed: 0,
    bestStreak: 0,
    sceneResults: [],
    scene: null,
  };
}

export function startScene(campaign, index) {
  const scene = SCENES[index];
  campaign.sceneIndex = index;
  campaign.scene = {
    scene,
    found: new Set(),
    foundAt: new Map(),
    mistakes: 0,
    hintsUsed: 0,
    streak: 0,
    timeLeft: scene.timeLimit,
    phase: 'playing',
    hint: null,
    wrongMarks: [],
    scoreAtStart: campaign.score,
    hintsAtStart: campaign.hintsLeft,
    message: scene.intro,
  };
  return campaign.scene;
}

export function restartScene(campaign) {
  const { scoreAtStart, hintsAtStart } = campaign.scene;
  campaign.score = scoreAtStart;
  campaign.hintsLeft = hintsAtStart;
  return startScene(campaign, campaign.sceneIndex);
}

export function differencesLeft(campaign) {
  return campaign.scene.scene.differences.length - campaign.scene.found.size;
}

export function changedKeys(campaign) {
  return new Set(campaign.scene.scene.differences.map((diff) => diff.key));
}

// Mark a point in either picture. Returns what happened so the caller can
// ring it, chime, or shake the frame.
export function markAt(campaign, x, y, now) {
  const hunt = campaign.scene;
  if (hunt.phase !== 'playing') return { result: 'ignored' };
  const hit = hunt.scene.differences.find(
    (diff) => Math.hypot(diff.x - x, diff.y - y) <= diff.r,
  );
  if (hit && hunt.found.has(hit.key)) {
    hunt.message = 'Already rung — that change is in the log below.';
    return { result: 'already', diff: hit };
  }
  if (hit) {
    const points = 100 + hunt.streak * 15;
    hunt.found.add(hit.key);
    hunt.foundAt.set(hit.key, now);
    hunt.streak += 1;
    campaign.bestStreak = Math.max(campaign.bestStreak, hunt.streak);
    campaign.score += points;
    campaign.totalFound += 1;
    hunt.hint = null;
    const left = differencesLeft(campaign);
    hunt.message = left === 0
      ? 'Every change rung. The corner is yours.'
      : `Rung: ${hit.label}. +${points} — ${left} still hiding.`;
    if (left === 0) finishScene(campaign);
    return { result: 'found', diff: hit, points };
  }
  hunt.mistakes += 1;
  campaign.totalMistakes += 1;
  hunt.streak = 0;
  hunt.timeLeft = Math.max(0, hunt.timeLeft - WRONG_TAP_SECONDS);
  campaign.score = Math.max(hunt.scoreAtStart, campaign.score - WRONG_TAP_POINTS);
  hunt.wrongMarks.push({ x, y, at: now });
  hunt.message = `Nothing changed there. −${WRONG_TAP_SECONDS} seconds, streak lost.`;
  if (hunt.timeLeft <= 0) hunt.phase = 'timeout';
  return { result: 'wrong' };
}

// A hint rings a neighbourhood, never the exact spot: the pulse centre is
// offset from the change, and using one costs points and is remembered.
export function useHint(campaign, now) {
  const hunt = campaign.scene;
  if (hunt.phase !== 'playing') return null;
  if (campaign.hintsLeft <= 0) {
    hunt.message = 'No hints left — finish a corner to earn another lantern.';
    return null;
  }
  const hiding = hunt.scene.differences.filter((diff) => !hunt.found.has(diff.key));
  if (hiding.length === 0) return null;
  const diff = hiding[Math.floor(Math.random() * hiding.length)];
  campaign.hintsLeft -= 1;
  hunt.hintsUsed += 1;
  campaign.totalHintsUsed += 1;
  hunt.streak = 0;
  campaign.score = Math.max(hunt.scoreAtStart, campaign.score - HINT_POINTS);
  const angle = Math.random() * Math.PI * 2;
  hunt.hint = {
    diff,
    cx: diff.x + Math.cos(angle) * 34,
    cy: diff.y + Math.sin(angle) * 26,
    until: now + 2.6,
  };
  hunt.message = `A lantern swings toward one change… (−${HINT_POINTS} points)`;
  return hunt.hint;
}

export function tickHunt(campaign, dt) {
  const hunt = campaign.scene;
  if (hunt.phase !== 'playing') return;
  hunt.timeLeft = Math.max(0, hunt.timeLeft - dt);
  if (hunt.timeLeft <= 0) {
    hunt.phase = 'timeout';
    hunt.message = 'The market closed on this corner.';
  }
}

// Close a finished corner: time bonus, accuracy bonus, stars, and a fresh
// hint lantern for the road ahead.
export function finishScene(campaign) {
  const hunt = campaign.scene;
  const timeBonus = Math.round(hunt.timeLeft) * 2;
  const cleanBonus = hunt.mistakes === 0 && hunt.hintsUsed === 0 ? 150 : 0;
  campaign.score += timeBonus + cleanBonus;
  const flaws = hunt.mistakes + hunt.hintsUsed * 2;
  const stars = flaws === 0 ? 3 : flaws <= 3 ? 2 : 1;
  const result = {
    sceneId: hunt.scene.id,
    name: hunt.scene.name,
    found: hunt.found.size,
    total: hunt.scene.differences.length,
    mistakes: hunt.mistakes,
    hintsUsed: hunt.hintsUsed,
    timeLeft: Math.round(hunt.timeLeft),
    timeBonus,
    cleanBonus,
    stars,
  };
  campaign.sceneResults[campaign.sceneIndex] = result;
  hunt.phase = campaign.sceneIndex === SCENES.length - 1 ? 'campaign-complete' : 'scene-complete';
  hunt.result = result;
  if (hunt.phase === 'scene-complete') campaign.hintsLeft = Math.min(5, campaign.hintsLeft + 1);
  return result;
}

export function campaignGrade(campaign) {
  const accuracy = campaign.totalFound + campaign.totalMistakes === 0
    ? 100
    : Math.round((campaign.totalFound / (campaign.totalFound + campaign.totalMistakes)) * 100);
  const stars = campaign.sceneResults.reduce((sum, result) => sum + (result?.stars ?? 0), 0);
  let title = 'Lantern Watcher';
  if (campaign.totalFound === TOTAL_DIFFERENCES && campaign.totalMistakes <= 3 && campaign.totalHintsUsed === 0) {
    title = 'Keeper of the Row';
  } else if (accuracy >= 90 && campaign.totalHintsUsed <= 2) {
    title = 'Sharp-Eyed Stroller';
  } else if (accuracy >= 75) {
    title = 'Night Market Regular';
  }
  return { accuracy, stars, maxStars: SCENES.length * 3, title };
}
