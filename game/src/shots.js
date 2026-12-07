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
    // Kickoff of the last 15 minutes: both teams in formation, Rian on
    // the ball at the centre spot, every system pill already visible.
    state.score = { red: 2, blue: 2 };
    state.clockSec = 0;
    state.phase = 'play';
    state.crowd = 0.4;
    state.message = 'FINAL 2–2 · 15 MINUTES LEFT — shape the move!';
    place(state, 'r-fw', 48, 30);
    place(state, 'r-mf2', 38, 45);
    place(state, 'r-mf1', 38, 15);
    place(state, 'b-fw', 54, 30);
    place(state, 'b-df', 76, 30);
    state.ball.x = 50; state.ball.y = 31;
    state.ball.ownerId = 'r-fw';
    playerById(state, 'r-fw').stamina = 88;
  } else if (shot === 'attack') {
    // Shaping the move at 82:14: Rian on the ball, Ari open on the pass
    // lane, a blue defender pressing, stamina spent but working.
    state.score = { red: 2, blue: 2 };
    state.clockSec = 43.4;
    state.phase = 'play';
    state.crowd = 0.45;
    state.message = 'Shape the move — pass to the open man!';
    place(state, 'r-fw', 58, 36);
    place(state, 'r-mf2', 72, 49);
    place(state, 'r-mf1', 46, 16);
    place(state, 'r-df', 24, 30);
    place(state, 'b-df', 64, 29);
    place(state, 'b-mf1', 68, 15);
    place(state, 'b-mf2', 61, 51);
    place(state, 'b-fw', 52, 30);
    place(state, 'b-gk', 96, 27);
    state.ball.x = 60; state.ball.y = 37;
    state.ball.ownerId = 'r-fw';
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
