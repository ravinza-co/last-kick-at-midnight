// match.test.mjs — node proof for the match engine and stamina system:
// goal detection, clock end, kickoff reset, pass travel, pressing,
// stamina drain and shape recovery. Run: node test/match.test.mjs

import assert from 'node:assert/strict';
import {
  createPlayableMatch, stepMatch, detectGoal, kickoffReset,
  displayClock, passBall, shootBall, rian, playerById, matchResult,
} from '../game/src/match-engine.js';
import { updateStaminaSystem, tiredSpeedFactor, shotPowerFactor } from '../game/src/stamina.js';

const idle = { moveX: 0, moveY: 0, sprint: false, pass: false, shoot: false, aimTop: true };
let passed = 0;
function check(name, fn) { fn(); passed += 1; console.log('PASS', name); }

check('kickoff state is complete: 5v5, 2-2, clock 75:00', () => {
  const s = createPlayableMatch();
  assert.equal(s.players.filter((p) => p.team === 'red').length, 5);
  assert.equal(s.players.filter((p) => p.team === 'blue').length, 5);
  assert.equal(s.score.red, 2);
  assert.equal(s.score.blue, 2);
  assert.equal(displayClock(s), '75:00');
});

check('goal detection: ball over the right line in the mouth is red', () => {
  const s = createPlayableMatch();
  s.ball.x = 100.5; s.ball.y = 30;
  assert.equal(detectGoal(s), 'red');
  s.ball.x = -0.5;
  assert.equal(detectGoal(s), 'blue');
  s.ball.x = 100.5; s.ball.y = 10;
  assert.equal(detectGoal(s), null);
});

check('a rising top-corner shot scores and the crowd reacts', () => {
  const s = createPlayableMatch();
  const me = rian(s);
  me.x = 88; me.y = 30;
  s.ball.x = 90; s.ball.y = 30; s.ball.ownerId = 'r-fw';
  shootBall(s, me, true);
  assert.ok(s.ball.height > 0, 'shot rises');
  for (let i = 0; i < 40 && s.phase === 'play'; i += 1) stepMatch(s, idle, 0.05);
  assert.equal(s.score.red, 3);
  assert.equal(s.phase, 'goal');
  assert.equal(s.crowd, 1);
});

check('kickoff reset returns both teams and the ball to the centre', () => {
  const s = createPlayableMatch();
  s.score.red = 3;
  kickoffReset(s, 'blue');
  assert.equal(s.ball.x, 50);
  assert.equal(s.ball.y, 30);
  assert.equal(s.ball.ownerId, 'b-fw');
  for (const p of s.players) {
    assert.equal(p.x, p.homeX);
    assert.equal(p.y, p.homeY);
  }
  assert.equal(s.phase, 'play');
});

check('clock ends the match at 90:00 with a result', () => {
  const s = createPlayableMatch();
  s.clockSec = 89.9;
  stepMatch(s, idle, 0.2);
  assert.equal(displayClock(s), '90:00');
  assert.equal(s.phase, 'fulltime');
  assert.equal(matchResult(s), 'draw');
});

check('a pass travels to the open teammate', () => {
  const s = createPlayableMatch();
  const me = rian(s);
  me.x = 50; me.y = 30;
  s.ball.x = 52; s.ball.y = 30; s.ball.ownerId = 'r-fw';
  const target = passBall(s, me);
  assert.ok(target && target.team === 'red' && target.id !== 'r-fw');
  assert.equal(s.ball.ownerId, null, 'ball is travelling');
  for (let i = 0; i < 60 && !s.ball.ownerId; i += 1) stepMatch(s, idle, 0.05);
  assert.ok(s.ball.ownerId, 'someone receives the pass');
});

check('stamina drains on sprint, recovers in shape, tires the legs', () => {
  const s = createPlayableMatch();
  const me = rian(s);
  me.stamina = 80;
  updateStaminaSystem(me, 2, true, false, 1);
  assert.ok(me.stamina < 60, `sprint drains (${me.stamina})`);
  const drained = me.stamina;
  updateStaminaSystem(me, 0, false, true, 1);
  assert.ok(me.stamina > drained, 'holding shape recovers');
  me.stamina = 20;
  updateStaminaSystem(me, 0, false, false, 0.01);
  assert.equal(me.tired, true);
  assert.ok(tiredSpeedFactor(me) < 0.7);
  assert.ok(shotPowerFactor(me) < 0.75);
  me.stamina = 100;
  assert.equal(tiredSpeedFactor(me), 1);
});

check('a struck shot surges the crowd and commits the keeper dive', () => {
  const s = createPlayableMatch();
  const me = rian(s);
  me.x = 80; me.y = 36;
  s.ball.x = 82; s.ball.y = 36; s.ball.ownerId = 'r-fw';
  const crowdBefore = s.crowd;
  shootBall(s, me, true);
  assert.equal(s.shotInFlight, true, 'shot is in flight');
  assert.ok(s.crowd > crowdBefore + 0.4, `crowd surges ${crowdBefore} -> ${s.crowd}`);
  assert.equal(playerById(s, 'b-gk').dive, -1, 'blue keeper dives LEFT, as Bara remembers');
  for (let i = 0; i < 40 && s.phase === 'play'; i += 1) stepMatch(s, idle, 0.05);
  assert.equal(s.shotInFlight, false, 'flight ends with the goal');
  assert.equal(s.score.red, 3);
});

check('a travelling ball leaves a wake trail', () => {
  const s = createPlayableMatch();
  const me = rian(s);
  me.x = 78; me.y = 36;
  s.ball.x = 80; s.ball.y = 36; s.ball.ownerId = 'r-fw';
  shootBall(s, me, true);
  stepMatch(s, idle, 0.05);
  stepMatch(s, idle, 0.05);
  assert.ok(s.ball.trail.length >= 2, `wake grows (${s.ball.trail.length})`);
  assert.ok(s.ball.x > 80, 'ball travelled toward goal');
});

check('pressing burns the presser stamina', () => {
  const s = createPlayableMatch();
  const presser = playerById(s, 'b-df');
  presser.x = 55; presser.y = 30; presser.stamina = 90;
  const me = rian(s);
  me.x = 50; me.y = 30;
  s.ball.ownerId = 'r-fw'; s.ball.x = 52; s.ball.y = 30;
  const before = presser.stamina;
  for (let i = 0; i < 20; i += 1) stepMatch(s, idle, 0.05);
  assert.ok(presser.stamina < before, `presser tired ${before} -> ${presser.stamina}`);
});

console.log(`\n${passed}/10 match tests PASS`);
