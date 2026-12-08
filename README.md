# Last Kick at Midnight

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/ravinza-co/last-kick-at-midnight/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/ravinza-co/last-kick-at-midnight/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A playable 5v5 cup-final soccer game. The final is 2–2 with 15 minutes
left. You are Rian, the substitute striker. Injured captain Bara watches
from the bench and remembers one thing: their keeper dives LEFT 7/10.
Shape the move instead of chasing the ball — pass to the open man, let
the presser tire, then shoot top-right before the clock reaches 90:00.

## Run it

```sh
node serve.ts
# open http://localhost:8092
```

Hand in the entry files the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Run the local proof (goal detection, clock end, kickoff reset, pass
travel, shot crowd surge and keeper dive, ball wake, pressing, stamina
drain and recovery):

```sh
node test/match.test.mjs
```

## How it plays

- A complete match: marked pitch, two goals with nets, two 5-player
  teams in red and blue kits, a ball with physics and a travel trail,
  a scoreboard, and a clock that runs 75:00 to 90:00 and ends the match.
- Move with WASD or arrow keys. Pass with J or a click — the pass lane
  to the open teammate is drawn and labelled, and stays drawn while the
  pass travels. Shoot with Space or K; the shot rises, its dotted gold
  trajectory arcs to the target corner, the keeper commits to his dive,
  and the crowd surges the moment the shot is struck. Sprint with Shift.
- Big, chunky players in numbered kits and a ball with a bold travel
  wake, so kits, numbers and the ball read at thumbnail size and at
  speed. The systems checklist under the pitch names the live state:
  pass travels or shot rising, stamina, pressing, crowd roaring.
- Stamina is a real system: sprinting drains it, a tired player runs
  slower and shoots weaker, and holding team shape recovers it. The
  stamina bar sits in the scoreboard and under Rian.
- Depth: teammates hold shape and offer lanes, the nearest opponent
  presses the ball carrier and burns stamina doing it, keepers track
  the ball, goals reset to kickoff, and the crowd jumps when the ball
  crosses the line.
- Bara's memory is on screen the whole match: his badge says the keeper
  dives LEFT 7/10, his touchline lines react to the score and the
  clock, and after the top-right goal he hands Rian the armband.
- Screenshots: `screenshots/1-cover.jpg` to `4-fulltime.jpg`, staged
  with `?shot=cover|attack|goal|fulltime` (see `shots.json`). Every
  shot shows pitch, two goals, two teams, ball, scoreboard and clock.

## Source layout

- `game/src/pitch-paint.js` — marked pitch, two goals and nets, crowd, floodlights
- `game/src/players.js` — two readable teams, pass-lane hotspot, ball that reads at speed
- `game/src/match-engine.js` — ball physics, passing, pressing, shooting, clock, goals, kickoff
- `game/src/stamina.js` — sprint drain, tired slowdown, shape recovery
- `game/src/controls.js` — keyboard and mouse for Rian
- `game/src/scoreboard.js` — scoreboard, clock, objective, systems checklist, full-time card
- `game/src/dialogue.js` — Bara on the bench and his keeper memory
- `game/src/shots.js` — the four screenshot moments
- `game/src/main.js` — boot, render loop, sound, restart
- `main.ts` — copies `game/` and `screenshots/` out and writes the dossier
- `test/match.test.mjs` — node proof for the engine and stamina

---

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards
