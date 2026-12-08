// shots.js — the four screenshot moments, staged deterministically with
// ?shot=cover|attack|goal|fulltime. Every staged frame keeps the brief's
// completeness set in view: pitch, two goals, two teams, ball, scoreboard
// and clock, with one big readable moment and big text only.

import { playerById } from './match-engine.js';

function place(state, id, x, y) {
  const p = playerById(state, id);
  p.x = x; p.y = y;
  return p;
}

export function stageScreenshotMoment(state, shot) {
  state.shot = shot;
  if (shot === 'cover') {
    // 87:30, the last kick itself: Rian has just struck, the shot is
    // rising toward the top-right corner, keeper TOMO has dived LEFT —
    // exactly as Bara remembered — and the crowd is roaring. The pass
    // that shaped it still shows: Ari's lane behind, a presser beaten.
    state.score = { red: 2, blue: 2 };
    state.clockSec = 75;
    state.phase = 'play';
    state.crowd = 0.95;
    state.shotInFlight = true;
    state.shotAimTop = true;
    state.shotTeam = 'red';
    state.message = '87:30 — RIAN SHOOTS TOP-RIGHT!';
    place(state, 'r-fw', 80, 36);
    place(state, 'r-mf2', 66, 48);
    place(state, 'r-mf1', 55, 14);
    place(state, 'r-df', 30, 30);
    place(state, 'b-df', 72, 27);
    place(state, 'b-mf1', 64, 11);
    place(state, 'b-mf2', 68, 44);
    place(state, 'b-fw', 44, 30);
    const keeper = place(state, 'b-gk', 95, 27);
    keeper.dive = -1;
    state.ball.x = 84.5; state.ball.y = 33;
    state.ball.height = 0.75;
    state.ball.ownerId = null;
    state.ball.trail = [
      { x: 80.8, y: 35.8 }, { x: 81.8, y: 35.1 }, { x: 82.8, y: 34.4 },
      { x: 83.7, y: 33.7 },
    ];
    playerById(state, 'r-fw').stamina = 57;
    playerById(state, 'b-df').stamina = 38;
  } else if (shot === 'attack') {
    // Shaping the move at 82:14: the pass is travelling to Ari on the
    // open lane, a blue defender pressing Rian, stamina spent but working.
    state.score = { red: 2, blue: 2 };
    state.clockSec = 43.4;
    state.phase = 'play';
    state.crowd = 0.5;
    state.message = 'Shape the move — the pass travels to the open man!';
    place(state, 'r-fw', 58, 36);
    place(state, 'r-mf2', 72, 49);
    place(state, 'r-mf1', 46, 16);
    place(state, 'r-df', 24, 30);
    place(state, 'b-df', 63, 30);
    place(state, 'b-mf1', 68, 15);
    place(state, 'b-mf2', 61, 51);
    place(state, 'b-fw', 52, 30);
    place(state, 'b-gk', 96, 27);
    state.ball.x = 63.5; state.ball.y = 41.5;
    state.ball.ownerId = null;
    state.passTargetId = 'r-mf2';
    state.ball.trail = [
      { x: 59.3, y: 37.4 }, { x: 60.8, y: 38.8 }, { x: 62.2, y: 40.2 },
    ];
    playerById(state, 'r-fw').stamina = 62;
    playerById(state, 'b-df').stamina = 41;
  } else if (shot === 'goal') {
    // 88:47: the risen shot is in the top-right corner, the keeper dived
    // LEFT exactly as Bara remembered, and the crowd is on its feet.
    state.score = { red: 3, blue: 2 };
    state.clockSec = 82.7;
    state.phase = 'goal';
    state.goalTimer = 99;
    state.lastScorer = 'red';
    state.crowd = 1;
    state.message = 'GOAL! Top corner — as Bara said!';
    place(state, 'r-fw', 82, 38);
    place(state, 'r-mf2', 70, 48);
    place(state, 'r-mf1', 60, 18);
    place(state, 'b-df', 78, 28);
    place(state, 'b-mf2', 68, 42);
    const keeper = place(state, 'b-gk', 95, 25);
    keeper.dive = -1;
    state.ball.x = 99.4; state.ball.y = 25.6;
    state.ball.height = 1;
    state.ball.ownerId = null;
    state.ball.trail = [
      { x: 88, y: 31 }, { x: 91, y: 29.6 }, { x: 94, y: 28 },
      { x: 96.5, y: 26.8 }, { x: 98.2, y: 26 },
    ];
    playerById(state, 'r-fw').stamina = 54;
  } else if (shot === 'fulltime') {
    // 90:00: the match has ended. The card covers the middle only; the
    // ball rests wide right so pitch, goals, teams and clock stay visible.
    state.score = { red: 3, blue: 2 };
    state.clockSec = 90;
    state.phase = 'fulltime';
    state.lastScorer = 'red';
    state.crowd = 0.9;
    state.message = 'FULL TIME — the match has ended';
    place(state, 'r-fw', 86, 40);
    place(state, 'r-mf2', 74, 50);
    place(state, 'r-mf1', 30, 14);
    place(state, 'r-df', 18, 34);
    place(state, 'b-df', 82, 24);
    place(state, 'b-mf1', 24, 46);
    place(state, 'b-fw', 14, 24);
    state.ball.x = 88; state.ball.y = 43;
    state.ball.height = 0;
    state.ball.ownerId = null;
    playerById(state, 'r-fw').stamina = 48;
  }
  return state;
}
