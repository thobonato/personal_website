let ctx: AudioContext | undefined;
let volume = 1;
export function setVolume(v: number) {
  volume = v;
}
const cues = {
  boot: [130.81, 196, 261.63, 329.63, 392, 493.88, 587.33],
  click: [780],
  drop: [330, 660],
  close: [480, 320],
  // Paddles
  hit: [520],
  wall: [260],
  point: [440, 660, 880],
  miss: [300, 220, 150],
  over: [523, 659, 784, 1046],
};
export type Cue = keyof typeof cues;
export function sound(kind: Cue, automatic = false) {
  if (!volume) return;
  try {
    const ac = (ctx ??= new AudioContext());
    if (automatic && ac.state !== "running") return;
    if (ac.state === "suspended") void ac.resume();
    const chord = kind === "boot";
    const short = ["click", "hit", "wall"].includes(kind);
    const jingle = ["point", "miss", "over"].includes(kind);
    cues[kind].forEach((f, i) => {
      const o = ac.createOscillator(),
        gain = ac.createGain(),
        at = ac.currentTime + i * (chord ? 0.033 : jingle ? 0.085 : 0.028),
        len = chord ? 1.85 : short ? 0.048 : 0.11;
      o.type = chord ? "sine" : jingle ? "square" : "triangle";
      o.frequency.setValueAtTime(f, at);
      if (!chord && !jingle)
        o.frequency.exponentialRampToValueAtTime(f * 0.62, at + len);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, (chord ? 0.047 : jingle ? 0.022 : 0.061) * volume),
        at + (chord ? 0.042 : 0.004),
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(gain).connect(ac.destination);
      o.start(at);
      o.stop(at + len + 0.02);
    });
  } catch {}
}
