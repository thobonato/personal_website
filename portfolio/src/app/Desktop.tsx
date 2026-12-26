"use client";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { flushSync } from "react-dom";
import { Shelf, inspect, ObjectArt, Detail, projects } from "./Portfolio";
import { sound, setVolume, type Cue } from "./Sounds";
import { Globe, cities } from "./Globe";
import { Experience } from "./Experience";
import { Paddles } from "./Paddles";
import { Preferences } from "./Preferences";
import { Saver } from "./Saver";
import {
  defaults,
  highlights,
  load,
  save,
  tones,
  type Pos,
  type Update,
} from "./settings";
import { Volume2, VolumeX } from "lucide-react";
const names = [
  "About me",
  "Projects",
  "Experience",
  "Globe",
  "Paddles",
  "Preferences",
];
const titles = [...names.slice(0, 5), "System Preferences"];
const GAME = 4,
  PREFS = 5;
function Pixel({ n }: { n: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden
      shapeRendering="crispEdges"
      stroke="black"
      fill="white"
      strokeWidth="1.3"
    >
      {n === 0 ? (
        <>
          <path d="M6 2h18l3 3v21h-2v3H6v-4H4V4h2z" fill="#e1dcd3" />
          <path d="M5 25h19V3m-1 17h-7" />
          <rect x="8" y="6" width="13" height="10" rx="2" />
          <path d="M12 8v3m5-3v3m-5 1 2 2h2l2-2" fill="none" />
        </>
      ) : n === 1 ? (
        <>
          <path fill="#ffcb52" d="M1 26V6h11l3 3h15v17z" />
          <path fill="#ffe69e" d="M1 12h29v14H1z" />
          <path d="M3 14h25" stroke="white" />
        </>
      ) : n === 2 ? (
        <>
          <path d="M6 2h13l7 7v21H6z" />
          <path d="M19 2v7h7M10 13h12m-12 4h12m-12 4h12m-12 4h7" fill="none" />
        </>
      ) : n === GAME ? (
        <>
          <path d="M1 4h30v24H1z" fill="#262d66" />
          <path d="M16 5v22" stroke="#6f7bd0" />
          <path d="M4 8h4v10H4z" fill="#ffcb52" />
          <path d="M24 14h4v10h-4z" fill="#629cf3" />
          <path d="M18 11h4v4h-4z" fill="#ff7d54" />
        </>
      ) : n === PREFS ? (
        <>
          <path d="M2 3h28v26H2z" fill="#dcdcdc" />
          <path d="M9 7v18M16 7v18M23 7v18" />
          <path d="M6 18h6v4H6z" fill="#629cf3" />
          <path d="M13 9h6v4h-6z" fill="#ffcb52" />
          <path d="M20 14h6v4h-6z" fill="#a3e370" />
        </>
      ) : (
        <>
          <circle cx="16" cy="16" r="14" fill="#629cf3" />
          <path
            fill="#a3e370"
            d="M5 8l5-4 8-1 1 4-5 5-2 4-7-3zm7 8 7 1 4 3-4 4-3 5-2-6-3-4zm13-9 4 6-3 3-4-5z"
          />
        </>
      )}
    </svg>
  );
}
function Clock() {
  const [s, set] = useState("");
  useEffect(() => {
    const tick = () =>
      set(
        new Date().toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }),
      );
    tick();
    const id = setInterval(tick, 5000);
    return () => clearInterval(id);
  }, []);
  return <time>{s}</time>;
}
function Welcome({ open }: { open: (n: number) => void }) {
  const [hello, set] = useState(0);
  return (
    <div className="welcome">
      <button
        className="machine"
        aria-label="Say hello to the Mac"
        onClick={() => set((hello + 1) % 4)}
      >
        <ObjectArt n={5} />
        <span className="crt" key={hello}>
          {["hello", "olá", "hola", ":)"][hello]}
          <i>_</i>
        </span>
      </button>
      <div>
        <p>
          hi, my name is thomaz. i'm originally from brazil but grew up moving
          around{" "}
          <button className="inline" onClick={() => open(3)}>
            a lot
          </button>
          .
        </p>
        <p>
          i love learning and building. in my free time, you'll find me at usc.
        </p>
      </div>
    </div>
  );
}
// Grow a window out of its icon, or shrink it back into its icon or dock tile.
// The window itself moves, fully opaque, so there is only ever one thing to watch.
function flyWindow(pane: HTMLElement, spot: DOMRect, leaving = false) {
  const box = pane.getBoundingClientRect();
  const base = new DOMMatrix(getComputedStyle(pane).transform);
  const size = spot.width / box.width;
  const x = spot.x + spot.width / 2 - (box.x + box.width / 2);
  const y = spot.y + spot.height / 2 - (box.y + box.height / 2);
  // A minimized window is already hidden, so keep it visible until it lands.
  const shown = { visibility: "visible", zIndex: 16 };
  const away = {
    ...shown,
    scale: String(size),
    translate: `${x + (1 - size) * base.e}px ${y + (1 - size) * base.f}px`,
  };
  const rest = { ...shown, scale: "1", translate: "0px 0px" };
  return pane.animate(leaving ? [rest, away] : [away, rest], {
    duration: leaving ? 170 : 230,
    easing: leaving ? "cubic-bezier(.5,0,.9,.5)" : "cubic-bezier(.2,.8,.2,1)",
  });
}
const boxOf = (selector: string) =>
  document.querySelector(selector)?.getBoundingClientRect();
