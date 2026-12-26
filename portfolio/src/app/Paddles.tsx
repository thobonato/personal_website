"use client";
import { useEffect, useRef, useState } from "react";
import { newGame, step, W, H, PADDLE, BALL, GOAL } from "./paddleRules";
import type { Cue } from "./Sounds";
const KEY = "tb-paddles";
type Mode = "ready" | "play" | "paused" | "over";
type Best = { rally: number; wins: number };

function draw(c: CanvasRenderingContext2D, g: ReturnType<typeof newGame>) {
  const box = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  // Court: a dithered field, with a center line and circle
  box("#262d66", 0, 0, W, H);
  c.fillStyle = "#2c3474";
  for (let y = 8; y < H - 8; y += 4)
    for (let x = (y / 4) % 2 ? 2 : 0; x < W; x += 4) c.fillRect(x, y, 2, 2);
  const line = "#4a56a6";
  box(line, W / 2 - 1, 8, 2, H - 16);
  for (let a = 0; a < 120; a++) {
    const [x, y] = [Math.cos(a / 19.1) * 34, Math.sin(a / 19.1) * 34];
    box(
      line,
      Math.round(x / 2) * 2 + W / 2 - 1,
      Math.round(y / 2) * 2 + H / 2 - 1,
      2,
      2,
    );
  }
  for (const y of [0, H - 8]) {
    box("#c9c9c9", 0, y, W, 8);
    box("#fff", 0, y, W, 1);
    box("#777", 0, y + 7, W, 1);
  }
  // Paddles, beveled like the windows
  for (const [x, y, color, dark] of [
    [14, g.you, "#ffcb52", "#a97a12"],
    [W - 22, g.them, "#629cf3", "#2b57a0"],
  ] as const) {
    const top = y - PADDLE / 2;
    box("#0005", x + 2, top + 2, 8, PADDLE);
    box(dark, x, top, 8, PADDLE);
    box("#fff", x, top, 7, PADDLE - 1);
    box(color, x + 1, top + 1, 6, PADDLE - 2);
  }
  // Ball and its trail, blinking while it waits to be served
  if (g.wait % 12 > 6) return;
  if (!g.wait)
    for (const [k, color] of [
      [3, "#3f3a68"],
      [2, "#7a4a5c"],
      [1, "#c05f45"],
    ] as const)
      box(color, g.x - g.vx * k * 2 - 2, g.y - g.vy * k * 2 - 2, 4, 4);
  const [x, y] = [g.x - BALL / 2, g.y - BALL / 2];
  box("#ff7d54", x + 1, y, BALL - 2, BALL);
  box("#ff7d54", x, y + 1, BALL, BALL - 2);
  box("#ffd9c9", x + 2, y + 1, 2, 2);
}

export function Paddles({
  active,
  cue,
}: {
  active: boolean;
  cue: (k: Cue) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef(newGame());
  const input = useRef({ dir: 0, target: null as number | null });
  const play = useRef(cue);
  play.current = cue;
  const [mode, setMode] = useState<Mode>("ready");
  const [news, tell] = useState("");
  const [best, record] = useState<Best>({ rally: 0, wins: 0 });
  const [, refresh] = useState(0);
  const { score, rally } = game.current;

  useEffect(() => {
    try {
      const b = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      record({ rally: Number(b.rally) || 0, wins: Number(b.wins) || 0 });
    } catch {}
  }, []);
  function keep(next: Best) {
    record(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }
  const finish = useRef(keep);
  finish.current = () =>
    keep({
      rally: Math.max(best.rally, game.current.best),
      wins: best.wins + (game.current.score[0] >= GOAL ? 1 : 0),
    });

  function begin() {
    if (mode !== "paused") {
      game.current = newGame();
      tell("First to " + GOAL);
    }
    setMode("play");
    canvas.current?.focus({ preventScroll: true });
  }

  // Stop the clock whenever the window is not the one being used.
  useEffect(() => {
    const pause = () => setMode((m) => (m === "play" ? "paused" : m));
    if (!active) pause();
    const hidden = () => document.hidden && pause();
    document.addEventListener("visibilitychange", hidden);
    return () => document.removeEventListener("visibilitychange", hidden);
  }, [active]);

  useEffect(() => {
    if (mode !== "play") return;
    const dirs: Record<string, number> = {
      ArrowUp: -1,
      w: -1,
      ArrowDown: 1,
      s: 1,
    };
    const name = (e: KeyboardEvent) =>
      e.key.length === 1 ? e.key.toLowerCase() : e.key;
    function down(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = name(e);
      if (key === "p") setMode("paused");
      if (!(key in dirs)) return;
      e.preventDefault();
      input.current = { dir: dirs[key], target: null };
    }
    function up(e: KeyboardEvent) {
      if (dirs[name(e)] === input.current.dir) input.current.dir = 0;
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      input.current = { dir: 0, target: null };
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [mode]);

  useEffect(() => {
    const c = canvas.current!.getContext("2d")!;
    const g = game.current;
    draw(c, g);
    if (mode !== "play") return;
    let id = 0,
      last = performance.now(),
      owed = 0;
    function frame(now: number) {
      owed = Math.min(100, owed + now - last);
      last = now;
      for (; owed >= 1000 / 60; owed -= 1000 / 60) {
        const event = step(g, input.current);
        if (!event) continue;
        play.current(event);
        if (event === "point") tell("Your point");
        if (event === "miss") tell("Computer’s point");
        if (event === "over") {
          finish.current({ rally: 0, wins: 0 });
          tell("");
          setMode("over");
          return;
        }
        refresh((n) => n + 1);
      }
      draw(c, g);
      id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [mode]);

  return (
    <div className="paddles">
      <div className="folderStatus">
        <span>
          You <b>{score[0]}</b>
        </span>
        <span>
          Computer <b>{score[1]}</b>
        </span>
      </div>
      <div className="court">
        <canvas
          ref={canvas}
          width={W}
          height={H}
          tabIndex={0}
          aria-label="Paddles. Move your paddle with the pointer or the up and down arrow keys."
          onPointerMove={(e) => {
            const b = e.currentTarget.getBoundingClientRect();
            input.current.target = ((e.clientY - b.top) / b.height) * H;
          }}
        />
        {mode !== "play" && (
          <div className="notice">
            <strong>
              {mode === "ready"
                ? "Paddles"
                : mode === "paused"
                  ? "Paused"
                  : score[0] >= GOAL
                    ? "You win"
                    : "Computer wins"}
            </strong>
            <p>
              {mode === "ready"
                ? "Get the ball past the computer. First to " + GOAL + " wins."
                : mode === "paused"
                  ? "Ready when you are."
                  : "You " +
                    score[0] +
                    ", computer " +
                    score[1] +
                    ". Longest rally: " +
                    game.current.best +
                    "."}
            </p>
            <button className="push" onClick={begin}>
              {mode === "ready"
                ? "Start"
                : mode === "paused"
                  ? "Resume"
                  : "Play again"}
            </button>
          </div>
        )}
      </div>
      <div className="folderStatus">
        <span role="status">{news || "Mouse, touch or ↑ ↓"}</span>
        <span>
          Rally <b>{rally}</b> · Best{" "}
          <b>{Math.max(best.rally, game.current.best)}</b> · Wins{" "}
          <b>{best.wins}</b>
        </span>
      </div>
    </div>
  );
}
