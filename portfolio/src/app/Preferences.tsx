"use client";
import { useState } from "react";
import { cities } from "./Globe";
import { Saver } from "./Saver";
import {
  patterns,
  highlights,
  tones,
  savers,
  type Settings,
  type Update,
} from "./settings";
const panes = ["Wallpaper", "Sound", "Appearance", "Screen saver"];
const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T & string)[];

export function Preferences({
  settings: s,
  update,
  test,
  startSaver,
}: {
  settings: Settings;
  update: Update;
  test: () => void;
  startSaver: () => void;
}) {
  const [pane, show] = useState(0);
  return (
    <div className="prefs">
      <nav aria-label="Preferences">
        {panes.map((label, n) => (
          <button
            key={n}
            aria-current={pane === n ? "page" : undefined}
            onClick={() => show(n)}
          >
            {label}
          </button>
        ))}
      </nav>
      {pane === 0 ? (
        <div className="pane">
          <fieldset>
            <legend>City scenes</legend>
            <div className="swatches">
              {cities.map(([name], n) => (
                <button
                  key={n}
                  aria-pressed={s.wallpaper === "city" && s.city === n}
                  onClick={() => update({ wallpaper: "city", city: n })}
                >
                  <span className="thumb">
                    <span className={"scene city" + n} />
                  </span>
                  {name}
                  {n === 2 && " (return)"}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Patterns</legend>
            <div className="swatches">
              {keys(patterns).map((key) => (
                <button
                  key={key}
                  aria-pressed={s.wallpaper === key}
                  onClick={() => update({ wallpaper: key })}
                >
                  <span className="thumb pattern" data-pattern={key} />
                  {patterns[key]}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      ) : pane === 1 ? (
        <div className="pane">
          <label>
            <input
              type="checkbox"
              checked={s.sound}
              onChange={(e) => update({ sound: e.target.checked })}
            />
            Play sound effects
          </label>
          <label className="row">
            Volume
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              disabled={!s.sound}
              value={s.volume}
              onChange={(e) => update({ volume: Number(e.target.value) })}
            />
          </label>
          <button className="push" disabled={!s.sound} onClick={test}>
            Play startup chord
          </button>
        </div>
      ) : pane === 2 ? (
        <div className="pane">
          <fieldset>
            <legend>Highlight color</legend>
            <div className="chips">
              {keys(highlights).map((key) => (
                <label key={key}>
                  <input
                    type="radio"
                    name="highlight"
                    checked={s.highlight === key}
                    onChange={() => update({ highlight: key })}
                  />
                  <i style={{ background: highlights[key] }} />
                  {key}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Window color</legend>
            <div className="chips">
              {keys(tones).map((key) => (
                <label key={key}>
                  <input
                    type="radio"
                    name="tone"
                    checked={s.tone === key}
                    onChange={() => update({ tone: key })}
                  />
                  <i style={{ background: tones[key] }} />
                  {key}
                </label>
              ))}
            </div>
          </fieldset>
          <label>
            <input
              type="checkbox"
              checked={s.motion}
              onChange={(e) => update({ motion: e.target.checked })}
            />
            Animate windows as they open and close
          </label>
        </div>
      ) : (
        <div className="pane saverPane">
          <div className="monitor">
            {s.saver !== "off" && <Saver kind={s.saver} />}
          </div>
          <div>
            <fieldset>
              <legend>Screen saver</legend>
              {keys(savers).map((key) => (
                <label key={key}>
                  <input
                    type="radio"
                    name="saver"
                    checked={s.saver === key}
                    onChange={() => update({ saver: key })}
                  />
                  {savers[key]}
                </label>
              ))}
            </fieldset>
            <label className="row">
              Start after
              <select
                value={s.wait}
                disabled={s.saver === "off"}
                onChange={(e) => update({ wait: Number(e.target.value) })}
              >
                <option value={1}>1 minute</option>
                <option value={2}>2 minutes</option>
                <option value={5}>5 minutes</option>
              </select>
            </label>
            <button
              className="push"
              disabled={s.saver === "off"}
              onClick={startSaver}
            >
              Start now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
