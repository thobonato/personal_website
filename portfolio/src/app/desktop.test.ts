import assert from "node:assert/strict";
import { newGame, step, GOAL, H } from "./paddleRules";
import { clean, defaults } from "./settings";

// A ball that meets your paddle comes back faster; one that gets by costs a point.
const g = newGame();
Object.assign(g, { wait: 0, x: 28, y: 100, vx: -3, vy: 0 });
assert.equal(step(g, { dir: 0, target: 100 }), "hit");
assert.ok(g.vx > 3 && g.rally === 1);
Object.assign(g, { x: -11, y: 180, vx: -3, vy: 0 });
assert.equal(step(g, { dir: 0, target: 20 }), "miss");
assert.deepEqual([g.score, g.rally, g.best], [[0, 1], 0, 1]);

// Whole games always finish, stay in bounds, and neither side is unbeatable.
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function play(speed: number) {
  const s = newGame();
  let slip = 0;
  for (let i = 0; i < 400000; i++) {
    const d = s.y + slip - s.you;
    const event = step(
      s,
      { dir: Math.max(-speed, Math.min(speed, d / 3.6)), target: null },
      random,
    );
    if (event === "hit") slip = (random() - 0.5) * 34;
    assert.ok(s.y >= 0 && s.y <= H && s.you > 0 && s.you < H);
    if (event === "over") return s;
  }
  throw new Error("game never ended");
}
const count = (speed: number) =>
  Array.from({ length: 60 }, () => play(speed)).filter(
    (s) => s.score[0] === GOAL,
  ).length;
const [skilled, casual, slow] = [count(1), count(0.5), count(0.3)];
console.log(`wins of 60: skilled ${skilled}, casual ${casual}, slow ${slow}`);
assert.ok(skilled > 30 && slow < 30);

// Damaged storage falls back field by field.
assert.deepEqual(clean(null), defaults);
const s = clean({
  city: 99,
  volume: "loud",
  tone: "toString",
  sound: false,
  icons: { 1: { x: 5, y: 6 }, 2: { x: "a" } },
});
assert.deepEqual(s, {
  ...defaults,
  sound: false,
  icons: { 1: { x: 5, y: 6 } },
});
console.log("ok");
