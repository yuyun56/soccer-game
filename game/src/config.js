// Lantern League: Night Kickoff — shared constants.
// Logical field size; the renderer scales this to the window.
export const FIELD = { width: 960, height: 600 };
export const STEP = 1 / 60;
export const MATCH_SECONDS = 120;
export const GOAL = { top: 235, bottom: 365, depth: 26 };
export const BALL_RADIUS = 9;
export const PLAYER_RADIUS = 14;
export const BEST_KEY = 'lantern-league-best';
export const TEAM_HOME = 0; // Lanterns (amber), attacks right
export const TEAM_AWAY = 1; // Tide (teal), attacks left
export const HOME_FORMATION = [
  { x: 70, y: 300, role: 'gk', num: 1 },
  { x: 210, y: 170, role: 'df', num: 4 },
  { x: 210, y: 430, role: 'df', num: 5 },
  { x: 380, y: 300, role: 'mf', num: 8 },
  { x: 470, y: 210, role: 'fw', num: 9 },
];
export const AWAY_FORMATION = [
  { x: 890, y: 300, role: 'gk', num: 1 },
  { x: 750, y: 170, role: 'df', num: 3 },
  { x: 750, y: 430, role: 'df', num: 6 },
  { x: 580, y: 300, role: 'mf', num: 7 },
  { x: 490, y: 390, role: 'fw', num: 10 },
];
