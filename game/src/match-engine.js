// match-engine.js — the playable match: ball physics, two 5-player teams,
// passing, pressing, shooting, keepers, the 75:00→90:00 clock, goals with
// kickoff resets, and a full-time ending. Pure logic, no drawing, so the
// node test can prove goal detection, clock end and kickoff reset.

import { updateStaminaSystem, tiredSpeedFactor, shotPowerFactor } from './stamina.js';

export const PITCH = { width: 100, height: 60, goalTop: 24, goalBottom: 36 };
export const MATCH_SECONDS = 90;

function makePlayer(id, team, role, number, name, homeX, homeY) {
  return {
    id, team, role, number, name,
    x: homeX, y: homeY, homeX, homeY,
    stamina: 92, tired: false, face: team === 'red' ? 1 : -1,
    dive: 0, lastMove: 0,
  };
}

export function createPlayableMatch() {
  const players = [
    makePlayer('r-gk', 'red', 'GK', 1, 'SENO', 4, 30),
    makePlayer('r-df', 'red', 'DF', 4, 'GALIH', 22, 30),
    makePlayer('r-mf1', 'red', 'MF', 8, 'BIMO', 38, 16),
    makePlayer('r-mf2', 'red', 'MF', 7, 'ARI', 38, 44),
    makePlayer('r-fw', 'red', 'FW', 9, 'RIAN', 48, 30),
    makePlayer('b-gk', 'blue', 'GK', 1, 'TOMO', 96, 30),
    makePlayer('b-df', 'blue', 'DF', 5, 'RUDI', 78, 30),
    makePlayer('b-mf1', 'blue', 'MF', 6, 'EKO', 62, 16),
    makePlayer('b-mf2', 'blue', 'MF', 10, 'JOKO', 62, 44),
    makePlayer('b-fw', 'blue', 'FW', 11, 'DEDI', 52, 30),
  ];
  return {
    players,
    ball: { x: 50, y: 30, vx: 0, vy: 0, height: 0, ownerId: 'r-fw', trail: [] },
    score: { red: 2, blue: 2 },
    clockSec: 0,
    phase: 'play',
    goalTimer: 0,
    lastScorer: null,
    crowd: 0.25,
    shotInFlight: false,
    shotAimTop: true,
    shotTeam: null,
    passTargetId: null,
    message: 'FINAL — 15 minutes left. Shape the move!',
    memory: 'BARA REMEMBERS: their keeper dives LEFT 7/10',
  };
}

