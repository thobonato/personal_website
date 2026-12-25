import {
  geoDistance,
  geoInterpolate,
  geoOrthographic,
  geoPath,
  geoGraticule,
} from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import atlas from "world-atlas/land-110m.json";
const world = atlas as unknown as Topology;
const land = feature(world, world.objects.land);
const grid = geoGraticule().step([30, 30])();
export type Pair = [number, number];
const R = 414;
// A deliberately schematic path through the Pacific. Interpolate across the
// antimeridian, staying between the tropics and the southern mid-latitudes.
function pacific(t: number): Pair {
  return [-46.63 - 162.17 * t, -23.55 - 10.32 * t + 4 * Math.sin(t * Math.PI)];
}
export function earth(
  canvas: HTMLCanvasElement,
  points: Pair[],
  selected: number,
) {
  const ctx = canvas.getContext("2d")!;
  const tmp = document.createElement("canvas");
  tmp.width = tmp.height = 192;
  const g = tmp.getContext("2d")!;
  const scale = 192 / 1024;
  const globe = geoOrthographic()
    .scale(R * scale)
    .translate([96, 96])
    .precision(0.35);
  const draw = geoPath(globe, g);
  const sphere = { type: "Sphere" } as const;
  const proj = geoOrthographic().scale(R).translate([512, 512]);
  const paths = points.slice(1).map((p, j) => {
    const flight = j === 2 ? pacific : geoInterpolate(points[j], p);
    const h = Math.min(0.135, geoDistance(points[j], p) * 0.24);
    return Array.from({ length: 145 }, (_, k) => ({
      pos: flight(k / 144) as Pair,
      r: 1 + h * Math.sin((k * Math.PI) / 144),
    }));
  });
  function paint(center: Pair) {
    const [lon, lat] = center;
    proj.rotate([-lon, -lat]);
    globe.rotate([-lon, -lat]);
    ctx.clearRect(0, 0, 1024, 1024);
    g.clearRect(0, 0, 192, 192);
    g.beginPath();
    draw(sphere);
    g.fillStyle = "#5084db";
    g.fill();
    g.beginPath();
    draw(grid);
    g.strokeStyle = "#96bafe";
    g.lineWidth = 0.55;
    g.stroke();
    g.beginPath();
    draw(land);
    g.fillStyle = "#a8db87";
    g.fill();
    g.lineWidth = 1.1;
    g.strokeStyle = "#183361";
    g.stroke();
    const im = g.getImageData(0, 0, 192, 192);
    const pixels = im.data;
    for (let y = 0; y < 192; y++)
      for (let x = 0; x < 192; x++) {
        const n = 4 * (x + y * 192);
        if (pixels[n + 3] < 90) {
          pixels[n + 3] = 0;
          continue;
        }
        const u = (x - 96) / 78,
          v = (y - 96) / 78;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const value = z - 0.43 * u - 0.51 * v + ((x + y) % 2 ? 0.09 : -0.09);
        const ink = value < 0.05 ? 0 : value < 0.36 ? 1 : value < 1.04 ? 2 : 3;
        const palette =
          pixels[n + 1] > pixels[n + 2]
            ? [0x315c70, 0x569974, 0x94d47e, 0xd1ed99]
            : [0x232969, 0x3053ae, 0x477bdc, 0x70b2f3];
        const rgb =
          z < 0.17
            ? 0x182044
            : pixels[n + 1] < 105
              ? 0x24416a
              : pixels[n] > 115 && pixels[n + 2] > 200
                ? 0x92b9ed
                : palette[ink];
        pixels[n] = rgb >> 16;
        pixels[n + 1] = (rgb >> 8) & 255;
        pixels[n + 2] = rgb & 255;
        pixels[n + 3] = 255;
      }
    g.putImageData(im, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, 0, 0, 1024, 1024);
    ctx.lineCap = "round";
    const leg = Math.max(0, selected - 1);
    for (const j of paths
      .map((_, j) => j)
      .filter((j) => j !== leg)
      .concat(leg)) {
      if (
        j !== leg &&
        geoDistance(center, points[j]) > Math.PI / 2 &&
        geoDistance(center, points[j + 1]) > Math.PI / 2
      )
        continue;
      ctx.beginPath();
      let pen = false;
      for (const { pos, r } of paths[j]) {
        const [px, py] = proj(pos)!;
        const radius = j === leg ? r : 1 + (r - 1) * 0.55;
        const x = (px - 512) * radius,
          y = (py - 512) * radius;
        if (geoDistance(center, pos) > Math.PI / 2) {
          pen = false;
          continue;
        }
        if (pen) ctx.lineTo(512 + x, 512 + y);
        else ctx.moveTo(512 + x, 512 + y);
        pen = true;
      }
      ctx.setLineDash(j === leg ? [] : [8, 10]);
      ctx.strokeStyle = "#14234fbd";
      ctx.lineWidth = j === leg ? 12 : 6;
      ctx.stroke();
      ctx.strokeStyle = j === leg ? "#ffe06b" : "#fffce8";
      ctx.lineWidth = j === leg ? 7 : 3.5;
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (const j of points
      .map((_, j) => j)
      .filter((j) => j !== selected)
      .concat(selected)) {
      if (geoDistance(center, points[j]) >= Math.PI / 2) continue;
      const [x, y] = proj(points[j])!;
      const current = j === selected;
      const size = current ? 32 : 16;
      ctx.fillStyle = "#121a41";
      ctx.fillRect(x - size / 2 - 4, y - size / 2 - 4, size + 8, size + 8);
      ctx.fillStyle = "#fffbea";
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
      if (current) {
        ctx.fillStyle = "#f24a27";
        ctx.fillRect(x - 11, y - 11, 22, 22);
      }
    }
  }
  return { paint };
}
