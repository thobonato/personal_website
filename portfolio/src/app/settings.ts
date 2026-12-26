export type Pos = { x: number; y: number };
export const patterns = {
  classic: "Classic",
  graphite: "Graphite",
  moss: "Moss",
  plum: "Plum",
};
export const highlights = {
  Navy: "#152a79",
  Teal: "#0b5a5e",
  Forest: "#2c5a24",
  Rust: "#97351a",
  Purple: "#5a2a7d",
};
export const tones = {
  Platinum: "#d6d6d6",
  Bone: "#ddd6c6",
  Mist: "#cbd5df",
  Rose: "#dfd0d1",
};
export const savers = { logo: "Bouncing TB", stars: "Starfield", off: "None" };
export const defaults = {
  wallpaper: "city" as "city" | keyof typeof patterns,
  city: 6,
  sound: true,
  volume: 1,
  highlight: "Navy" as keyof typeof highlights,
  tone: "Platinum" as keyof typeof tones,
  motion: true,
  saver: "logo" as keyof typeof savers,
  wait: 1,
  icons: {} as Record<number, Pos>,
};
export type Settings = typeof defaults;
export type Update = (patch: Partial<Settings>) => void;

const KEY = "tb-desktop";
// Stored values can be stale or edited by hand, so anything unknown falls back.
export function clean(raw: unknown): Settings {
  const v = (raw && typeof raw === "object" ? raw : {}) as Record<string, any>;
  const pick = <K extends keyof Settings>(key: K, ok: (x: any) => boolean) =>
    ok(v[key]) ? (v[key] as Settings[K]) : defaults[key];
  const bool = (x: unknown) => typeof x === "boolean";
  const within = (o: object) => (x: unknown) =>
    typeof x === "string" && Object.hasOwn(o, x);
  const icons: Settings["icons"] = {};
  for (const [n, p] of Object.entries<any>(v.icons ?? {}))
    if (Number.isFinite(p?.x) && Number.isFinite(p?.y))
      icons[Number(n)] = { x: p.x, y: p.y };
  return {
    wallpaper: pick("wallpaper", (x) => x === "city" || within(patterns)(x)),
    city: pick("city", (x) => Number.isInteger(x) && x >= 0 && x < 9),
    sound: pick("sound", bool),
    volume: pick("volume", (x) => Number.isFinite(x) && x >= 0 && x <= 1),
    highlight: pick("highlight", within(highlights)),
    tone: pick("tone", within(tones)),
    motion: pick("motion", bool),
    saver: pick("saver", within(savers)),
    wait: pick("wait", (x) => [1, 2, 5].includes(x)),
    icons,
  };
}
// Null on a first visit, or when the browser blocks storage.
export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw === null ? null : clean(JSON.parse(raw));
  } catch {
    return null;
  }
}
export function save(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}
