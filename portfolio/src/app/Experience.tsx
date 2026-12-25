"use client";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  FileText,
  Globe2,
  RotateCw,
} from "lucide-react";
export const jobs = [
  {
    name: "Shine Capital",
    role: "Luminary",
    date: "Jun 2026 – Present",
    site: "https://www.shine.vc/",
    live: true,
    about:
      "Shine Capital is an early-stage venture capital firm. I joined its Luminary program in June 2026.",
  },
  {
    name: "Palantir",
    role: "Forward Deployed Engineer",
    date: "Jun – Sep 2026",
    site: "https://www.palantir.com/",
    about: "New York City, NY",
  },
  {
    name: "Robotics",
    role: "Robotics Engineer",
    date: "Apr – Jun 2026",
    about: "San Francisco, CA",
  },
  {
    name: "Netic",
    role: "Engineer",
    date: "May 2025 – Apr 2026",
    site: "https://www.netic.ai/",
    about: "San Francisco, CA",
  },
  {
    name: "Neo",
    role: "Finalist",
    date: "2026",
    site: "https://neo.com/",
    about:
      "I was a Neo finalist in 2026. Neo brings together engineers, founders and mentors through its programs.",
  },
  {
    name: "Root Ventures",
    role: "Fellow",
    date: "2025",
    site: "https://root.vc/",
    live: true,
    about:
      "I was a Root Ventures fellow in San Francisco. Root invests in early-stage deep tech companies.",
  },
  {
    name: "Sage",
    role: "Co-founder",
    date: "Jan – Oct 2024",
    about: "Los Angeles, CA · AI workbench for legal teams",
  },
  {
    name: "USC",
    role: "BS in BUAI",
    date: "2023 – 2027",
    site: "https://www.marshall.usc.edu/programs/undergraduate-programs/undergraduate-degrees/bs-artificial-intelligence-for-business-buai",
    live: true,
    about:
      "I’m studying Artificial Intelligence for Business at the University of Southern California in Los Angeles.",
  },
];
export function Experience({ visit }: { visit: (index: number) => void }) {
  return (
    <div className="directory">
      <div className="cols">
        <span>Name</span>
        <span>Role</span>
        <span>Dates</span>
      </div>
      {jobs.map(({ name, role, date, live }, n) => (
        <button key={name} onClick={() => visit(n)}>
          <strong>
            {live ? <Globe2 /> : <FileText />}
            {name}
          </strong>
          <span>{role}</span>
          <small>{date}</small>
          <ChevronRight />
        </button>
      ))}
      <div className="status">
        <Globe2 /> Live site <FileText /> Profile
      </div>
    </div>
  );
}
import { projects } from "./Portfolio";
import { House, Compass } from "lucide-react";
type Bookmark = {
  name: string;
  role: string;
  date: string;
  about: string;
  site?: string;
  live?: boolean;
};
export const bookmarks: Bookmark[] = [
  ...jobs,
  ...projects.map(([name, about, date, site]) => ({
    name,
    about,
    date,
    site,
    role: "Project",
    live: name === "ForgeUI",
  })),
  {
    name: "GitHub",
    site: "https://github.com/thobonato",
    role: "Thomaz Bonato",
    date: "",
    about: "@thobonato",
  },
  {
    name: "LinkedIn",
    site: "https://www.linkedin.com/in/thobonato/",
    role: "Thomaz Bonato",
    date: "",
    about: "Career and education",
  },
];
export function BrowserWindow({
  index,
  visit,
  step,
  prev,
  next,
}: {
  index: number;
  visit: (n: number) => void;
  step: (d: number) => void;
  prev: boolean;
  next: boolean;
}) {
  const page = bookmarks[index];
  const [live, show] = useState(!!page?.live);
  const [offline, setOffline] = useState(false);
  const [version, reload] = useState(0);
  const [ready, loaded] = useState(false);
  useEffect(() => {
    function check() {
      setOffline(!navigator.onLine);
    }
    check();
    window.addEventListener("online", check);
    window.addEventListener("offline", check);
    return () => {
      window.removeEventListener("online", check);
      window.removeEventListener("offline", check);
    };
  }, []);
  const active = live && page?.live && !offline;
  return (
    <div className="viewer">
      <div className="tools">
        <button
          aria-label="Back"
          title="Back"
          disabled={!prev}
          onClick={() => step(-1)}
        >
          <ArrowLeft />
        </button>
        <button
          aria-label="Forward"
          title="Forward"
          disabled={!next}
          onClick={() => step(1)}
        >
          <ArrowRight />
        </button>
        <button
          aria-label="Bookmarks"
          title="Bookmarks"
          onClick={() => visit(-1)}
        >
          <House />
        </button>
        {active && (
          <button
            aria-label="Reload"
            onClick={() => {
              loaded(false);
              reload(version + 1);
            }}
          >
            <RotateCw />
          </button>
        )}
        {page?.live && !offline && (
          <button
            onClick={() => {
              show(!live);
              loaded(false);
            }}
          >
            {live ? "Info" : "Website"}
          </button>
        )}
        {page?.site && (
          <a href={page.site} target="_blank" rel="noopener noreferrer">
            Open in new tab <ArrowUpRight />
          </a>
        )}
      </div>
      <div className="address">
        <span>Location</span>
        <select
          aria-label="Choose a bookmark"
          value={index}
          onChange={(e) => visit(+e.target.value)}
        >
          <option value={-1}>Navigator Home</option>
          {bookmarks.map((p, i) => (
            <option key={i} value={i}>
              {p.name}
              {p.site ? " — " + new URL(p.site).hostname : ""}
            </option>
          ))}
        </select>
      </div>
      {!page ? (
        <div className="bookmarks">
          <h2>
            <Compass />
            Bookmarks
          </h2>
          {["Elsewhere", "Experience & education", "Projects"].map(
            (group, n) => (
              <section key={group}>
                <h3>{group}</h3>
                {bookmarks.map(
                  (p, i) =>
                    (i >= 14 ? 0 : i >= 8 ? 2 : 1) === n && (
                      <button key={i} onClick={() => visit(i)}>
                        {p.live ? <Globe2 /> : <FileText />}
                        {p.name}
                      </button>
                    ),
                )}
              </section>
            ),
          )}
        </div>
      ) : active ? (
        <>
          <iframe
            key={version}
            title={page.name + " website"}
            sandbox="allow-scripts allow-same-origin"
            allow="camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; clipboard-read 'none'; clipboard-write 'none'"
            referrerPolicy="no-referrer"
            src={page.site}
            onLoad={() => loaded(true)}
          />
          <div className="status">
            {!ready ? "Connecting… " : ""}
            {page.role} · {page.date}
          </div>
        </>
      ) : (
        <div className="record">
          <div
            aria-hidden
            className={"scene city" + ([6, 8, 6, 6, 6, 6, 5, 5][index] ?? 6)}
          ></div>
          <div className="caption">
            <h2>{page.name}</h2>
            <strong>{page.role}</strong>
            {page.date && <span>{page.date}</span>}
            <p>{page.about}</p>
          </div>
          {page.site && (
            <div className="status">
              {offline
                ? "Offline"
                : page.live
                  ? "Saved profile"
                  : "External website"}{" "}
              · {new URL(page.site).hostname}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
