"use client";
import { useEffect, useRef } from "react";
// The same lettering as the favicon
const logo = [
  "1111110111110",
  "1111110111111",
  "0011000110011",
  "0011000111110",
  "0011000111110",
  "0011000110011",
  "0011000110011",
  "0011000111111",
  "0011000111110",
];
const inks = ["#ffcb52", "#629cf3", "#a3e370", "#ff7d54", "#d9a4f5"];

// Fills its parent, so the same component is the full screen saver and its preview.
export function Saver({ kind }: { kind: "logo" | "stars" }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!;
    const c = el.getContext("2d")!;
    let id = 0,
      last = performance.now(),
      ink = 0,
      x = 0.2,
      y = 0.3,
      dx = 1,
      dy = 1;
    const stars = Array.from({ length: 220 }, () => ({
      x: Math.random() * 2 - 1,
      y: Math.random() * 2 - 1,
      z: Math.random() * 0.98 + 0.02,
    }));
    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = el.clientWidth,
        h = el.clientHeight;
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      c.fillStyle = "#000";
      c.fillRect(0, 0, w, h);
      if (kind === "stars") {
        for (const s of stars) {
          s.z -= dt * 0.22;
          if (s.z <= 0.02) s.z = 1;
          const size = Math.max(1, Math.round(((1 - s.z) * w) / 260));
          c.fillStyle = s.z > 0.6 ? "#7f8bc4" : "#fff";
          c.fillRect(
            Math.round(w / 2 + (s.x / s.z) * w * 0.4),
            Math.round(h / 2 + (s.y / s.z) * h * 0.4),
            size,
            size,
          );
        }
      } else {
        const cell = Math.max(2, Math.round(Math.min(w, h) / 48));
        const room = [w - cell * 13, h - cell * 9];
        const speed = Math.min(w, h) * 0.16 * dt;
        x += (dx * speed) / room[0];
        y += (dy * speed) / room[1];
        if (x < 0 || x > 1) {
          x = Math.min(1, Math.max(0, x));
          dx = -dx;
          ink++;
        }
        if (y < 0 || y > 1) {
          y = Math.min(1, Math.max(0, y));
          dy = -dy;
          ink++;
        }
        c.fillStyle = inks[ink % inks.length];
        logo.forEach((row, j) =>
          [...row].forEach((bit, k) => {
            if (bit === "1")
              c.fillRect(
                Math.round(x * room[0]) + k * cell,
                Math.round(y * room[1]) + j * cell,
                cell,
                cell,
              );
          }),
        );
      }
      id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [kind]);
  return <canvas ref={canvas} className="saverCanvas" aria-hidden />;
}