type Box = { w: number; h: number };
export default function Desktop({ initial = 0 }: { initial?: number }) {
  const [boot, booting] = useState(true);
  const hasBooted = useRef(false);
  const [settings, change] = useState(defaults);
  const update: Update = (patch) => change((s) => ({ ...s, ...patch }));
  // Saved settings are applied before the first paint. Until then nothing starts.
  const [ready, restored] = useState(false);
  const { city, icons } = settings,
    audio = settings.sound;
  const setCity = (next: (i: number) => number) =>
    change((s) => ({ ...s, city: next(s.city) }));
  const positionIcons = (next: (p: typeof icons) => typeof icons) =>
    change((s) => ({ ...s, icons: next(s.icons) }));
  const [saving, setSaving] = useState(false);
  const [context, setContext] = useState<(Pos & { icon: number }) | null>(null);
  useLayoutEffect(() => {
    const saved = load();
    if (saved) {
      change(saved);
      booting(false);
    }
    restored(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    save(settings);
    setVolume(settings.volume);
    const id = requestAnimationFrame(() =>
      document.documentElement.removeAttribute("data-returning"),
    );
    return () => cancelAnimationFrame(id);
  }, [ready, settings]);
  const [gallery, view] = useState(false);
  const [sizes, size] = useState<Record<number, Box>>({});
  const iconDrag = useRef<{
    x: number;
    y: number;
    ox: number;
    oy: number;
    moved: boolean;
  } | null>(null);
  const resize = useRef<{ x: number; y: number; b: DOMRect } | null>(null);
  useEffect(() => {
    if (!boot || !ready) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      booting(false);
      return;
    }
    if (!hasBooted.current) {
      hasBooted.current = true;
      sound("boot", true);
    }
    const id = setTimeout(() => booting(false), 2100);
    return () => clearTimeout(id);
  }, [boot, ready]);
  // Start the screen saver after a quiet spell, and leave it on any activity.
  useEffect(() => {
    if (!ready || boot || settings.saver === "off") return;
    const began = performance.now();
    let at: Pos | null = null;
    let id = 0;
    const events = ["pointermove", "pointerdown", "keydown", "wheel"];
    const rest = () => {
      clearTimeout(id);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        id = window.setTimeout(() => setSaving(true), settings.wait * 60000);
    };
    const active = (e: Event) => {
      if (!saving) return rest();
      if (e.type === "pointermove") {
        const { clientX: x, clientY: y } = e as globalThis.PointerEvent;
        at ??= { x, y };
        // Ignore the hand still settling after "Start now".
        if (performance.now() - began < 700) at = { x, y };
        if (Math.hypot(x - at.x, y - at.y) < 8) return;
      }
      e.stopPropagation();
      if (e.type === "keydown") e.preventDefault();
      setSaving(false);
    };
    if (!saving) rest();
    events.forEach((k) =>
      window.addEventListener(k, active, { capture: true }),
    );
    return () => {
      clearTimeout(id);
      events.forEach((k) =>
        window.removeEventListener(k, active, { capture: true }),
      );
    };
  }, [ready, boot, saving, settings.saver, settings.wait]);
  function cue(k: Cue) {
    if (audio) sound(k);
  }
  function skip() {
    if (boot) {
      cue("boot");
      booting(false);
    }
  }
  function resetLayout() {
    place({});
    size({});
    expand(-1);
  }
  function resizePane(e: PointerEvent<HTMLButtonElement>, n: number) {
    const d = resize.current;
    if (!d) return;
    const { left: x, top: y, width, height } = d.b;
    place((p) => ({ ...p, [n]: { x, y } }));
    size((p) => ({
      ...p,
      [n]: {
        w: Math.min(innerWidth - x - 4, Math.max(320, width + e.clientX - d.x)),
        h: Math.min(
          innerHeight - y - 5,
          Math.max(195, height + e.clientY - d.y),
        ),
      },
    }));
  }
  const [zoom, expand] = useState(-1);
  const [docked, dock] = useState<number[]>([]);
  const closing = useRef(new Set<number>());
  const [moving, tracking] = useState(false);
  function zoomWindow(n: number) {
    expand((z) => (z === n ? -1 : n));
  }
  function project(j: number) {
    inspect(selected, j, setProject);
  }

  const [stack, setStack] = useState([initial]);
  const [menu, setMenu] = useState(-1);
  const [selected, setProject] = useState(-1);
  const [positions, place] = useState<Record<number, Pos>>({});
  const drag = useRef<{ x: number; y: number; n: number } | null>(null);
  const top = stack[stack.length - 1];
  // Where a window goes to and comes from: its dock tile, or its desktop icon.
  const home = (n: number) =>
    docked.includes(n) ? boxOf(".tile" + n) : boxOf(".icon" + n + " svg");
  function fly(n: number, spot?: DOMRect, leaving = false) {
    const pane = document.querySelector<HTMLElement>(".w" + n);
    if (
      !pane ||
      !spot ||
      !settings.motion ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    return flyWindow(pane, spot, leaving);
  }
  const raise = (n: number) =>
    setStack((s) =>
      s[s.length - 1] === n ? s : [...s.filter((v) => v !== n), n],
    );
  function open(n: number) {
    setMenu(-1);
    setContext(null);
    if (stack.includes(n)) return raise(n);
    const from = home(n);
    flushSync(() => {
      dock((d) => d.filter((v) => v !== n));
      raise(n);
    });
    document
      .querySelector<HTMLElement>(".w" + n)
      ?.focus({ preventScroll: true });
    fly(n, from);
  }
  function minimize(n: number) {
    const keyboard = document.activeElement?.matches(":focus-visible");
    flushSync(() => {
      setStack((s) => s.filter((v) => v !== n));
      dock((d) => [...d, n]);
    });
    fly(n, boxOf(".tile" + n), true);
    if (keyboard) document.querySelector<HTMLElement>(".tile" + n)?.focus();
  }
  function close(n: number) {
    if (closing.current.has(n)) return;
    closing.current.add(n);
    cue("close");
    const flight = fly(n, home(n), true);
    if (!flight) return remove(n);
    // Hold the last frame, or the window flashes back before it is removed.
    flight.effect?.updateTiming({ fill: "forwards" });
    flight.onfinish = flight.oncancel = () => remove(n);
  }
  function remove(n: number) {
    closing.current.delete(n);
    expand((z) => (z === n ? -1 : z));
    setStack((s) => s.filter((v) => v !== n));
    if (n === 1) setProject(-1);
    place((p) => {
      const next = { ...p };
      delete next[n];
      return next;
    });
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (boot) {
        skip();
        return;
      }
      if (gallery) {
        if (e.key === "Escape") view(false);
        if (["ArrowLeft", "ArrowRight"].includes(e.key))
          setCity((i) => (i + (e.key === "ArrowLeft" ? 8 : 1)) % 9);
        return;
      }
      if (e.key === "Escape") {
        if (context) setContext(null);
        else if (menu !== -1) setMenu(-1);
        else if (top === 1 && selected !== -1) project(-1);
        else if (top !== undefined) close(top);
      }
      if (
        top === 1 &&
        selected !== -1 &&
        ["ArrowLeft", "ArrowRight"].includes(e.key)
      ) {
        e.preventDefault();
        setProject((selected + (e.key === "ArrowLeft" ? 5 : 1)) % 6);
      }
    }
    function reset() {
      place({});
      size({});
      setContext(null);
    }
    window.addEventListener("resize", reset);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("resize", reset);
      window.removeEventListener("keydown", key);
    };
  }, [top, menu, context, selected, zoom, boot, settings, gallery]);
  function start(e: PointerEvent<HTMLDivElement>, n: number) {
    if (
      (e.target as Element).closest("button") ||
      zoom === n ||
      window.innerWidth <= 760
    )
      return;
    tracking(true);
    const pos = e.currentTarget.parentElement!.getBoundingClientRect();
    drag.current = { n, x: e.clientX - pos.left, y: e.clientY - pos.top };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || window.innerWidth <= 760) return;
    const { width, height } =
      e.currentTarget.parentElement!.getBoundingClientRect();
    const x = Math.max(0, Math.min(window.innerWidth - width, e.clientX - d.x));
    const y = Math.max(
      35,
      Math.min(window.innerHeight - height - 6, e.clientY - d.y),
    );
    place((p) => ({ ...p, [d.n]: { x, y } }));
  }
  useEffect(() => {
    const keepVisible = () => {
      const pane = document.querySelector(".w" + top);
      if (!pane || !positions[top] || zoom === top) return;
      const b = pane.getBoundingClientRect();
      const y = Math.max(35, window.innerHeight - b.height - 7);
      if (positions[top].y > y + 1) setPosition();
      function setPosition() {
        place((p) => ({ ...p, [top]: { ...p[top], y } }));
      }
    };
    const frame = requestAnimationFrame(keepVisible);
    return () => cancelAnimationFrame(frame);
  }, [selected, top, zoom, sizes]);
  const choices = [
    [0, PREFS],
    [1, 2, 3, GAME],
    [...stack].reverse().concat(docked),
    [],
  ];
  return (
    <main
      data-skin="0"
      data-gallery={gallery}
      data-pattern={settings.wallpaper}
      className={
        "desktop" + (moving ? " moving" : "") + (docked.length ? " docked" : "")
      }
      style={
        {
          "--highlight": highlights[settings.highlight],
          "--paper": tones[settings.tone],
        } as CSSProperties
      }
      onContextMenu={(e) => {
        const target = e.target as Element;
        if (boot || gallery || target.closest(".win, .bar, .dock, .pull"))
          return;
        e.preventDefault();
        setMenu(-1);
        const icon = target.closest(".icons button")?.className.slice(4);
        setContext({
          x: Math.min(e.clientX, innerWidth - 192),
          y: Math.min(e.clientY, innerHeight - 230),
          icon: icon ? Number(icon) : -1,
        });
      }}
      onClickCapture={(e) => {
        if (
          (e.target as Element).closest("button:not(.speaker,.boot,.closebox)")
        )
          cue("click");
      }}
      onPointerDown={(e) => {
        if (!(e.target as Element).closest(".bar")) setMenu(-1);
        if (!(e.target as Element).closest(".context")) setContext(null);
      }}
    >
      <div className="background" aria-hidden>
        {[6, 0, 1, 2, 3, 4, 5, 7, 8].map((n) => (
          <div
            key={n}
            className={
              "scene city" +
              n +
              ((settings.wallpaper === "city" || gallery) && city === n
                ? " shown"
                : "")
            }
          />
        ))}
      </div>
      {boot && (
        <button className="boot" onClick={skip} aria-label="Skip startup">
          <span>
            <Pixel n={0} />
            <strong>Welcome to Thomaz’s Macintosh</strong>
            <i />
            <small>Starting up…</small>
          </span>
        </button>
      )}
      <div className="bar">
        <button className="mini" aria-label="About me" onClick={() => open(0)}>
          <Pixel n={0} />
        </button>
        {["Thomaz", "File", "Window", "View"].map((label, n) => (
          <div
            key={n}
            onPointerEnter={(e) => {
              if (menu !== -1 && e.pointerType === "mouse") setMenu(n);
            }}
          >
            <button
              aria-expanded={menu === n}
              onClick={() => setMenu(menu === n ? -1 : n)}
            >
              {label}
            </button>
            {menu === n && (
              <div className="pull">
                {n === 3 && (
                  <>
                    <button
                      onClick={() => {
                        update({ icons: {} });
                        setMenu(-1);
                      }}
                    >
                      Clean up icons
                    </button>
                    <button
                      onClick={() => {
                        setMenu(-1);
                        setSaving(true);
                      }}
                      disabled={settings.saver === "off"}
                    >
                      Start screen saver
                    </button>
                  </>
                )}
                {n === 0 && (
                  <button
                    onClick={() => {
                      setMenu(-1);
                      booting(true);
                      cue("boot");
                    }}
                  >
                    Restart…
                  </button>
                )}
                {choices[n].map((j) => (
                  <button key={j} onClick={() => open(j)}>
                    {titles[j]}
                    {j === PREFS && n === 0 && "…"}
                  </button>
                ))}
                {n === 0 && (
                  <>
                    <a
                      href="https://github.com/thobonato"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenu(-1)}
                    >
                      GitHub ↗
                    </a>
                    <a
                      href="https://www.linkedin.com/in/thobonato/"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenu(-1)}
                    >
                      LinkedIn ↗
                    </a>
                  </>
                )}
                {n === 2 && (
                  <button
                    onClick={() => {
                      resetLayout();
                      setMenu(-1);
                      open(0);
                    }}
                  >
                    Arrange windows
                  </button>
                )}
                {n === 1 && top !== undefined && (
                  <button
                    onClick={() => {
                      close(top);
                      setMenu(-1);
                    }}
                  >
                    Close window
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
        <button
          className="speaker"
          title={audio ? "Mute" : "Enable sounds"}
          aria-label={audio ? "Mute" : "Enable sounds"}
          onClick={() => {
            update({ sound: !audio });
            if (!audio) sound("boot");
          }}
        >
          {audio ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <Clock />
      </div>
      <nav className="icons" aria-label="Desktop">
        {names.map((v, n) => (
          <div key={v}>
            <button
              className={"icon" + n}
              style={
                icons[n]
                  ? {
                      position: "fixed",
                      left: `min(${icons[n].x}px, 100vw - 110px)`,
                      top: `min(${icons[n].y}px, 100svh - 80px)`,
                    }
                  : {}
              }
              onPointerDown={(e) => {
                if (e.button) return;
                const b = e.currentTarget.getBoundingClientRect();
                iconDrag.current = {
                  x: e.clientX,
                  y: e.clientY,
                  ox: b.left,
                  oy: b.top,
                  moved: false,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                const d = iconDrag.current;
                if (!d || !e.currentTarget.hasPointerCapture(e.pointerId))
                  return;
                const dx = e.clientX - d.x,
                  dy = e.clientY - d.y;
                if (!d.moved && Math.hypot(dx, dy) < 5) return;
                d.moved = true;
                const x = Math.max(
                    2,
                    Math.min(
                      innerWidth - e.currentTarget.offsetWidth - 2,
                      d.ox + dx,
                    ),
                  ),
                  y = Math.max(
                    38,
                    Math.min(
                      innerHeight - e.currentTarget.offsetHeight - 4,
                      d.oy + dy,
                    ),
                  );
                positionIcons((p) => ({ ...p, [n]: { x, y } }));
              }}
              onPointerUp={() => {
                if (iconDrag.current?.moved) cue("drop");
              }}
              onPointerCancel={() => (iconDrag.current = null)}
              onClick={(e) => {
                if (e.detail && iconDrag.current?.moved) {
                  iconDrag.current = null;
                  return;
                }
                open(n);
              }}
            >
              <Pixel n={n} />
              <span>{v}</span>
            </button>
          </div>
        ))}
      </nav>
      {/* Kept in a fixed order: moving a window in the page restarts its
          animations and resets its scrolling, so only z-index changes. */}
      {names.map((_, n) => {
        const z = stack.indexOf(n),
          hidden = docked.includes(n);
        if (z < 0 && !hidden) return null;
        const p = positions[n];
        return (
          <section
            key={n}
            tabIndex={-1}
            aria-label={titles[n]}
            className={
              "win w" +
              n +
              (n === top ? " front" : "") +
              (sizes[n] && zoom !== n ? " sized" : "") +
              (zoom === n ? " zoom" : "") +
              (hidden ? " minimized" : "")
            }
            style={{
              zIndex: 2 + z,
              ...(sizes[n] && zoom !== n
                ? {
                    width: sizes[n].w,
                    height: sizes[n].h,
                  }
                : {}),
              ...(p ? { left: p.x, top: p.y, transform: "none" } : {}),
            }}
            onPointerDown={() => open(n)}
            onFocus={(e) => {
              if (e.target.matches(":focus-visible")) open(n);
            }}
          >
            <div
              className="title"
              title="Drag to move · Double-click to maximize"
              onDoubleClick={(e) => {
                if (!(e.target as Element).closest("button")) zoomWindow(n);
              }}
              onPointerDown={(e) => start(e, n)}
              onPointerMove={move}
              onPointerUp={() => {
                drag.current = null;
                tracking(false);
              }}
              onPointerCancel={() => {
                drag.current = null;
                tracking(false);
              }}
            >
              <button
                className="minibox"
                title="Minimize"
                aria-label={"Minimize " + titles[n]}
                onClick={() => minimize(n)}
              >
                <i />
              </button>
              <button
                className="zoombox"
                title={zoom === n ? "Restore" : "Maximize"}
                aria-label={(zoom === n ? "Restore " : "Maximize ") + titles[n]}
                onClick={() => zoomWindow(n)}
              >
                <i />
              </button>
              <strong>
                {n === 1 && selected !== -1 ? projects[selected][0] : titles[n]}
              </strong>
              <button
                className="closebox"
                title="Close"
                aria-label={"Close " + titles[n]}
                onClick={() => close(n)}
              >
                <i />
              </button>
            </div>
            <div className="inside">
              {n === 0 ? (
                <Welcome open={open} />
              ) : n === 1 ? (
                selected === -1 ? (
                  <>
                    <div className="folderStatus">
                      <span>6 items</span>
                      <span>Thomaz’s Macintosh</span>
                      <span>Icon view</span>
                    </div>
                    <Shelf select={project} />
                  </>
                ) : (
                  <>
                    <button
                      className="return"
                      aria-label="Projects"
                      onClick={() => project(-1)}
                    >
                      ← Projects
                    </button>
                    <Detail n={selected} move={setProject} />
                  </>
                )
              ) : n === 2 ? (
                <Experience />
              ) : n === 3 ? (
                <Globe
                  preview={() => view(true)}
                  i={city}
                  pick={(city) => update({ city })}
                />
              ) : n === GAME ? (
                <Paddles
                  active={n === top && !boot && !gallery && !saving}
                  cue={cue}
                />
              ) : (
                <Preferences
                  settings={settings}
                  update={update}
                  test={() => sound("boot")}
                  startSaver={() => setSaving(true)}
                />
              )}
            </div>
            {zoom !== n && (
              <button
                aria-label={"Resize " + titles[n]}
                className="resize"
                onPointerDown={(e) => {
                  tracking(true);
                  resize.current = {
                    x: e.clientX,
                    y: e.clientY,
                    b: e.currentTarget.parentElement!.getBoundingClientRect(),
                  };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => resizePane(e, n)}
                onLostPointerCapture={() => {
                  resize.current = null;
                  tracking(false);
                }}
                onKeyDown={(e) => {
                  if (!e.key.startsWith("Arrow")) return;
                  e.preventDefault();
                  e.stopPropagation();
                  const b =
                    e.currentTarget.parentElement!.getBoundingClientRect();
                  place((p) => ({ ...p, [n]: { x: b.left, y: b.top } }));
                  size((p) => ({
                    ...p,
                    [n]: {
                      w: Math.min(
                        innerWidth - b.left,
                        Math.max(
                          320,
                          b.width +
                            (e.key === "ArrowLeft"
                              ? -20
                              : e.key === "ArrowRight"
                                ? 20
                                : 0),
                        ),
                      ),
                      h: Math.min(
                        innerHeight - b.top,
                        Math.max(
                          195,
                          b.height +
                            (e.key === "ArrowUp"
                              ? -20
                              : e.key === "ArrowDown"
                                ? 20
                                : 0),
                        ),
                      ),
                    },
                  }));
                }}
              />
            )}
          </section>
        );
      })}
      {docked.length > 0 && (
        <nav className="dock" aria-label="Minimized windows">
          {docked.map((n) => (
            <button
              key={n}
              className={"tile" + n}
              title={titles[n]}
              aria-label={"Restore " + titles[n]}
              onClick={() => open(n)}
            >
              <Pixel n={n} />
            </button>
          ))}
        </nav>
      )}
      {context && (
        <div
          className="pull context"
          style={{ left: context.x, top: context.y }}
        >
          {context.icon >= 0 && (
            <button onClick={() => open(context.icon)}>
              Open {names[context.icon]}
            </button>
          )}
          <button
            onClick={() => {
              update({ icons: {} });
              setContext(null);
            }}
          >
            Clean up icons
          </button>
          <button
            onClick={() => {
              resetLayout();
              setContext(null);
            }}
          >
            Arrange windows
          </button>
          {settings.saver !== "off" && (
            <button
              onClick={() => {
                setContext(null);
                setSaving(true);
              }}
            >
              Start screen saver
            </button>
          )}
          <button
            onClick={() => {
              update({ sound: !audio });
              setContext(null);
            }}
          >
            {audio ? "Mute sounds" : "Turn on sounds"}
          </button>
          <button onClick={() => open(PREFS)}>System Preferences…</button>
        </div>
      )}
      {saving && settings.saver !== "off" && (
        <div className="saver">
          <Saver kind={settings.saver} />
        </div>
      )}
      {gallery && (
        <div className="gallery">
          <button
            aria-label="Previous scene"
            onClick={() => setCity((i) => (i + 8) % 9)}
          >
            ←
          </button>
          <strong>{cities[city][0]}</strong>
          <button
            aria-label="Next scene"
            onClick={() => setCity((i) => (i + 1) % 9)}
          >
            →
          </button>
          <button autoFocus onClick={() => view(false)}>
            Back to Globe
          </button>
        </div>
      )}
    </main>
  );
}