export function displayClock(state) {
  const shown = 75 * 60 + (state.clockSec / MATCH_SECONDS) * 15 * 60;
  const m = Math.floor(shown / 60);
  const s = Math.floor(shown % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function playerById(state, id) {
  return state.players.find((p) => p.id === id);
}

export function rian(state) {
  return playerById(state, 'r-fw');
}

export function kickoffReset(state, concededTeam) {
  for (const p of state.players) {
    p.x = p.homeX; p.y = p.homeY; p.dive = 0;
  }
  state.ball.x = 50; state.ball.y = 30;
  state.ball.vx = 0; state.ball.vy = 0; state.ball.height = 0;
  state.ball.trail = [];
  state.ball.ownerId = concededTeam === 'red' ? 'r-fw' : 'b-fw';
  state.passTargetId = null;
  state.shotInFlight = false;
  state.phase = 'play';
  return state;
}

export function detectGoal(state) {
  const b = state.ball;
  const inMouth = b.y >= PITCH.goalTop && b.y <= PITCH.goalBottom;
  if (!inMouth) return null;
  if (b.x >= PITCH.width) return 'red';
  if (b.x <= 0) return 'blue';
  return null;
}

export function choosePassTarget(state, carrier) {
  // The open teammate: furthest from the nearest opponent, biased forward.
  let best = null; let bestScore = -Infinity;
  for (const mate of state.players) {
    if (mate.team !== carrier.team || mate.id === carrier.id || mate.role === 'GK') continue;
    let nearest = Infinity;
    for (const opp of state.players) {
      if (opp.team === carrier.team) continue;
      nearest = Math.min(nearest, Math.hypot(opp.x - mate.x, opp.y - mate.y));
    }
    const forward = carrier.team === 'red' ? mate.x - carrier.x : carrier.x - mate.x;
    const score = nearest * 1.4 + forward * 0.35;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  return best;
}

export function pressBallCarrier(state, dt) {
  // The nearest opponent presses the carrier; the presser burns stamina,
  // so a shaped move can play around a tired press.
  const owner = playerById(state, state.ball.ownerId);
  if (!owner) return null;
  let presser = null; let dist = Infinity;
  for (const p of state.players) {
    if (p.team === owner.team || p.role === 'GK') continue;
    const d = Math.hypot(p.x - owner.x, p.y - owner.y);
    if (d < dist) { dist = d; presser = p; }
  }
  if (!presser) return null;
  moveToward(state, presser, owner.x, owner.y, 15 * tiredSpeedFactor(presser), dt, true);
  if (dist < 2.2 && presser.stamina > 18) {
    // A fresh presser can nick the ball; a tired one only shadows.
    state.ball.ownerId = presser.id;
    state.message = `${presser.name} wins it back! Press the ball!`;
  }
  return presser;
}

export function holdTeamShape(state, dt) {
  // Off-ball teammates hold spacing around their home spots, shifted a
  // little toward the ball. Holding shape is also how stamina recovers.
  const b = state.ball;
  for (const p of state.players) {
    if (p.id === state.ball.ownerId || p.id === 'r-fw') continue;
    const shiftX = (b.x - 50) * 0.14;
    const shiftY = (b.y - 30) * 0.1;
    if (p.role === 'GK') {
      moveToward(state, p, p.homeX, clamp(24 + (b.y - 30) * 0.35, 24, 36), 12, dt, false);
    } else {
      moveToward(state, p, p.homeX + shiftX, p.homeY + shiftY, 9 * tiredSpeedFactor(p), dt, false);
    }
  }
}

export function shapeAttackingMove(state, dt) {
  // The carrier's teammates offer lanes: one comes short, one runs beyond.
  const owner = playerById(state, state.ball.ownerId);
  if (!owner || owner.role === 'GK') return;
  const dir = owner.team === 'red' ? 1 : -1;
  const mates = state.players.filter((p) => p.team === owner.team && p.role !== 'GK' && p.id !== owner.id);
  mates.sort((a, b2) => Math.hypot(a.x - owner.x, a.y - owner.y) - Math.hypot(b2.x - owner.x, b2.y - owner.y));
  if (mates[0]) moveToward(state, mates[0], owner.x + dir * 8, owner.y + (owner.y < 30 ? 9 : -9), 10, dt, false);
  if (mates[1]) moveToward(state, mates[1], owner.x + dir * 18, clamp(owner.y + (owner.y < 30 ? -8 : 8), 6, 54), 11, dt, false);
}

export function passBall(state, carrier) {
  const target = choosePassTarget(state, carrier);
  if (!target) return null;
  const dx = target.x - state.ball.x;
  const dy = target.y - state.ball.y;
  const d = Math.hypot(dx, dy) || 1;
  const speed = 34;
  state.ball.vx = (dx / d) * speed;
  state.ball.vy = (dy / d) * speed;
  state.ball.height = 0;
  state.ball.ownerId = null;
  state.passTargetId = target.id;
  state.message = `Pass travelling to ${target.name} — shape the move!`;
  return target;
}

export function shootBall(state, carrier, aimTop) {
  // A shot rises: height grows, the shadow separates on screen, and power
  // comes from stamina. Red attacks right; aimTop picks the top corner —
  // the corner Bara's memory points at, away from the left-diving keeper.
  // The crowd surges the moment the shot is struck, and the keeper commits
  // to his dive early — the blue keeper dives LEFT, as Bara remembers.
  const goalX = carrier.team === 'red' ? PITCH.width + 2 : -2;
  const goalY = aimTop ? PITCH.goalTop + 2 : PITCH.goalBottom - 2;
  const dx = goalX - state.ball.x;
  const dy = goalY - state.ball.y;
  const d = Math.hypot(dx, dy) || 1;
  const speed = 58 * shotPowerFactor(carrier);
  state.ball.vx = (dx / d) * speed;
  state.ball.vy = (dy / d) * speed;
  state.ball.height = 1;
  state.ball.ownerId = null;
  state.passTargetId = null;
  state.shotInFlight = true;
  state.shotAimTop = aimTop;
  state.shotTeam = carrier.team;
  state.crowd = Math.min(1, state.crowd + 0.55);
  const keeper = playerById(state, carrier.team === 'red' ? 'b-gk' : 'r-gk');
  if (keeper) keeper.dive = carrier.team === 'red' ? -1 : (aimTop ? -1 : 1);
  state.message = aimTop ? 'Shot rising to the TOP corner!' : 'Shot driven low!';
  return state.ball;
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function moveToward(state, p, tx, ty, speed, dt, sprinting) {
  const dx = tx - p.x; const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  const beforeX = p.x; const beforeY = p.y;
  if (d > 0.2) {
    const step = Math.min(d, speed * dt);
    p.x += (dx / d) * step;
    p.y += (dy / d) * step;
    p.face = dx >= 0 ? 1 : -1;
  }
  p.x = clamp(p.x, 1.5, PITCH.width - 1.5);
  p.y = clamp(p.y, 2, PITCH.height - 2);
  const moved = Math.hypot(p.x - beforeX, p.y - beforeY);
  p.lastMove = moved;
  const inShape = Math.hypot(p.x - p.homeX, p.y - p.homeY) < 9;
  updateStaminaSystem(p, moved, sprinting, inShape, dt);
  return moved;
}

export function stepMatch(state, input, dt) {
  if (state.phase === 'fulltime') return state;
  if (state.phase === 'goal') {
    state.goalTimer -= dt;
    state.crowd = Math.min(1, state.crowd + dt * 2);
    if (state.goalTimer <= 0) {
      if (state.clockSec >= MATCH_SECONDS) {
        state.phase = 'fulltime';
      } else {
        kickoffReset(state, state.lastScorer === 'red' ? 'blue' : 'red');
      }
    }
    return state;
  }

  state.clockSec = Math.min(MATCH_SECONDS, state.clockSec + dt);
  // The crowd holds its roar while a shot is in flight, then settles.
  state.crowd = state.shotInFlight
    ? Math.min(1, state.crowd + dt * 0.8)
    : Math.max(0.25, state.crowd - dt * 0.25);

  const me = rian(state);
  const speed = (input.sprint ? 21 : 13) * tiredSpeedFactor(me);
  const tx = me.x + input.moveX * speed * dt;
  const ty = me.y + input.moveY * speed * dt;
  moveToward(state, me, tx, ty, speed * 4, dt, input.sprint && (input.moveX || input.moveY));

  const owner = playerById(state, state.ball.ownerId);
  if (owner && owner.id === me.id) {
    if (input.shoot) shootBall(state, me, input.aimTop !== false);
    else if (input.pass) passBall(state, me);
  } else if (owner && owner.team === 'blue') {
    // Blue drives at the red goal and shoots when close.
    moveToward(state, owner, 6, 30, 11 * tiredSpeedFactor(owner), dt, false);
    if (owner.x < 22) shootBall(state, owner, owner.y < 30);
  } else if (owner && owner.team === 'red') {
    moveToward(state, owner, 94, owner.y, 10 * tiredSpeedFactor(owner), dt, false);
    if (owner.x > 80) shootBall(state, owner, true);
    else if (Math.random() < dt * 0.5) passBall(state, owner);
  }

  pressBallCarrier(state, dt);
  holdTeamShape(state, dt);
  shapeAttackingMove(state, dt);

  const b = state.ball;
  const carrier = playerById(state, b.ownerId);
  if (carrier) {
    b.x = clamp(carrier.x + carrier.face * 1.8, 0.5, PITCH.width - 0.5);
    b.y = clamp(carrier.y + 0.8, 1, PITCH.height - 1);
    b.vx = 0; b.vy = 0; b.height = Math.max(0, b.height - dt * 3);
  } else {
    b.trail.push({ x: b.x, y: b.y });
    if (b.trail.length > 14) b.trail.shift();
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vx *= Math.pow(0.35, dt);
    b.vy *= Math.pow(0.35, dt);
    b.height = Math.max(0, b.height - dt * 1.4);
    if (b.y < 1) { b.y = 1; b.vy = Math.abs(b.vy) * 0.6; }
    if (b.y > PITCH.height - 1) { b.y = PITCH.height - 1; b.vy = -Math.abs(b.vy) * 0.6; }
    if ((b.x < 0 || b.x > PITCH.width) && !detectGoal(state)) {
      // Wide of the goal: the ball hits the boards behind the line and
      // comes back, instead of leaving the pitch.
      b.vx = -b.vx * 0.55;
      b.x = clamp(b.x, 0.5, PITCH.width - 0.5);
    }
    // Pick-up: the named pass target first, then anyone close.
    let taker = state.passTargetId ? playerById(state, state.passTargetId) : null;
    if (!taker || Math.hypot(taker.x - b.x, taker.y - b.y) > 3.4) {
      taker = state.players.find((p) => p.role !== 'GK' && Math.hypot(p.x - b.x, p.y - b.y) < 2.4) || null;
    }
    if (taker && Math.hypot(taker.x - b.x, taker.y - b.y) < 3.4) {
      b.ownerId = taker.id;
      state.passTargetId = null;
      state.shotInFlight = false;
      if (taker.id === 'r-fw') state.message = 'Rian has it — pass or shoot top-right!';
    }
  }

  const scorer = detectGoal(state);
  if (scorer) {
    state.score[scorer] += 1;
    state.lastScorer = scorer;
    state.phase = 'goal';
    state.goalTimer = 2.2;
    state.crowd = 1;
    state.shotInFlight = false;
    state.ball.ownerId = null;
    state.message = scorer === 'red' ? 'GOAL! Top corner — as Bara said!' : 'Blue score. Chase the game!';
    const keeper = playerById(state, scorer === 'red' ? 'b-gk' : 'r-gk');
    if (keeper) keeper.dive = state.ball.y < 30 ? -1 : 1;
  } else if (state.clockSec >= MATCH_SECONDS) {
    state.phase = 'fulltime';
    state.message = 'FULL TIME';
  }
  return state;
}

export function matchResult(state) {
  if (state.score.red > state.score.blue) return 'win';
  if (state.score.red < state.score.blue) return 'loss';
  return 'draw';
}
