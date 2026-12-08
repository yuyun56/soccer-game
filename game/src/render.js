// Renderer: a floodlit night pitch, striped grass, glowing lantern posts, kit circles with
// numbers, a proper scoreboard bar (teams, score, clock) and title / goal / full-time banners.
import { BALL_RADIUS, FIELD, GOAL, PLAYER_RADIUS, TEAM_AWAY, TEAM_HOME } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const W = FIELD.width, H = FIELD.height;

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;

  function pitch() {
    for (let i = 0; i < 10; i++) { ctx.fillStyle = i % 2 ? '#1d6b38' : '#227a40'; ctx.fillRect((W / 10) * i, 0, W / 10, H); }
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    ctx.beginPath(); ctx.moveTo(W / 2, 18); ctx.lineTo(W / 2, H - 18); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 62, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 4, 0, Math.PI * 2); ctx.fill();
    for (const s of [1, -1]) {
      const x = s === 1 ? 18 : W - 18 - 120;
      ctx.strokeRect(x, H / 2 - 105, 120, 210);
      ctx.strokeRect(s === 1 ? 18 : W - 18 - 48, H / 2 - 55, 48, 110);
    }
    // Goals: bright frames with net shading.
    for (const s of [0, 1]) {
      const x = s === 0 ? 0 : W - GOAL.depth;
      ctx.fillStyle = 'rgba(230,240,255,.35)'; ctx.fillRect(x, GOAL.top, GOAL.depth, GOAL.bottom - GOAL.top);
      ctx.strokeStyle = '#f5f7fa'; ctx.lineWidth = 4; ctx.strokeRect(x, GOAL.top, GOAL.depth, GOAL.bottom - GOAL.top);
      ctx.fillStyle = '#ffd34d';
      ctx.beginPath(); ctx.arc(s === 0 ? 4 : W - 4, GOAL.top - 8, 5, 0, Math.PI * 2); ctx.arc(s === 0 ? 4 : W - 4, GOAL.bottom + 8, 5, 0, Math.PI * 2); ctx.fill();
    }
    const grad = ctx.createRadialGradient(W / 2, H / 2, H / 3, W / 2, H / 2, W / 1.35);
    grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(2,10,20,.42)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  }

  function player(p, isActive) {
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + PLAYER_RADIUS - 2, PLAYER_RADIUS, 6, 0, 0, Math.PI * 2); ctx.fill();
    if (isActive) { ctx.strokeStyle = '#ffe66d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_RADIUS + 6, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = p.team === TEAM_HOME ? '#f5a623' : '#1fb6c9';
    ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_RADIUS, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = p.team === TEAM_HOME ? '#7a4a00' : '#0b5a66'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = p.team === TEAM_HOME ? '#231600' : '#eaffff';
    ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(p.num), p.x, p.y + 1);
  }

  function scoreboard(state) {
    ctx.fillStyle = 'rgba(4,16,28,.88)'; ctx.fillRect(0, 0, W, 46);
    ctx.fillStyle = '#ffd34d'; ctx.fillRect(0, 46, W, 3);
    ctx.font = 'bold 19px system-ui, sans-serif'; ctx.textBaseline = 'middle';
    ctx.textAlign = 'left'; ctx.fillStyle = '#f5a623'; ctx.fillText('LANTERNS', 22, 24);
    ctx.textAlign = 'right'; ctx.fillStyle = '#39d5e8'; ctx.fillText('TIDE', W - 22, 24);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(`${state.score[0]}  –  ${state.score[1]}`, W / 2 - 52, 24);
    const secs = Math.max(0, Math.ceil(state.clock));
    const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    ctx.fillStyle = secs <= 15 && state.phase === 'play' ? '#ff6b6b' : '#ffe66d';
    ctx.font = 'bold 20px ui-monospace, monospace';
    ctx.fillText(clock, W / 2 + 62, 24);
  }

  function banner(title, sub, accent) {
    ctx.fillStyle = 'rgba(3,12,22,.62)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = accent; ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.fillText(title, W / 2, H / 2 - 28);
    ctx.fillStyle = '#eef6ff'; ctx.font = '19px system-ui, sans-serif';
    sub.split('\n').forEach((line, i) => ctx.fillText(line, W / 2, H / 2 + 14 + i * 27));
  }

  function draw(state, screen, best) {
    pitch();
    const sorted = [...state.players].sort((a, b) => a.y - b.y);
    for (const p of sorted) player(p, screen === SCREEN_PLAY && state.players.indexOf(p) === state.activeIdx && p.team === TEAM_HOME);
    const b = state.ball;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 7, BALL_RADIUS, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fdfdf8'; ctx.beginPath(); ctx.arc(b.x, b.y, BALL_RADIUS, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#15202b';
    ctx.beginPath(); ctx.arc(b.x - 3, b.y - 2, 2.6, 0, Math.PI * 2); ctx.arc(b.x + 4, b.y + 3, 2.6, 0, Math.PI * 2); ctx.fill();
    scoreboard(state);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '13px system-ui, sans-serif'; ctx.textAlign = 'left';
    if (screen === SCREEN_PLAY) ctx.fillText('Move WASD / arrows · Shift sprint · Space shoot · X pass · Click aims a shot', 20, H - 14);
    if (state.phase === 'celebrate') {
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffe66d'; ctx.font = 'bold 46px system-ui, sans-serif';
      ctx.fillText(state.lastScorer === TEAM_HOME ? 'GOAL — LANTERNS!' : 'GOAL — TIDE!', W / 2, 108);
    }
    if (screen === SCREEN_TITLE) banner('LANTERN LEAGUE', 'Night Kickoff — a 5-a-side street-light cup final.\nYou steer the ringed Lantern nearest the ball. First whistle in 2:00.\nPress Enter or click to kick off', '#ffd34d');
    else if (screen === SCREEN_PAUSED) banner('PAUSED', 'Press P or Esc to resume', '#9fd8ff');
    else if (screen === SCREEN_OVER) {
      const s = state.score;
      const verdict = s[0] > s[1] ? 'LANTERNS LIFT THE LANTERN CUP!' : s[0] < s[1] ? 'TIDE TAKE THE CUP' : 'SHARED UNDER THE LIGHTS — A DRAW';
      banner('FULL TIME', `${verdict}\nFinal score  Lanterns ${s[0]} – ${s[1]} Tide   ·   Best margin so far: ${best}\nPress Enter to play the rematch`, '#7dffb0');
    }
  }
  return { draw };
}
