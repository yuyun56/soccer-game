// Boot + main loop for Lantern League. Fixed 1/60 steps, screens title/play/paused/full-time.
// ?seed=N fixes AI flavour; ?shot=start|play|end stages a deterministic scene for screenshots.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_WHISTLE } from './world.js';
import { ACTION_PASS, ACTION_PAUSE, ACTION_SHOOT, ACTION_START, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261208;
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() { try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; } }
function saveBest(v) { try { window.localStorage.setItem(BEST_KEY, String(v)); } catch { /* private mode */ } }

if (shot) {
  const scene = stageShot(shot, world);
  let painted = 0;
  const paint = () => { renderer.draw(world.state, scene.screen, scene.best); if (++painted < 2) requestAnimationFrame(paint); else window.__shotReady = true; };
  requestAnimationFrame(paint);
} else {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE, best = readBest(), acc = 0, last = performance.now();
  const announce = (m) => { status.textContent = m; };
  function start() { world.reset(); acc = 0; screen = SCREEN_PLAY; announce('Kick off. Lanterns attack right.'); }
  function frame(now) {
    requestAnimationFrame(frame);
    acc += Math.min((now - last) / 1000, MAX_FRAME); last = now;
    const actions = input.takeActions();
    if ((actions & ACTION_START) && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) start();
    else if ((actions & ACTION_PAUSE) && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
    else if ((actions & ACTION_PAUSE) && screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('Playing.'); }
    if (screen === SCREEN_PLAY) {
      const click = input.takeClick();
      const clickField = click ? { x: click.x * FIELD.width, y: click.y * FIELD.height } : null;
      const act = { shoot: !!(actions & ACTION_SHOOT), pass: !!(actions & ACTION_PASS) };
      while (acc >= STEP && screen === SCREEN_PLAY) {
        const ev = world.step(STEP, input.vector(), act, clickField);
        act.shoot = false; act.pass = false;
        if (ev & EVENT_WHISTLE) {
          screen = SCREEN_OVER;
          const margin = world.state.score[0] - world.state.score[1];
          if (margin > best) { best = margin; saveBest(best); }
          announce(`Full time. Lanterns ${world.state.score[0]}, Tide ${world.state.score[1]}.`);
        }
        acc -= STEP;
      }
    } else acc = 0;
    renderer.draw(world.state, screen, best);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && screen === SCREEN_PLAY) screen = SCREEN_PAUSED; });
  announce('Lantern League. Press Enter or click to kick off.');
  requestAnimationFrame(frame);
}
