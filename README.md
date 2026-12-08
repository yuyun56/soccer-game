# Lantern League: Night Kickoff

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/yuyun56/soccer-game/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/yuyun56/soccer-game/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Lantern League: Night Kickoff is an original 5-a-side soccer game that plays offline in a desktop browser from its own static files — no libraries, no network requests. Under glowing lantern posts on a striped night pitch, the amber Lanterns (you) face the teal Tide in a two-minute cup final: a full pitch with two goals, two numbered teams, a live scoreboard and match clock, kick-offs after every goal, and a full-time result screen with a rematch.

## How to play

- **WASD / Arrow keys** — move the ringed Lantern nearest the ball (control switches automatically as play develops)
- **Shift** — sprint · **Space** — shoot at the Tide goal · **X / K** — pass to the furthest forward teammate
- **Mouse click** — aim a shot at the clicked spot · **P / Esc** — pause · **Enter** — kick off / rematch
- Teammates hold their shape and support the attack; the Tide press in pairs, their keeper tracks the ball, and both keepers come for loose balls near their goal. Score before the clock runs out — when it hits zero the whistle blows and the cup is decided.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — or serve the game/ folder with any static file server
node main.ts   # with MAKEFUN_OUTPUT_DIR set, hands the game in and writes dossier.json
```

---
<sub>Entered on [make.fun](https://make.fun/?ref=sz67g615&utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
