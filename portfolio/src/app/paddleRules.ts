// Rules for Paddles, kept free of drawing so they can be tested.
export const W = 320,
  H = 200,
  PADDLE = 34,
  BALL = 8,
  GOAL = 7;
const LEFT = 22, // face of your paddle
  RIGHT = W - LEFT,
  EDGE = 8; // wall thickness
export type Game = {
  you: number;
  them: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  score: [number, number];
  rally: number;
  best: number;
  wait: number;
  aim: number;
};
export type Outcome = "hit" | "wall" | "point" | "miss" | "over";
export type Input = { dir: number; target: number | null };
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const reach = (y: number) => clamp(y, EDGE + PADDLE / 2, H - EDGE - PADDLE / 2);

export function newGame(): Game {
  return {
    you: H / 2,
    them: H / 2,
    x: W / 2,
    y: H / 2,
    vx: 2.2,
    vy: 0.6,
    score: [0, 0],
    rally: 0,
    best: 0,
    wait: 45,
    aim: 0,
  };
}
// Advances one sixtieth of a second.
export function step(
  g: Game,
  input: Input,
  random = Math.random,
): Outcome | undefined {
  g.you = reach(input.target ?? g.you + input.dir * 3.6);
  const goal = g.vx > 0 ? g.y + g.aim : H / 2;
  g.them = reach(g.them + clamp(goal - g.them, -2.1, 2.1));
  if (g.wait > 0) {
    g.wait--;
    return;
  }
  g.x += g.vx;
  g.y += g.vy;
  let event: Outcome | undefined;
  const low = EDGE + BALL / 2,
    high = H - low;
  if (g.y < low || g.y > high) {
    g.vy = g.y < low ? Math.abs(g.vy) : -Math.abs(g.vy);
    g.y = clamp(g.y, low, high);
    event = "wall";
  }
  const mine = g.vx < 0;
  const paddle = mine ? g.you : g.them;
  const depth = mine ? LEFT - (g.x - BALL / 2) : g.x + BALL / 2 - RIGHT;
  if (
    depth >= 0 &&
    depth < 16 &&
    Math.abs(g.y - paddle) < (PADDLE + BALL) / 2
  ) {
    g.vx = (mine ? 1 : -1) * Math.min(5.4, Math.abs(g.vx) * 1.05);
    g.vy = ((g.y - paddle) / (PADDLE / 2)) * 2.4;
    g.x = mine ? LEFT + BALL / 2 : RIGHT - BALL / 2;
    if (mine) {
      g.rally++;
      g.best = Math.max(g.best, g.rally);
      g.aim = (random() - 0.5) * PADDLE * 1.3;
    }
    return "hit";
  }
  if (g.x > -BALL && g.x < W + BALL) return event;
  const won = g.x > W;
  g.score[won ? 0 : 1]++;
  if (g.score[0] >= GOAL || g.score[1] >= GOAL) return "over";
  g.x = W / 2;
  g.y = H / 2 + (random() - 0.5) * 70;
  g.vx = won ? 2.2 : -2.2;
  g.vy = (random() - 0.5) * 2;
  g.rally = 0;
  g.wait = 45;
  return won ? "point" : "miss";
}
