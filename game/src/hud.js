// The frame around the pictures: corner pips, counters, the closing-time
// bar, the found-log chips, and the overlay cards between corners.

import { SCENES, TOTAL_DIFFERENCES } from './scenes.js';
import { campaignGrade, differencesLeft } from './hunt.js';

export function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function renderScenePips(element, campaign) {
  element.innerHTML = SCENES.map((scene, index) => {
    const done = campaign.sceneResults[index];
    const cls = index === campaign.sceneIndex ? 'pip pip-now' : done ? 'pip pip-done' : 'pip';
    const mark = done ? '&#10003;' : String(index + 1);
    return `<div class="${cls}"><span class="pip-num">${mark}</span><span class="pip-name">${scene.pip}</span></div>`;
  }).join('');
}

export function renderHud(elements, campaign) {
  const hunt = campaign.scene;
  const left = differencesLeft(campaign);
  elements.score.textContent = campaign.score.toLocaleString('en-US');
  elements.sceneKicker.textContent = `CORNER ${campaign.sceneIndex + 1} OF ${SCENES.length}`;
  elements.sceneName.textContent = hunt.scene.name;
  elements.foundCount.textContent = `${hunt.found.size} / ${hunt.scene.differences.length}`;
  elements.leftCount.textContent = left === 1 ? '1 LEFT' : `${left} LEFT`;
  elements.timerText.textContent = formatClock(hunt.timeLeft);
  const fraction = hunt.timeLeft / hunt.scene.timeLimit;
  elements.timerBar.style.width = `${Math.max(0, fraction * 100)}%`;
  elements.timerBar.classList.toggle('timer-low', hunt.timeLeft <= 30);
  elements.hintCount.innerHTML = campaign.hintsLeft > 0
    ? '&#9679;'.repeat(campaign.hintsLeft)
    : '<span style="color:#6b5f9e">none</span>';
  elements.streakCount.textContent = `×${hunt.streak}`;
  elements.mistakeCount.textContent = String(hunt.mistakes);
  elements.message.textContent = hunt.message;
  elements.hintButton.disabled = campaign.hintsLeft <= 0 || hunt.phase !== 'playing';
  renderScenePips(elements.scenePips, campaign);
  renderFoundChips(elements.foundChips, campaign);
}

export function renderFoundChips(element, campaign) {
  const hunt = campaign.scene;
  const rung = hunt.scene.differences.filter((diff) => hunt.found.has(diff.key));
  if (rung.length === 0) {
    element.innerHTML = '<span class="chip chip-empty">nothing rung yet — click a change in either picture</span>';
    return;
  }
  element.innerHTML = rung.map((diff) => `<span class="chip">${diff.label}</span>`).join('');
}

function starRow(stars) {
  return `<div class="stars">${'&#9733;'.repeat(stars)}<span class="star-dim">${'&#9733;'.repeat(3 - stars)}</span></div>`;
}

export function sceneCompleteCard(campaign) {
  const result = campaign.scene.result;
  const next = SCENES[campaign.sceneIndex + 1];
  return `
    <h2>${result.name}</h2>
    <p class="overlay-sub">All ${result.total} changes rung with ${formatClock(result.timeLeft)} to spare.</p>
    ${starRow(result.stars)}
    <div class="score-rows">
      <div><span>Changes found</span><span>${result.found} / ${result.total}</span></div>
      <div><span>Wrong taps</span><span>${result.mistakes}</span></div>
      <div><span>Hints used</span><span>${result.hintsUsed}</span></div>
      <div><span>Time bonus</span><span>+${result.timeBonus}</span></div>
      ${result.cleanBonus ? `<div><span>Flawless corner</span><span>+${result.cleanBonus}</span></div>` : ''}
      <div class="row-total"><span>Score so far</span><span>${campaign.score.toLocaleString('en-US')}</span></div>
    </div>
    <p class="overlay-sub">A fresh hint lantern is yours. Next: ${next.name} — ${next.differences.length} changes.</p>
    <button class="overlay-button" data-action="next" type="button">Walk to corner ${campaign.sceneIndex + 2}</button>`;
}

export function timeoutCard(campaign) {
  const hunt = campaign.scene;
  const left = differencesLeft(campaign);
  return `
    <h2>The Market Closed</h2>
    <p class="overlay-sub">${hunt.scene.name} went dark with ${left} change${left === 1 ? '' : 's'} still hiding.</p>
    <div class="score-rows">
      <div><span>Changes rung</span><span>${hunt.found.size} / ${hunt.scene.differences.length}</span></div>
      <div><span>Wrong taps</span><span>${hunt.mistakes}</span></div>
      <div class="row-total"><span>Score kept</span><span>${campaign.score.toLocaleString('en-US')}</span></div>
    </div>
    <button class="overlay-button" data-action="retry" type="button">Try this corner again</button>`;
}

export function pauseCard() {
  return `
    <h2>Paused</h2>
    <p class="overlay-sub">The lanterns wait. The clock is stopped.</p>
    <button class="overlay-button" data-action="resume" type="button">Keep hunting</button>`;
}

export function campaignCompleteCard(campaign) {
  const grade = campaignGrade(campaign);
  const rows = campaign.sceneResults.map((result) => `
      <div><span>${result.name}</span><span>${result.found}/${result.total} · ${'★'.repeat(result.stars)}</span></div>`).join('');
  return `
    <h2>Closing Time</h2>
    <p class="overlay-sub">Six corners walked, ${campaign.totalFound} of ${TOTAL_DIFFERENCES} changes rung.
      You leave the row as <b>${grade.title}</b>.</p>
    <div class="score-rows">
      ${rows}
      <div><span>Accuracy</span><span>${grade.accuracy}%</span></div>
      <div><span>Wrong taps · hints</span><span>${campaign.totalMistakes} · ${campaign.totalHintsUsed}</span></div>
      <div><span>Best streak</span><span>×${campaign.bestStreak}</span></div>
      <div><span>Stars</span><span>${grade.stars} / ${grade.maxStars}</span></div>
      <div class="row-total"><span>Final score</span><span>${campaign.score.toLocaleString('en-US')}</span></div>
    </div>
    <button class="overlay-button" data-action="again" type="button">Walk the row again</button>`;
}
