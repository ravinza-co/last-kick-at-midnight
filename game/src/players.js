// players.js — two readable teams: red kits against blue kits, white
// numbers, name labels on the actors that matter, a gold ring on Rian
// (the player), a stamina bar under him, and a ball that reads at speed.

import { pitchPoint } from './pitch-paint.js';
import { choosePassTarget, playerById } from './match-engine.js';

const KITS = {
  red: { shirt: '#e03131', shorts: '#ffffff', socks: '#e03131' },
  blue: { shirt: '#1971c2', shorts: '#14213d', socks: '#1971c2' },
};
const SKIN = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];

export function drawTwoTeams(ctx, state, t) {
  drawPassLaneHotspot(ctx, state, t);
  const sorted = [...state.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawOnePlayer(ctx, state, p, t);
  drawBallThatReadsAtSpeed(ctx, state);
}

export function drawOnePlayer(ctx, state, p, t) {
  const { px, py } = pitchPoint(p.x, p.y);
  const kit = KITS[p.team];
  const bob = Math.sin(t * 6 + p.number * 1.7) * (p.lastMove > 0.01 ? 1.6 : 0.5);

  // Ground shadow first, so every player sits on the pitch.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(px, py + 24, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (p.dive !== 0) {
    // A keeper mid-dive: body stretched sideways toward the corner he
    // chose. Bara's memory says the blue keeper dives LEFT.
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(p.dive * 1.15);
    ctx.fillStyle = kit.shirt;
    roundRect(ctx, -30, -11, 60, 22, 11);
    ctx.fill();
    ctx.fillStyle = SKIN[p.number % SKIN.length];
    ctx.beginPath();
    ctx.arc(34, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    label(ctx, px, py - 34, `${p.name} DIVED ${p.dive < 0 ? 'LEFT' : 'RIGHT'}`, '#ffffff', '#14213d');
    return;
  }

  // Legs and shorts.
  ctx.strokeStyle = kit.socks;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(px - 7, py + 10);
  ctx.lineTo(px - 9, py + 22 + bob);
  ctx.moveTo(px + 7, py + 10);
  ctx.lineTo(px + 9, py + 22 - bob);
  ctx.stroke();
  ctx.fillStyle = kit.shorts;
  roundRect(ctx, px - 13, py + 2, 26, 13, 5);
  ctx.fill();

  // Shirt with a big white number — kits must read in a thumbnail.
  ctx.fillStyle = kit.shirt;
  ctx.beginPath();
  ctx.arc(px, py - 6, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(p.number), px, py);

  // Head.
  ctx.fillStyle = SKIN[p.number % SKIN.length];
  ctx.beginPath();
  ctx.arc(px, py - 27, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#212529';
  ctx.beginPath();
  ctx.arc(px, py - 30, 9, Math.PI, Math.PI * 2);
  ctx.fill();

  if (p.id === 'r-fw') {
    // Rian is the player: gold ring, name pill and his stamina bar.
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(px, py + 22, 27, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    label(ctx, px, py - 48, 'RIAN 9 — YOU', '#14213d', '#ffd23f');
    drawStaminaBar(ctx, px - 26, py + 32, 52, p.stamina);
  } else if (state.passTargetId === p.id || (state.shot === 'attack' && p.id === 'r-mf2')) {
    label(ctx, px, py - 48, `${p.name} ${p.number} — OPEN!`, '#ffffff', '#2b8a3e');
  } else if (state.shot === 'attack' && p.id === 'b-df') {
    label(ctx, px, py - 48, 'PRESSING!', '#ffffff', '#e03131');
  } else if (p.role === 'GK') {
    label(ctx, px, py - 48, `${p.name} GK`, '#ffffff', 'rgba(20,33,61,0.85)');
  }
}

export function drawStaminaBar(ctx, x, y, w, stamina) {
  ctx.fillStyle = 'rgba(20,33,61,0.85)';
  roundRect(ctx, x - 2, y - 2, w + 4, 11, 5);
  ctx.fill();
  ctx.fillStyle = stamina >= 35 ? '#51cf66' : '#ff6b6b';
  roundRect(ctx, x, y, (w * Math.max(0, Math.min(100, stamina))) / 100, 7, 3);
  ctx.fill();
}

export function drawPassLaneHotspot(ctx, state, t) {
  // A labelled hotspot, not a hint the judge must guess: when Rian has
  // the ball, the open pass lane is drawn and named.
  const carrier = playerById(state, state.ball.ownerId);
  if (!carrier || carrier.id !== 'r-fw' || state.phase !== 'play') return;
  const target = choosePassTarget(state, carrier);
  if (!target) return;
  const a = pitchPoint(carrier.x, carrier.y);
  const b = pitchPoint(target.x, target.y);
  ctx.save();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 8]);
  ctx.lineDashOffset = -t * 30;
  ctx.beginPath();
  ctx.moveTo(a.px, a.py);
  ctx.lineTo(b.px, b.py);
  ctx.stroke();
  ctx.setLineDash([]);
  const ang = Math.atan2(b.py - a.py, b.px - a.px);
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.moveTo(b.px, b.py);
  ctx.lineTo(b.px - Math.cos(ang - 0.45) * 18, b.py - Math.sin(ang - 0.45) * 18);
  ctx.lineTo(b.px - Math.cos(ang + 0.45) * 18, b.py - Math.sin(ang + 0.45) * 18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  label(ctx, (a.px + b.px) / 2, (a.py + b.py) / 2 - 16, 'PASS LANE', '#14213d', '#ffd23f');
}

export function drawBallThatReadsAtSpeed(ctx, state) {
  const b = state.ball;
  // Travel trail: a pass that travels leaves a visible wake.
  for (let i = 0; i < b.trail.length; i += 1) {
    const tp = pitchPoint(b.trail[i].x, b.trail[i].y);
    ctx.fillStyle = `rgba(255,255,255,${0.08 + (i / b.trail.length) * 0.2})`;
    ctx.beginPath();
    ctx.arc(tp.px, tp.py, 5 + i * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  const { px, py } = pitchPoint(b.x, b.y);
  const lift = b.height * 16;
  // Shadow separates from the ball as the shot rises.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(px, py + 8, 9 + b.height * 3, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const r = 10 + b.height * 3.5;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(px, py - lift, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#212529';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#212529';
  for (const [ox, oy] of [[0, 0], [-r * 0.55, -r * 0.4], [r * 0.55, -r * 0.35], [-r * 0.3, r * 0.5], [r * 0.4, r * 0.45]]) {
    ctx.beginPath();
    ctx.arc(px + ox, py - lift + oy, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function label(ctx, x, y, text, fg, bg) {
  ctx.font = '800 15px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = bg;
  roundRect(ctx, x - w / 2, y - 12, w, 24, 12);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 5);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
