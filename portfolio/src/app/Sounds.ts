let ctx: AudioContext | undefined;
export function sound(
  kind: "boot" | "click" | "drop" | "close",
  automatic = false,
) {
  try {
    const ac = (ctx ??= new AudioContext());
    if (automatic && ac.state !== "running") return;
    if (ac.state === "suspended") void ac.resume();
    const chord = kind === "boot";
    const notes = chord
      ? [130.81, 196, 261.63, 329.63, 392, 493.88, 587.33]
      : kind === "close"
        ? [480, 320]
        : kind === "drop"
          ? [330, 660]
          : [780];
    notes.forEach((f, i) => {
      const o = ac.createOscillator(),
        gain = ac.createGain(),
        at = ac.currentTime + i * (chord ? 0.033 : 0.028),
        len = chord ? 1.85 : kind === "click" ? 0.048 : 0.11;
      o.type = chord ? "sine" : "triangle";
      o.frequency.setValueAtTime(f, at);
      if (!chord) o.frequency.exponentialRampToValueAtTime(f * 0.62, at + len);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(
        chord ? 0.047 : 0.061,
        at + (chord ? 0.042 : 0.004),
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(gain).connect(ac.destination);
      o.start(at);
      o.stop(at + len + 0.02);
    });
  } catch {}
}
