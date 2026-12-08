// Keyboard + mouse input. Movement is a held vector; actions are edge-triggered bits.
export const ACTION_START = 1;
export const ACTION_SHOOT = 2;
export const ACTION_PASS = 4;
export const ACTION_PAUSE = 8;

export function createInput(canvas) {
  const held = new Set();
  let pending = 0;
  let clickTarget = null;
  const down = (code) => held.has(code);
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    held.add(e.code);
    if (e.code === 'Space') pending |= ACTION_SHOOT;
    if (e.code === 'Enter') pending |= ACTION_START;
    if (e.code === 'KeyX' || e.code === 'KeyK') pending |= ACTION_PASS;
    if (e.code === 'KeyP' || e.code === 'Escape') pending |= ACTION_PAUSE;
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    clickTarget = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    pending |= ACTION_START;
  });
  return {
    vector() {
      let x = 0, y = 0;
      if (down('ArrowLeft') || down('KeyA')) x -= 1;
      if (down('ArrowRight') || down('KeyD')) x += 1;
      if (down('ArrowUp') || down('KeyW')) y -= 1;
      if (down('ArrowDown') || down('KeyS')) y += 1;
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len, sprint: down('ShiftLeft') || down('ShiftRight') };
    },
    takeActions() { const a = pending; pending = 0; return a; },
    takeClick() { const c = clickTarget; clickTarget = null; return c; },
  };
}
