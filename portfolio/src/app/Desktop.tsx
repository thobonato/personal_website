"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Shelf, inspect, ObjectArt, Detail, projects } from "./Portfolio";
import { sound } from "./Sounds";
import { Globe, cities } from "./Globe";
import { Experience, BrowserWindow, bookmarks } from "./Experience";
import { Volume2, VolumeX } from "lucide-react";
const names = ["About me", "Projects", "Experience", "Globe", "Navigator"];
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
      ) : n === 3 ? (
        <>
          <circle cx="16" cy="16" r="14" fill="#629cf3" />
          <path
            fill="#a3e370"
            d="M5 8l5-4 8-1 1 4-5 5-2 4-7-3zm7 8 7 1 4 3-4 4-3 5-2-6-3-4zm13-9 4 6-3 3-4-5z"
          />
        </>
      ) : (
        <>
          <path d="M1 4h30v24H1z" fill="#e2e2df" />
          <path d="M2 8h28M5 6h22" />
          <path d="M3 10h26v16H3z" fill="#314fa9" />
          <path d="M7 23l7-11 6 8 5-6 2 10z" fill="#72d3dc" />
          <path d="M18 11h5v5h-5z" fill="#fffca3" />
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
// Follow the folder with stepped outlines, without delaying the actual window.
function traceWindow(n: number, closing = false) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const icon = document
    .querySelectorAll(".icons svg")
    [n]?.getBoundingClientRect();
  const pane = document.querySelector(".w" + n)?.getBoundingClientRect();
  if (!icon || !pane) return;
  const rect = (r: DOMRect) => ({
    left: r.x + "px",
    top: r.y + "px",
    width: r.width + "px",
    height: r.height + "px",
  });
  for (let k = 0; k < 3; k++) {
    const line = document.createElement("span");
    line.className = "finderOutline";
    document.body.append(line);
    const anim = line.animate([rect(icon), rect(pane)], {
      duration: 152,
      delay: k * 31,
      direction: closing ? "reverse" : "normal",
      easing: "steps(8,end)",
    });
    anim.onfinish = anim.oncancel = () => line.remove();
  }
}
type Pos = { x: number; y: number };
type Box = { w: number; h: number };
export default function Desktop({ initial = 0 }: { initial?: number }) {
  const [boot, booting] = useState(true);
  const hasBooted = useRef(false);
  const [audio, enable] = useState(true);
  const [city, setCity] = useState(6);
  const [gallery, view] = useState(false);
  const [sizes, size] = useState<Record<number, Box>>({});
  const [icons, positionIcons] = useState<Record<number, Pos>>({});
  const iconDrag = useRef<{
    x: number;
    y: number;
    ox: number;
    oy: number;
    moved: boolean;
  } | null>(null);
  const resize = useRef<{ x: number; y: number; b: DOMRect } | null>(null);
  const [travel, nav] = useState({ list: [-1], cursor: 0 });
  const job = travel.list[travel.cursor];
  useEffect(() => {
    if (!boot) return;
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
  }, [boot]);
  function cue(k: Parameters<typeof sound>[0]) {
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
    positionIcons({});
    roll([]);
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
  const [rolled, roll] = useState<number[]>([]);

  const [moving, tracking] = useState(false);
  function shade(n: number) {
    roll((a) => (a.includes(n) ? a.filter((k) => k !== n) : [...a, n]));
  }
  function zoomWindow(n: number) {
    roll((a) => a.filter((k) => k !== n));
    expand((z) => (z === n ? -1 : n));
  }
  function visit(j: number) {
    nav((h) =>
      h.list[h.cursor] === j
        ? h
        : { list: [...h.list.slice(0, h.cursor + 1), j], cursor: h.cursor + 1 },
    );
    showWindow(4);
  }
  function showWindow(n: number) {
    roll((a) => a.filter((k) => k !== n));
    open(n);
  }
  function project(j: number) {
    inspect(selected, j, setProject);
  }

  const [scenic, wallpaper] = useState(true);
  const [stack, setStack] = useState([initial]);
  const [menu, setMenu] = useState(-1);
  const [selected, setProject] = useState(-1);
  const [positions, place] = useState<Record<number, Pos>>({});
  const drag = useRef<{ x: number; y: number; n: number } | null>(null);
  const top = stack[stack.length - 1];
  function open(n: number) {
    if (!stack.includes(n)) requestAnimationFrame(() => traceWindow(n));
    setMenu(-1);
    setStack((s) =>
      s[s.length - 1] === n ? s : [...s.filter((v) => v !== n), n],
    );
  }
  function close(n: number) {
    cue("close");
    traceWindow(n, true);
    if (zoom === n) expand(-1);
    roll((a) => a.filter((k) => k !== n));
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
        if (menu !== -1) setMenu(-1);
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
      positionIcons({});
    }
    window.addEventListener("resize", reset);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("resize", reset);
      window.removeEventListener("keydown", key);
    };
  }, [top, menu, selected, zoom, boot, audio, gallery]);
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
  const titles = [...names];
  titles[4] = job === -1 ? "Navigator" : "Navigator — " + bookmarks[job].name;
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
  }, [selected, job, rolled, top, zoom, sizes]);
  const choices = [[0, 4], [1, 2, 3], [...stack].reverse(), []];
  return (
    <main
      data-skin="0"
      data-gallery={gallery}
      className={"desktop" + (moving ? " moving" : "")}
      onClickCapture={(e) => {
        if (
          (e.target as Element).closest("button:not(.speaker,.boot,.closebox)")
        )
          cue("click");
      }}
      onPointerDown={(e) => {
        if (!(e.target as Element).closest(".bar")) setMenu(-1);
      }}
    >
      <div className="background" aria-hidden>
        {[6, 0, 1, 2, 3, 4, 5, 7, 8].map((n) => (
          <div
            key={n}
            className={
              "scene city" + n + (scenic && city === n ? " shown" : "")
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
        <button
          className="mini"
          aria-label="About me"
          onClick={() => showWindow(0)}
        >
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
                        positionIcons({});
                        setMenu(-1);
                      }}
                    >
                      Clean up icons
                    </button>
                    {["City scenes", "Classic gray"].map((label, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          wallpaper(!index);
                          setMenu(-1);
                        }}
                      >
                        {scenic === !index ? "✓ " : ""}
                        {label}
                      </button>
                    ))}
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
                  <button key={j} onClick={() => showWindow(j)}>
                    {titles[j]}
                  </button>
                ))}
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
            enable(!audio);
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
              style={
                icons[n]
                  ? { position: "fixed", left: icons[n].x, top: icons[n].y }
                  : {}
              }
              onPointerDown={(e) => {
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
                showWindow(n);
              }}
            >
              <Pixel n={n} />
              <span>{v}</span>
            </button>
          </div>
        ))}
      </nav>
      {stack.map((n, z) => {
        const p = positions[n];
        return (
          <section
            key={n}
            aria-label={titles[n]}
            className={
              "win w" +
              n +
              (n === top ? " front" : "") +
              (sizes[n] && zoom !== n ? " sized" : "") +
              (zoom === n ? " zoom" : "") +
              (rolled.includes(n) ? " rolled" : "")
            }
            style={{
              zIndex: 2 + z,
              ...(sizes[n] && zoom !== n
                ? {
                    width: sizes[n].w,
                    height: rolled.includes(n) ? "auto" : sizes[n].h,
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
              title="Drag to move · Double-click to roll up"
              onDoubleClick={(e) => {
                if (!(e.target as Element).closest("button")) shade(n);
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
                className="closebox"
                title="Close"
                aria-label={"Close " + titles[n]}
                onClick={() => close(n)}
              >
                <i />
              </button>
              <strong>
                {n === 1 && selected !== -1 ? projects[selected][0] : titles[n]}
              </strong>
              <button
                className="shadebox"
                title={rolled.includes(n) ? "Unroll" : "Roll up"}
                aria-label={rolled.includes(n) ? "Unroll" : "Roll up"}
                onClick={() => shade(n)}
              >
                <i />
              </button>
              <button
                className="zoombox"
                title={zoom === n ? "Restore" : "Zoom"}
                aria-label={zoom === n ? "Restore" : "Zoom"}
                onClick={() => zoomWindow(n)}
              >
                <i />
              </button>
            </div>
            <div className="inside">
              {n === 0 ? (
                <Welcome open={showWindow} />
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
                    <Detail n={selected} move={setProject} browse={visit} />
                  </>
                )
              ) : n === 2 ? (
                <Experience visit={visit} />
              ) : n === 3 ? (
                <Globe
                  preview={() => {
                    view(true);
                    wallpaper(true);
                  }}
                  i={city}
                  pick={(n) => {
                    setCity(n);
                    wallpaper(true);
                  }}
                />
              ) : (
                <BrowserWindow
                  key={job}
                  index={job}
                  visit={visit}
                  prev={travel.cursor > 0}
                  next={travel.cursor < travel.list.length - 1}
                  step={(d) =>
                    nav((h) => ({
                      ...h,
                      cursor: Math.min(
                        h.list.length - 1,
                        Math.max(0, h.cursor + d),
                      ),
                    }))
                  }
                />
              )}
            </div>
            {!rolled.includes(n) && zoom !== n && (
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
