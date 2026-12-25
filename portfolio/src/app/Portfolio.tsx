"use client";
import { flushSync } from "react-dom";
import { useState, useRef, type CSSProperties } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";

export const projects = [
  [
    "PalmLabs",
    "A browser game that uses computer vision to recognize the American Sign Language signs you practice.",
    "1st place at HackMIT, 2024",
    "https://github.com/VishnuK1947/PalmLabs",
  ],
  [
    "CodeShot",
    "We generated several implementations of a mockup, rendered each one, and compared the results with the original design.",
    "2nd place at Mercor × Cognition × Etched, 2025",
    "https://www.linkedin.com/posts/joshua-vallabhaneni_excited-to-share-our-2nd-place-win-and-15000-activity-7302791161172119552-oQSO",
  ],
  [
    "CypressMFA",
    "A way to sign in using hand gestures.",
    "2nd place at PennApps",
    "https://devpost.com/software/cypress-mfa",
  ],
  [
    "QuRE",
    "A routing engine that picks a language model for each query.",
    "1st place at AI for Change",
    "",
  ],
  [
    "ForgeUI",
    "A tool for generating interfaces with Groq.",
    "",
    "https://useforgeui.vercel.app/",
  ],
  [
    "Terminal",
    "An algorithmic strategy competition hosted by Citadel.",
    "Top 30 at the 2024 Summer Invitational",
    "https://terminal.c1games.com/",
  ],
];
export function ObjectArt({ n }: { n: number }) {
  return (
    <span
      aria-hidden
      className={"object obj" + n}
      style={{
        backgroundPosition: (n % 3) * 50 + "% " + Math.floor(n / 3) * 100 + "%",
      }}
    />
  );
}
export function Detail({ n, move }: { n: number; move: (n: number) => void }) {
  const [name, desc, note, url] = projects[n];
  const start = useRef(0);
  return (
    <div
      className="detail"
      onPointerDown={(e) => {
        start.current = e.clientX;
      }}
      onPointerUp={(e) => {
        const dx = e.clientX - start.current;
        if (Math.abs(dx) > 58) move((n + (dx < 0 ? 1 : 5)) % 6);
      }}
    >
      <div className="turn">
        <button aria-label="Previous project" onClick={() => move((n + 5) % 6)}>
          <ArrowLeft />
        </button>
        <div
          key={n}
          className="bigObject"
          onPointerMove={(e) => {
            const b = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.transform =
              "perspective(550px) rotateY(" +
              ((e.clientX - b.left) / b.width - 0.5) * 30 +
              "deg) rotateX(" +
              (0.5 - (e.clientY - b.top) / b.height) * 30 +
              "deg)";
          }}
          onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
        >
          <ObjectArt n={n} />
        </div>
        <button aria-label="Next project" onClick={() => move((n + 1) % 6)}>
          <ArrowRight />
        </button>
      </div>
      <div className="description" key={n + "d"} aria-live="polite">
        <h2>{name}</h2>
        <p>{desc}</p>
        {note && <small>{note}</small>}
        {url && (
          <a
            className="projectLink"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {
              [
                "See the code",
                "Read the team post",
                "View on Devpost",
                "",
                "Open ForgeUI",
                "Explore the competition",
              ][n]
            }{" "}
            <ArrowUpRight size={15} />
          </a>
        )}
      </div>
    </div>
  );
}
export function Shelf({ select }: { select: (n: number) => void }) {
  const [hot, setHot] = useState(-1);
  return (
    <div
      className="shelf"
      onPointerLeave={() => setHot(-1)}
      onBlur={() => setHot(-1)}
    >
      {projects.map(([name], j) => {
        const d =
          hot === -1 || Math.floor(j / 3) !== Math.floor(hot / 3)
            ? 20
            : j - hot;
        const dir = Math.sign(d);
        return (
          <button
            key={j}
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") setHot(j);
            }}
            onFocus={() => setHot(j)}
            onClick={() => select(j)}
            style={
              {
                "--tilt": [-10, -6, 7, -4, 6, 8][j] + "deg",
                "--raise": d === 0 ? "-21%" : Math.abs(d) === 1 ? "-5%" : "0%",
                "--shift":
                  Math.abs(d) === 1
                    ? dir * 12 + "%"
                    : Math.abs(d) === 2
                      ? dir * 3 + "%"
                      : "0%",
                "--zoom": d === 0 ? 1.32 : Math.abs(d) === 1 ? 1.04 : 1,
              } as CSSProperties
            }
          >
            <span className="lift">
              <ObjectArt n={j} />
            </span>
            <span className="label">{name}</span>
          </button>
        );
      })}
    </div>
  );
}
export function inspect(
  project: number,
  next: number,
  select: (n: number) => void,
) {
  const num = next < 0 ? project : next;
  const target = ".w1 .obj" + num;
  const from = document.querySelector(target)?.getBoundingClientRect();
  const keyboard = document.activeElement?.matches(":focus-visible");
  flushSync(() => select(next));
  if (next >= 0 && keyboard)
    document
      .querySelector<HTMLElement>(".return")
      ?.focus({ preventScroll: true });
  const art = document.querySelector<HTMLElement>(target);
  if (next === -1 && keyboard)
    art?.closest("button")?.focus({ preventScroll: true });
  if (!art || !from || matchMedia("(prefers-reduced-motion:reduce)").matches)
    return;
  art.getAnimations().forEach((a) => a.cancel());
  const to = art.getBoundingClientRect();
  const x = from.x - to.x + (from.width - to.width) / 2;
  const y = from.y - to.y + (from.height - to.height) / 2;
  const angle = [-10, -6, 7, -4, 6, 8][num];
  art.animate(
    [
      {
        transform:
          "translate(" +
          x +
          "px," +
          y +
          "px) scale(" +
          from.width / to.width +
          ") rotate(" +
          (next < 0 ? 0 : angle) +
          "deg)",
      },
      { transform: getComputedStyle(art).transform },
    ],
    { duration: 435, easing: "cubic-bezier(.19,1,.26,1)" },
  );
}
