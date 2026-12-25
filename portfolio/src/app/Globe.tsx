"use client";
import { useRef, useEffect, useState } from "react";
import { geoOrthographic, geoDistance, geoInterpolate } from "d3-geo";
import { earth } from "./Earth";
import { ArrowLeft, ArrowRight } from "lucide-react";
export const cities: [string, string, number, number][] = [
  ["São Paulo", "Brazil", -46.63, -23.55],
  ["San José", "Costa Rica", -84.09, 9.93],
  ["São Paulo", "Brazil", -46.63, -23.55],
  ["Sydney", "Australia", 151.2, -33.87],
  ["Philadelphia", "USA", -75.16, 39.95],
  ["Los Angeles", "USA", -118.24, 34.05],
  ["San Francisco", "USA", -122.42, 37.77],
  ["Boston", "USA", -71.06, 42.36],
  ["New York City", "USA", -74, 40.71],
];
type Pair = [number, number];
const points = cities.map((c) => c.slice(2) as Pair);
const gap = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;
const clamp = (n: number) => Math.min(86, Math.max(-86, n));
// Bias the camera to show the approach rather than looking straight down the route.
function viewpoint(i: number): Pair {
  if (i === 0) return [-61, -4];
  if (i === 3) return [-128, -20];
  const here = points[i],
    prev = points[i - 1];
  const distance = geoDistance(prev, here);
  // View the flight plane obliquely so even a polar arc has visible curvature.
  const mid = geoInterpolate(prev, here)(distance > 1.6 ? 0.5 : 0.63);
  const rad = Math.PI / 180;
  const vec = ([lon, lat]: Pair) => [
    Math.cos(lat * rad) * Math.cos(lon * rad),
    Math.cos(lat * rad) * Math.sin(lon * rad),
    Math.sin(lat * rad),
  ];
  const a = vec(prev),
    b = vec(here);
  const normal = a.map(
    (_, k) => a[(k + 1) % 3] * b[(k + 2) % 3] - a[(k + 2) % 3] * b[(k + 1) % 3],
  );
  const sign = normal[2] * (mid[1] > 0 ? -1 : 1) < 0 ? -1 : 1;
  const tilt = (distance > 1.6 ? 38 : 25) * rad;
  const [x, y, z] = vec(mid).map(
    (v, k) =>
      v * Math.cos(tilt) +
      (sign * normal[k] * Math.sin(tilt)) / Math.sin(distance),
  );
  return [Math.atan2(y, x) / rad, clamp(Math.asin(z) / rad)];
}
export function Globe({
  i,
  pick,
  preview,
}: {
  i: number;
  pick: (j: number) => void;
  preview: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [list, show] = useState(false);
  const cityButton = useRef<HTMLButtonElement>(null);

  const [version, rerun] = useState(0);
  function go(j: number) {
    show(false);
    pick((9 + j) % 9);
    rerun((n) => n + 1);
  }
  const center = useRef<Pair>([viewpoint(i)[0] - 58, viewpoint(i)[1]]);
  const drag = useRef<{
    x: number;
    y: number;
    time: number;
    v: number;
    start: Pair;
    moved: boolean;
  } | null>(null);
  const render = useRef((quick = true) => {});
  const frame = useRef(0);
  useEffect(() => {
    const model = earth(canvas.current!, points, i);
    const paint = () => model.paint(center.current);
    render.current = paint;
    const [a, b] = center.current,
      [x, y] = viewpoint(i);
    const start = performance.now();
    function step(t: number) {
      const u = matchMedia("(prefers-reduced-motion:reduce)").matches
        ? 1
        : Math.min(1, Math.max(0, (t - start) / 850));
      const s = u * u * (3 - 2 * u);
      center.current = [a + gap(a, x) * s, b + (y - b) * s];
      paint();
      if (u < 1) frame.current = requestAnimationFrame(step);
    }
    if (a === x && b === y) paint();
    else frame.current = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame.current);
    };
  }, [i, version]);
  return (
    <div className="world smallWorld">
      <div className="space">
        <div className="planet">
          <canvas
            ref={canvas}
            width="1024"
            height="1024"
            tabIndex={0}
            aria-label="Drag the globe or use the arrow keys to visit each city"
            onKeyDown={(e) => {
              if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
                e.preventDefault();
                go(i + (e.key === "ArrowLeft" ? -1 : 1));
              }
            }}
            onPointerDown={(e) => {
              cancelAnimationFrame(frame.current);
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = {
                x: e.clientX,
                y: e.clientY,
                time: e.timeStamp,
                v: 0,
                start: center.current,
                moved: false,
              };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d) return;
              const dx = e.clientX - d.x,
                dy = e.clientY - d.y;
              if (!d.moved && Math.hypot(dx, dy) < 3) return;
              const k = 135 / e.currentTarget.clientWidth;
              d.moved = true;
              d.v = Math.max(
                -5,
                Math.min(5, (-dx * k * 16) / Math.max(8, e.timeStamp - d.time)),
              );
              d.time = e.timeStamp;
              d.x = e.clientX;
              d.y = e.clientY;
              center.current = [
                center.current[0] - dx * k,
                clamp(center.current[1] + dy * k),
              ];
              render.current();
            }}
            onPointerCancel={() => (drag.current = null)}
            onPointerUp={(e) => {
              const d = drag.current;
              drag.current = null;
              if (!d) return;
              if (!d.moved) {
                const box = e.currentTarget.getBoundingClientRect();
                const p = geoOrthographic()
                  .scale((box.width * 414) / 1024)
                  .translate([box.width / 2, box.height / 2])
                  .rotate([-center.current[0], -center.current[1]]);
                const pos = p.invert!([
                  e.clientX - box.left,
                  e.clientY - box.top,
                ]);
                if (pos) {
                  const ds = points.map((c) => geoDistance(c, pos)),
                    min = Math.min(...ds);
                  if (min < 0.14) {
                    go(ds.indexOf(min));
                    return;
                  }
                }
                go(i);
                return;
              }
              if (
                e.timeStamp - d.time > 70 ||
                matchMedia("(prefers-reduced-motion:reduce)").matches
              ) {
                render.current(false);
                return;
              }
              function coast() {
                if (!d || Math.abs(d.v) < 0.03) {
                  render.current(false);
                  return;
                }
                center.current = [center.current[0] + d.v, center.current[1]];
                d.v *= 0.9;
                render.current();
                frame.current = requestAnimationFrame(coast);
              }
              coast();
            }}
          />
        </div>
        <button
          className="picture"
          title="View city wallpaper"
          aria-label="View city wallpaper"
          onClick={preview}
        >
          <span className={"scene city" + i} />
        </button>
      </div>
      <div className="cityNav" aria-live="polite">
        <button aria-label="Previous city" onClick={() => go(i - 1)}>
          <ArrowLeft />
        </button>
        <div
          className="selector"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) show(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && list) {
              e.stopPropagation();
              show(false);
              cityButton.current?.focus();
            }
          }}
        >
          <button
            className="city"
            ref={cityButton}
            aria-label={"Choose a city, " + cities[i][0]}
            aria-expanded={list}
            onClick={() => show(!list)}
          >
            <b key={i}>
              {cities[i][0]}, {cities[i][1]}{" "}
              <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden>
                <path
                  d="M1 1l5 5 5-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </b>
            <span>
              {i === 0 ? "Birthplace" : i === 2 ? "Back home" : "Stop"} ·{" "}
              {i + 1} of 9
            </span>
          </button>
          {list && (
            <div className="cities">
              {cities.map(([name, country], j) => (
                <button
                  key={j}
                  aria-pressed={i === j}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    go(j);
                    cityButton.current?.focus();
                  }}
                >
                  <small>0{j + 1}</small>
                  {name}
                  {j === 2 ? " (return)" : ""}
                </button>
              ))}
            </div>
          )}
        </div>
        <button aria-label="Next city" onClick={() => go(i + 1)}>
          <ArrowRight />
        </button>
      </div>
      <div className="route">
        {cities.map(([name], j) => (
          <button
            key={j}
            aria-pressed={i === j}
            title={name}
            aria-label={name + " stop " + (j + 1)}
            onClick={() => go(j)}
          >
            <span />
          </button>
        ))}
      </div>
      <div className="leg">
        {i === 0
          ? "Born in São Paulo"
          : i === 3
            ? "São Paulo → Sydney · South Pacific"
            : cities[i - 1][0] +
              " → " +
              cities[i][0] +
              "  ·  " +
              Math.round(
                6371 * geoDistance(points[i - 1], points[i]),
              ).toLocaleString("en-US") +
              " km"}
      </div>
    </div>
  );
}
