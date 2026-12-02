import { useSyncExternalStore } from "react";

const KEY = "moysklad:sound";
const listeners = new Set<() => void>();
let ctx: AudioContext | null = null;
let ambientTimer: number | null = null;
let windNode: { src: AudioBufferSourceNode; gain: GainNode } | null = null;

function enabled() {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(KEY) !== "off";
}

function ac() {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Soft wooden tap for buttons. */
export function tap() {
  if (!enabled()) return;
  const c = ac(), t = c.currentTime;
  const o = c.createOscillator(), g = c.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(880, t);
  o.frequency.exponentialRampToValueAtTime(420, t + 0.08);
  g.gain.setValueAtTime(0.06, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + 0.13);
}

/** One short bird chirp phrase. */
export function chirp(vol = 0.05) {
  if (!enabled()) return;
  const c = ac();
  const base = 2200 + Math.random() * 1600;
  const notes = 2 + Math.floor(Math.random() * 4);
  let t = c.currentTime;
  for (let i = 0; i < notes; i++) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = "sine";
    const f = base * (0.9 + Math.random() * 0.3);
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * (Math.random() > 0.5 ? 1.5 : 0.65), t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + 0.12);
    t += 0.12 + Math.random() * 0.06;
  }
}

/** Success: two rising notes plus a chirp. */
export function success() {
  if (!enabled()) return;
  const c = ac(), t = c.currentTime;
  [660, 990].forEach((f, i) => {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + i * 0.1);
    g.gain.exponentialRampToValueAtTime(0.07, t + i * 0.1 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.1 + 0.25);
    o.connect(g).connect(c.destination);
    o.start(t + i * 0.1); o.stop(t + i * 0.1 + 0.3);
  });
  setTimeout(() => chirp(0.04), 250);
}

function startWind() {
  const c = ac();
  const len = c.sampleRate * 4;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
  const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 600;
  const gain = c.createGain(); gain.gain.value = 0.0001;
  gain.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 2);
  src.connect(f).connect(gain).connect(c.destination);
  src.start();
  windNode = { src, gain };
}

/** Gentle forest ambience: soft wind and occasional birds. Needs a user gesture first. */
export function startAmbient() {
  if (!enabled() || ambientTimer !== null) return;
  startWind();
  const loop = () => {
    chirp(0.025 + Math.random() * 0.02);
    ambientTimer = window.setTimeout(loop, 3500 + Math.random() * 6000);
  };
  ambientTimer = window.setTimeout(loop, 1200);
}

export function stopAmbient() {
  if (ambientTimer !== null) clearTimeout(ambientTimer);
  ambientTimer = null;
  if (windNode && ctx) {
    windNode.gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
    const s = windNode.src; setTimeout(() => s.stop(), 600);
    windNode = null;
  }
}

export function setSound(on: boolean) {
  localStorage.setItem(KEY, on ? "on" : "off");
  if (on) { startAmbient(); chirp(); } else stopAmbient();
  listeners.forEach((l) => l());
}

export function useSound() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    enabled,
    () => false,
  );
}

let installed = false;
/** Plays a tap on every button/link press and starts ambience on first gesture. */
export function installSoundEffects() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  window.addEventListener("pointerdown", (e) => {
    const el = (e.target as HTMLElement).closest("button, a, [role=button]");
    startAmbient();
    if (el) tap();
  }, { capture: true });
}
