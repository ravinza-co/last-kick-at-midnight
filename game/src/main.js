// main.js — boot, the render loop, sound, and the Play again restart.
// It wires the one-job modules together: pitch-paint paints the stadium,
// players draws the two teams and the ball, scoreboard carries the score,
// clock, objective and checklist, dialogue keeps Bara's memory on screen,
// match-engine runs the playable match, and shots stages screenshots.

import { createPlayableMatch, stepMatch } from './match-engine.js';
import { paintMarkedPitch } from './pitch-paint.js';
import { drawTwoTeams } from './players.js';
import { drawScoreboardAndClock, drawObjectiveBannerAndChecklist, drawGoalCelebration, drawFullTimeCard } from './scoreboard.js';
import { drawBaraBenchAndMemory } from './dialogue.js';
import { createKeyboardMouseControls } from './controls.js';
import { stageScreenshotMoment } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const againButton = document.getElementById('again');
const controls = createKeyboardMouseControls(canvas);

let state = createPlayableMatch();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageScreenshotMoment(state, shot);

let audio = null;
function sound(kind) {
  // Small WebAudio cues, created on first use: kick thump, goal swell,
  // full-time whistle. No network, no assets.
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audio.currentTime;
    if (kind === 'whistle') {
      const osc = audio.createOscillator();
      osc.frequency.value = 2200;
      osc.connect(audio.destination);
      osc.start(t0);
      osc.stop(t0 + 0.5);
    } else {
      const buffer = audio.createBuffer(1, audio.sampleRate * 0.4, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const src = audio.createBufferSource();
      src.buffer = buffer;
      const gain = audio.createGain();
      gain.gain.value = kind === 'goal' ? 0.22 : 0.08;
      src.connect(gain).connect(audio.destination);
      src.start(t0);
    }
  } catch { /* sound is decoration; the match never depends on it */ }
}

let lastPhase = state.phase;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;

  if (!shot) {
    const before = state.ball.ownerId;
    stepMatch(state, controls.readPlayerControls(), dt);
    if (state.ball.ownerId !== before && state.ball.ownerId === null) sound('kick');
    if (state.phase !== lastPhase) {
      if (state.phase === 'goal') sound('goal');
      if (state.phase === 'fulltime') sound('whistle');
      lastPhase = state.phase;
    }
  }

  paintMarkedPitch(ctx, state, t);
  drawTwoTeams(ctx, state, t);
  drawGoalCelebration(ctx, state, t);
  drawScoreboardAndClock(ctx, state);
  drawObjectiveBannerAndChecklist(ctx, state);
  drawBaraBenchAndMemory(ctx, state);
  drawFullTimeCard(ctx, state);
  againButton.style.display = state.phase === 'fulltime' ? 'block' : 'none';

  requestAnimationFrame(frame);
}

againButton.addEventListener('click', () => {
  state = createPlayableMatch();
  lastPhase = state.phase;
  sound('whistle');
});

requestAnimationFrame(frame);
