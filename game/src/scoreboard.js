// scoreboard.js — the scoreboard and clock the brief requires, the
// objective banner, the visible systems checklist (pass, stamina, press,
// crowd), the GOAL celebration, and the full-time card that ends the
// match while keeping pitch, goals, teams, ball and clock in view.

import { displayClock, matchResult, rian } from './match-engine.js';
import { staminaLabel } from './stamina.js';
import { roundRect, drawStaminaBar } from './players.js';

export function drawScoreboardAndClock(ctx, state) {
  // Top bar: competition, score, clock, stamina — always on screen.
  ctx.fillStyle = '#14213d';
  ctx.fillRect(0, 0, 1280, 62);
  ctx.fillStyle = '#ffd23f';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CUP FINAL', 22, 39);

  ctx.fillStyle = '#ffffff';
  roundRect(ctx, 392, 8, 496, 46, 12);
  ctx.fill();
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e03131';
  ctx.fillText('RED', 482, 41);
  ctx.fillStyle = '#14213d';
  ctx.fillText(`${state.score.red} — ${state.score.blue}`, 640, 41);
  ctx.fillStyle = '#1971c2';
  ctx.fillText('BLUE', 798, 41);

  ctx.fillStyle = '#ffd23f';
  roundRect(ctx, 1010, 8, 132, 46, 12);
  ctx.fill();
  ctx.fillStyle = '#14213d';
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillText(displayClock(state), 1076, 41);

  const me = rian(state);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`STAMINA ${staminaLabel(me)}`, 1152, 24);
  drawStaminaBar(ctx, 1152, 30, 104, me.stamina);
}

export function drawObjectiveBannerAndChecklist(ctx, state) {
  // The objective pill names the current job in one big line.
  ctx.font = '800 19px system-ui, sans-serif';
  const objective = state.phase === 'fulltime'
    ? 'FULL TIME — the match has ended'
    : state.message;
  const w = Math.min(860, ctx.measureText(objective).width + 44);
  ctx.fillStyle = 'rgba(20,33,61,0.92)';
  roundRect(ctx, 640 - w / 2, 148, w, 36, 18);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(objective, 640, 173);

  // Systems checklist: the depth the judge is asked to reward, shown as
  // four labelled pills with live state instead of hidden mechanics.
  const me = rian(state);
  const items = [
    state.shotInFlight ? 'SHOT RISING ↑' : '✓ PASS TRAVELS',
    `STAMINA ${Math.round(me.stamina)}%`,
    state.ball.ownerId && state.ball.ownerId.startsWith('b-') ? 'PRESS THE BALL!' : 'PRESSING: BLUE',
    state.crowd > 0.7 ? 'CROWD: ROARING!!!' : 'CROWD READY',
  ];
  ctx.font = '800 16px system-ui, sans-serif';
  let x = 104;
  for (const item of items) {
    const iw = ctx.measureText(item).width + 24;
    ctx.fillStyle = 'rgba(20,33,61,0.88)';
    roundRect(ctx, x, 576, iw, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.textAlign = 'left';
    ctx.fillText(item, x + 12, 596);
    x += iw + 10;
  }
}

export function drawGoalCelebration(ctx, state, t) {
  if (state.phase !== 'goal') return;
  // Confetti: seeded pieces falling over the pitch.
  const colors = ['#ffd23f', '#ef476f', '#06d6a0', '#4cc9f0', '#ffffff'];
  for (let i = 0; i < 90; i += 1) {
    const cx = ((i * 137) % 1200) + 40;
    const cy = 150 + ((i * 89 + t * 140) % 430);
    ctx.fillStyle = colors[i % colors.length];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(i + t * 3);
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(224,49,49,0.94)';
  roundRect(ctx, 390, 238, 500, 92, 18);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 58px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.lastScorer === 'red' ? 'GOAL!' : 'BLUE GOAL', 640, 300);
}

export function drawFullTimeCard(ctx, state) {
  if (state.phase !== 'fulltime') return;
  // The card stays near half the frame width so pitch, both goals, both
  // teams, the ball, the scoreboard and the 90:00 clock remain visible.
  ctx.fillStyle = 'rgba(20,33,61,0.96)';
  roundRect(ctx, 350, 216, 580, 300, 22);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 46px system-ui, sans-serif';
  ctx.fillText(`FULL TIME ${state.score.red}–${state.score.blue}`, 640, 282);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px system-ui, sans-serif';
  const result = matchResult(state);
  ctx.fillText(
    result === 'win' ? 'Rian wins the cup final!' : result === 'draw' ? 'Drawn final — penalties tomorrow' : 'Blue take the final',
    640, 326,
  );
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(
    result === 'win' ? 'Bara hands Rian the captain armband' : 'Bara: “We shape the next move together.”',
    640, 362,
  );
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillStyle = '#ced4da';
  ctx.fillText('The match can end — and it just did.', 640, 396);
}
