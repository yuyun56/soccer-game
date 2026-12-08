// Screenshot staging for ?shot=start|play|end: deterministic scenes played forward with a
// simple autopilot steering the home side, so each frame is a real moment of this game.
import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function autopilot(state) {
  const b = state.ball;
  const active = state.players[state.activeIdx];
  if (!active) return { x: 0, y: 0, sprint: false, shoot: false, pass: false };
  if (b.owner === active) {
    const dx = 960 - b.x;
    return { x: 1, y: Math.sign(300 - b.y) * 0.4, sprint: dx < 260, shoot: dx < 200, pass: false };
  }
  if (b.owner && b.owner.team === 0) return { x: Math.sign(b.x - active.x) * 0.4, y: Math.sign(b.y - active.y) * 0.4, sprint: false, shoot: false, pass: false };
  return { x: Math.sign(b.x - active.x), y: Math.sign(b.y - active.y), sprint: true, shoot: false, pass: false };
}

const idle = { x: 0, y: 0, sprint: false, shoot: false, pass: false };

export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    for (let i = 0; i < 22 / STEP; i++) { const a = autopilot(world.state); world.step(STEP, a, a, null); }
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    for (let i = 0; i < 55 / STEP; i++) { const a = autopilot(world.state); world.step(STEP, a, a, null); }
    // Stage the final whistle honestly: run the clock out and show the real full-time screen.
    world.state.clock = 0.01;
    world.step(STEP, idle, idle, null);
    return { screen: SCREEN_OVER, best: Math.abs(world.state.score[0] - world.state.score[1]) };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
