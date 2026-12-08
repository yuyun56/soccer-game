// Lantern League world: two 5-a-side teams, one ball, real kick / dribble / goal rules.
// The human steers the home player nearest the ball; everyone else follows simple,
// readable football jobs (hold shape, chase in pairs, keep goal, support the attack).
import { AWAY_FORMATION, BALL_RADIUS, FIELD, GOAL, HOME_FORMATION, MATCH_SECONDS, PLAYER_RADIUS, TEAM_AWAY, TEAM_HOME } from './config.js';

export const EVENT_GOAL_HOME = 1;
export const EVENT_GOAL_AWAY = 2;
export const EVENT_WHISTLE = 4;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function makePlayer(spec, team) {
  return { x: spec.x, y: spec.y, homeX: spec.x, homeY: spec.y, role: spec.role, num: spec.num, team, vx: 0, vy: 0, kickCd: 0, face: team === TEAM_HOME ? 1 : -1 };
}

export function createWorld(random) {
  const state = {
    players: [], ball: { x: FIELD.width / 2, y: FIELD.height / 2, vx: 0, vy: 0, owner: null },
    score: [0, 0], clock: MATCH_SECONDS, phase: 'play', // play | celebrate | fulltime
    holdT: 0,
    celebrateT: 0, lastScorer: -1, activeIdx: 3, time: 0, crowd: random() * 10,
  };

  function kickoff(conceded) {
    state.ball.x = FIELD.width / 2; state.ball.y = FIELD.height / 2;
    state.ball.vx = 0; state.ball.vy = 0; state.ball.owner = null;
    for (const p of state.players) { p.x = p.homeX; p.y = p.homeY; p.vx = 0; p.vy = 0; p.kickCd = 0; }
    // The side that conceded restarts a touch deeper, the scorers a touch higher.
    if (conceded === TEAM_HOME) for (const p of state.players) if (p.team === TEAM_HOME && p.role === 'fw') p.x -= 40;
    if (conceded === TEAM_AWAY) for (const p of state.players) if (p.team === TEAM_AWAY && p.role === 'fw') p.x += 40;
  }

  function reset() {
    state.players = [
      ...HOME_FORMATION.map((s) => makePlayer(s, TEAM_HOME)),
      ...AWAY_FORMATION.map((s) => makePlayer(s, TEAM_AWAY)),
    ];
    state.score = [0, 0]; state.clock = MATCH_SECONDS; state.phase = 'play';
    state.celebrateT = 0; state.lastScorer = -1; state.time = 0;
    kickoff(-1);
  }

  function kick(player, tx, ty, power) {
    const b = state.ball;
    const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1;
    b.vx = (dx / d) * power; b.vy = (dy / d) * power;
    b.owner = null; state.holdT = 0; player.kickCd = 0.45;
    player.face = dx >= 0 ? 1 : -1;
  }

  function aiStep(p, dt, humanIdx) {
    const b = state.ball;
    const myGoalX = p.team === TEAM_HOME ? 0 : FIELD.width;
    const atkGoalX = p.team === TEAM_HOME ? FIELD.width : 0;
    let tx = p.homeX + (b.x - FIELD.width / 2) * 0.22;
    let ty = p.homeY + (b.y - FIELD.height / 2) * 0.28;
    let speed = 118;
    const mates = state.players.filter((q) => q.team === p.team);
    const nearestMate = mates.reduce((best, q) => (dist(q, b) < dist(best, b) ? q : best), mates[0]);
    if (p.role === 'gk' && b.owner === p) {
      if (p.kickCd <= 0) kick(p, FIELD.width / 2 + (p.team === TEAM_HOME ? 120 : -120), FIELD.height / 2 + (random() - 0.5) * 160, 520);
      return;
    }
    if (p.role === 'gk') {
      tx = p.team === TEAM_HOME ? 46 : FIELD.width - 46;
      ty = clamp(b.y, GOAL.top - 30, GOAL.bottom + 30); speed = 235;
      if (dist(p, b) < 80 && Math.abs(b.x - myGoalX) < 62) { tx = b.x; ty = b.y; speed = 238; }
    } else if (b.owner === p) {
      // Held too long in a tackle crowd? Lay it off to the furthest-forward teammate.
      if (state.holdT > 4.5 && p.kickCd <= 0) {
        const mates = state.players.filter((q) => q.team === p.team && q !== p && q.role !== 'gk');
        const mate = mates.reduce((a, q) => ((p.team === TEAM_HOME ? q.x > (a?.x ?? -1) : q.x < (a?.x ?? 1e9)) ? q : a), null) ?? mates[0];
        kick(p, mate.x, mate.y, 400); return;
      }
      // Dribble at goal; shoot in range, else keep running.
      tx = atkGoalX; ty = FIELD.height / 2 + Math.sin(state.time * 1.7 + p.num) * 55; speed = 178;
      if (Math.abs(b.x - atkGoalX) < 235 && p.kickCd <= 0) { kick(p, atkGoalX, FIELD.height / 2 + (random() - 0.5) * 130, 600); return; }
    } else if (nearestMate === p && state.phase === 'play') {
      tx = b.x; ty = b.y; speed = p.role === 'fw' ? 176 : 170;
    } else if (b.owner && b.owner.team !== p.team) {
      tx = b.x; ty = b.y; speed = 158; // second presser joins in
    }
    move(p, tx, ty, speed, dt);
    tryTake(p);
  }

  function move(p, tx, ty, speed, dt) {
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
    if (d > 4) { p.vx = (dx / d) * speed; p.vy = (dy / d) * speed; p.face = dx >= 0 ? 1 : -1; }
    else { p.vx = 0; p.vy = 0; }
    p.x = clamp(p.x + p.vx * dt, PLAYER_RADIUS, FIELD.width - PLAYER_RADIUS);
    p.y = clamp(p.y + p.vy * dt, PLAYER_RADIUS + 8, FIELD.height - PLAYER_RADIUS - 8);
  }

  function tryTake(p) {
    const b = state.ball;
    if (p.kickCd > 0 || state.phase !== 'play') return;
    if (dist(p, b) >= PLAYER_RADIUS + BALL_RADIUS + 3 || Math.hypot(b.vx, b.vy) >= 330) return;
    if (b.owner && b.owner !== p && (b.owner.team === p.team || state.holdT < 0.35)) return; // teammates never steal; opponents need the hold to age
    if (b.owner !== p) { b.owner = p; state.holdT = 0; }
  }

  // human: {x,y,sprint} vector, actions bitmask, click target in field coords or null
  function step(dt, human, actions, click) {
    let events = 0;
    state.time += dt;
    state.holdT += dt;
    for (const p of state.players) p.kickCd = Math.max(0, p.kickCd - dt);
    if (state.phase === 'celebrate') {
      state.celebrateT -= dt;
      if (state.celebrateT <= 0) { state.phase = 'play'; kickoff(state.lastScorer === TEAM_HOME ? TEAM_AWAY : TEAM_HOME); }
      return events;
    }
    if (state.phase === 'fulltime') return events;
    state.clock = Math.max(0, state.clock - dt);
    if (state.clock <= 0.001) { state.clock = 0; state.phase = 'fulltime'; return EVENT_WHISTLE; }

    // Pick the home outfielder nearest the ball as the human's player.
    let best = null, bestD = Infinity;
    for (const p of state.players) {
      if (p.team !== TEAM_HOME || p.role === 'gk') continue;
      const d = dist(p, state.ball); if (d < bestD) { bestD = d; best = p; }
    }
    state.activeIdx = state.players.indexOf(best);

    for (const p of state.players) {
      if (p === best) {
        const sp = human.sprint ? 252 : 205;
        p.x = clamp(p.x + human.x * sp * dt, PLAYER_RADIUS, FIELD.width - PLAYER_RADIUS);
        p.y = clamp(p.y + human.y * sp * dt, PLAYER_RADIUS + 8, FIELD.height - PLAYER_RADIUS - 8);
        if (human.x) p.face = human.x > 0 ? 1 : -1;
        tryTake(p);
        if (state.ball.owner === p && p.kickCd <= 0) {
          if (actions.shoot) {
            const t = click ?? { x: FIELD.width, y: FIELD.height / 2 };
            kick(p, t.x, t.y, 600);
          } else if (actions.pass) {
            const mates = state.players.filter((q) => q.team === TEAM_HOME && q !== p && q.role !== 'gk');
            const mate = mates.reduce((a, q) => (q.x > (a?.x ?? -1) ? q : a), null) ?? mates[0];
            kick(p, mate.x, mate.y, 380);
          }
        }
      } else aiStep(p, dt, state.activeIdx);
    }

    // Ball: owned balls dribble just ahead of their owner; free balls roll with friction.
    const b = state.ball;
    if (b.owner) {
      const o = b.owner;
      b.x = o.x + o.face * (PLAYER_RADIUS + BALL_RADIUS - 2);
      b.y = o.y + (o.vy !== 0 ? Math.sign(o.vy) * 4 : 0);
      b.vx = 0; b.vy = 0;
    } else {
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.vx *= Math.pow(0.28, dt); b.vy *= Math.pow(0.28, dt);
      if (Math.hypot(b.vx, b.vy) < 6) { b.vx = 0; b.vy = 0; }
    }
    // Bodies block a free ball: a keeper or defender in the way parries it (this is a save).
    if (!b.owner) {
      for (const p of state.players) {
        if (p.kickCd > 0.3) continue;
        const d = dist(p, b);
        if (d > 0 && d < PLAYER_RADIUS + BALL_RADIUS) {
          const nx = (b.x - p.x) / d, ny = (b.y - p.y) / d;
          b.x = p.x + nx * (PLAYER_RADIUS + BALL_RADIUS);
          b.y = p.y + ny * (PLAYER_RADIUS + BALL_RADIUS);
          const dot = b.vx * nx + b.vy * ny;
          if (dot < 0) { b.vx -= 1.6 * dot * nx; b.vy -= 1.6 * dot * ny; b.vx *= 0.55; b.vy *= 0.55; }
        }
      }
    }
    // Walls: bounce off top/bottom and off goal posts / back lines outside the mouth.
    if (b.y < BALL_RADIUS + 6) { b.y = BALL_RADIUS + 6; b.vy = Math.abs(b.vy) * 0.72; }
    if (b.y > FIELD.height - BALL_RADIUS - 6) { b.y = FIELD.height - BALL_RADIUS - 6; b.vy = -Math.abs(b.vy) * 0.72; }
    const inMouth = b.y > GOAL.top && b.y < GOAL.bottom;
    if (b.x < BALL_RADIUS + 4) {
      if (inMouth) { state.score[TEAM_AWAY] += 1; state.lastScorer = TEAM_AWAY; state.phase = 'celebrate'; state.celebrateT = 1.6; b.owner = null; return EVENT_GOAL_AWAY; }
      b.x = BALL_RADIUS + 4; b.vx = Math.abs(b.vx) * 0.72;
    }
    if (b.x > FIELD.width - BALL_RADIUS - 4) {
      if (inMouth) { state.score[TEAM_HOME] += 1; state.lastScorer = TEAM_HOME; state.phase = 'celebrate'; state.celebrateT = 1.6; b.owner = null; return EVENT_GOAL_HOME; }
      b.x = FIELD.width - BALL_RADIUS - 4; b.vx = -Math.abs(b.vx) * 0.72;
    }
    // Anyone can win a loose ball they run onto.
    for (const p of state.players) tryTake(p);
    return events;
  }

  reset();
  return { state, step, reset };
}
