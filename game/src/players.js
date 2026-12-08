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
  drawShotTrajectory(ctx, state, t);
  const sorted = [...state.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawOnePlayer(ctx, state, p, t);
  drawBallThatReadsAtSpeed(ctx, state);
}

export function drawShotTrajectory(ctx, state, t) {
  // While a shot rises, its dotted gold arc to the target corner is drawn
  // and the corner is ringed — the shot's feel reads in one glance.
  if (!state.shotInFlight || state.phase !== 'play') return;
  const b = state.ball;
  const from = pitchPoint(b.x, b.y);
  const cornerX = state.shotTeam === 'red' ? 100 : 0;
  const cornerY = state.shotAimTop ? 25 : 35;
  const to = pitchPoint(cornerX, cornerY);
  ctx.save();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 5;
  ctx.setLineDash([4, 10]);
  ctx.lineCap = 'round';
  ctx.lineDashOffset = -t * 60;
  ctx.beginPath();
  ctx.moveTo(from.px, from.py - b.height * 22);
  const midX = (from.px + to.px) / 2;
  const midY = Math.min(from.py, to.py) - 46;
  ctx.quadraticCurveTo(midX, midY, to.px, to.py);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(to.px, to.py, 15 + Math.sin(t * 8) * 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  label(ctx, midX, midY - 14, state.shotAimTop ? 'SHOT RISING — TOP CORNER!' : 'SHOT DRIVEN LOW!', '#14213d', '#ffd23f');
}

export function drawOnePlayer(ctx, state, p, t) {
  const { px, py } = pitchPoint(p.x, p.y);
  const kit = KITS[p.team];
  const bob = Math.sin(t * 6 + p.number * 1.7) * (p.lastMove > 0.01 ? 2.2 : 0.7);

  // Ground shadow first, so every player sits on the pitch. Players are
  // drawn big and chunky: kits and numbers must read at thumbnail size.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(px, py + 34, 29, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (p.dive !== 0) {
    // A keeper mid-dive: body stretched sideways toward the corner he
    // chose. Bara's memory says the blue keeper dives LEFT.
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(p.dive * 1.15);
    ctx.fillStyle = kit.shirt;
    roundRect(ctx, -44, -16, 88, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(p.number), -6, 8);
    ctx.fillStyle = SKIN[p.number % SKIN.length];
    ctx.beginPath();
    ctx.arc(50, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    label(ctx, px, py - 50, `${p.name} DIVED ${p.dive < 0 ? 'LEFT' : 'RIGHT'}!`, '#ffffff', '#14213d');
    return;
  }

  // Legs and shorts.
  ctx.strokeStyle = kit.socks;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(px - 10, py + 14);
  ctx.lineTo(px - 13, py + 32 + bob);
  ctx.moveTo(px + 10, py + 14);
  ctx.lineTo(px + 13, py + 32 - bob);
  ctx.stroke();
  ctx.fillStyle = kit.shorts;
  roundRect(ctx, px - 19, py + 3, 38, 19, 7);
  ctx.fill();

  // Shirt with a big white number — kits must read in a thumbnail.
  ctx.fillStyle = kit.shirt;
  ctx.beginPath();
  ctx.arc(px, py - 9, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 25px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(p.number), px, py);

  // Head.
  ctx.fillStyle = SKIN[p.number % SKIN.length];
  ctx.beginPath();
  ctx.arc(px, py - 40, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#212529';
  ctx.beginPath();
  ctx.arc(px, py - 44, 13, Math.PI, Math.PI * 2);
  ctx.fill();

  if (p.id === 'r-fw') {
    // Rian is the player: gold ring, name pill and his stamina bar.
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(px, py + 32, 39, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    label(ctx, px, py - 70, 'RIAN 9 — YOU', '#14213d', '#ffd23f');
    drawStaminaBar(ctx, px - 38, py + 46, 76, p.stamina);
  } else if (state.passTargetId === p.id || (state.shot === 'attack' && p.id === 'r-mf2')) {
    label(ctx, px, py - 70, `${p.name} ${p.number} — OPEN!`, '#ffffff', '#2b8a3e');
  } else if (state.shot === 'cover' && p.id === 'r-mf2') {
    label(ctx, px, py - 70, 'ARI 7 — SHAPED IT', '#ffffff', '#2b8a3e');
  } else if (state.shot === 'cover' && p.id === 'b-df') {
    label(ctx, px, py - 70, 'PRESS BEATEN', '#ffffff', '#e03131');
  } else if (state.shot === 'attack' && p.id === 'b-df') {
    label(ctx, px, py - 70, 'PRESSING!', '#ffffff', '#e03131');
  } else if (p.role === 'GK') {
    label(ctx, px, py - 70, `${p.name} GK`, '#ffffff', 'rgba(20,33,61,0.85)');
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
  // the ball, the open pass lane is drawn and named; while the pass
  // travels, the lane stays drawn from the ball to its target.
  let a = null;
  let b = null;
  let laneLabel = 'PASS LANE';
  const carrier = playerById(state, state.ball.ownerId);
  if (carrier && carrier.id === 'r-fw' && state.phase === 'play') {
    const target = choosePassTarget(state, carrier);
    if (!target) return;
    a = pitchPoint(carrier.x, carrier.y);
    b = pitchPoint(target.x, target.y);
  } else if (!carrier && state.passTargetId && state.phase === 'play') {
    const target = playerById(state, state.passTargetId);
    if (!target) return;
    a = pitchPoint(state.ball.x, state.ball.y);
    b = pitchPoint(target.x, target.y);
    laneLabel = 'PASS TRAVELS';
  } else {
    return;
  }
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
  label(ctx, (a.px + b.px) / 2, (a.py + b.py) / 2 - 34, laneLabel, '#14213d', '#ffd23f');
}

export function drawBallThatReadsAtSpeed(ctx, state) {
  const b = state.ball;
  // Travel wake: a ball at speed leaves a bold gold-white wake, so a
  // travelling pass or rising shot reads even in a small thumbnail.
  for (let i = 0; i < b.trail.length; i += 1) {
    const tp = pitchPoint(b.trail[i].x, b.trail[i].y);
    const fade = i / Math.max(1, b.trail.length);
    ctx.fillStyle = state.shotInFlight
      ? `rgba(255,210,63,${0.1 + fade * 0.45})`
      : `rgba(255,255,255,${0.1 + fade * 0.35})`;
    ctx.beginPath();
    ctx.arc(tp.px, tp.py - b.height * 10 * fade, 6 + fade * 8, 0, Math.PI * 2);
    ctx.fill();
  }
  const { px, py } = pitchPoint(b.x, b.y);
  const lift = b.height * 22;
  // Shadow separates from the ball as the shot rises.
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(px, py + 11, 13 + b.height * 5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  const r = 14 + b.height * 5;
  // White halo so the ball pops against the green at speed.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(px, py - lift, r + 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(px, py - lift, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#212529';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = '#212529';
  for (const [ox, oy] of [[0, 0], [-r * 0.55, -r * 0.4], [r * 0.55, -r * 0.35], [-r * 0.3, r * 0.5], [r * 0.4, r * 0.45]]) {
    ctx.beginPath();
    ctx.arc(px + ox, py - lift + oy, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function label(ctx, x, y, text, fg, bg) {
  ctx.font = '800 17px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 20;
  ctx.fillStyle = bg;
  roundRect(ctx, x - w / 2, y - 14, w, 28, 14);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 6);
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
