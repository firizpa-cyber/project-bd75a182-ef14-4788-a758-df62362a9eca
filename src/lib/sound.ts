import { useSyncExternalStore } from "react";

const KEY = "moysklad:sound";
const listeners = new Set<() => void>();

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let windBuf: AudioBuffer | null = null;
let ambientTimer: number | null = null;
let wind: { src: AudioBufferSourceNode; gain: GainNode; lfo: OscillatorNode } | null = null;

function enabled() {
  if (typeof window === "undefined") return false;
  try { return localStorage.getItem(KEY) !== "off"; } catch { return true; }
}

/** Lazily creates the shared AudioContext with a soft limiter, so nothing can get loud. Browser only. */
function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try { ctx = new Ctor(); } catch { return null; }
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -24;
    limiter.knee.value = 30;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.25;
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(limiter);
    limiter.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

type ToneOpts = { f: number; to?: number; at?: number; dur: number; vol: number; attack?: number; type?: OscillatorType };

/** One short enveloped oscillator note. Nodes disconnect themselves when finished. */
function tone(c: AudioContext, o: ToneOpts) {
  if (!master) return;
  const t = c.currentTime + (o.at ?? 0);
  const osc = c.createOscillator(), g = c.createGain();
  osc.type = o.type ?? "sine";
  osc.frequency.setValueAtTime(o.f, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.vol, t + (o.attack ?? 0.01));
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  osc.connect(g).connect(master);
  osc.onended = () => { osc.disconnect(); g.disconnect(); };
  osc.start(t);
  osc.stop(t + o.dur + 0.02);
}

function noiseBuffer(c: AudioContext) {
  if (!noise) {
    noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noise;
}

type RustleOpts = { f: number; to: number; dur: number; vol: number; at?: number; q?: number; attack?: number };

/** Short band-passed noise burst: a leaf or a breath of air. */
function rustle(c: AudioContext, o: RustleOpts) {
  if (!master) return;
  const t = c.currentTime + (o.at ?? 0);
  const buf = noiseBuffer(c);
  const src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
  src.buffer = buf;
  bp.type = "bandpass";
  bp.Q.value = o.q ?? 1;
  bp.frequency.setValueAtTime(o.f, t);
  bp.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.vol, t + (o.attack ?? 0.008));
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  src.connect(bp).connect(g).connect(master);
  src.onended = () => { src.disconnect(); bp.disconnect(); g.disconnect(); };
  src.start(t, Math.random() * (buf.duration - o.dur - 0.05), o.dur + 0.02);
}

/** Regular button: dry leaf rustle with a tiny wooden tick. */
export function click() {
  if (!enabled()) return;
  const c = ac();
  if (!c) return;
  rustle(c, { f: 3200 + Math.random() * 900, to: 1800, dur: 0.06, vol: 0.05, q: 1.2 });
  tone(c, { f: 640, to: 380, dur: 0.07, vol: 0.025 });
}

/** Kept for backward compatibility. */
export const tap = click;

/** Navigation: a soft breeze sweep with two gentle low notes. */
export function nav() {
  if (!enabled()) return;
  const c = ac();
  if (!c) return;
  rustle(c, { f: 500, to: 1600, dur: 0.24, vol: 0.045, q: 0.8, attack: 0.07 });
  tone(c, { f: 392, dur: 0.14, vol: 0.022, attack: 0.02 });
  tone(c, { f: 523.25, at: 0.07, dur: 0.18, vol: 0.022, attack: 0.02 });
}

/** One short bird chirp phrase. `delay` is in seconds. */
export function chirp(vol = 0.04, delay = 0) {
  if (!enabled()) return;
  const c = ac();
  if (!c) return;
  const base = 2200 + Math.random() * 1600;
  const notes = 2 + Math.floor(Math.random() * 3);
  let at = delay;
  for (let i = 0; i < notes; i++) {
    const f = base * (0.9 + Math.random() * 0.3);
    tone(c, { f, to: f * (Math.random() > 0.5 ? 1.5 : 0.65), at, dur: 0.11, vol, attack: 0.02 });
    at += 0.12 + Math.random() * 0.06;
  }
}

/** Short generic success: two rising notes and a faint chirp. */
export function success() {
  if (!enabled()) return;
  const c = ac();
  if (!c) return;
  tone(c, { f: 660, dur: 0.25, vol: 0.05, attack: 0.02 });
  tone(c, { f: 990, at: 0.1, dur: 0.3, vol: 0.05, attack: 0.02 });
  chirp(0.025, 0.28);
}

/** Successful payment: a warm rising pentatonic chime with soft overtones and a distant bird. Under ~1s. */
export function payment() {
  if (!enabled()) return;
  const c = ac();
  if (!c) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    const at = i * 0.09;
    tone(c, { f, at, dur: 0.5, vol: 0.045, attack: 0.02 });
    tone(c, { f: f * 2, at, dur: 0.3, vol: 0.01, attack: 0.02 });
  });
  chirp(0.02, 0.45);
}

/** Looping brown-ish noise with a crossfaded seam so the loop does not click. */
function windBuffer(c: AudioContext) {
  if (windBuf) return windBuf;
  const len = c.sampleRate * 4;
  const fade = Math.floor(c.sampleRate * 0.25);
  const raw = new Float32Array(len);
  let last = 0;
  for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; raw[i] = last * 3.5; }
  const out = len - fade;
  windBuf = c.createBuffer(1, out, c.sampleRate);
  const d = windBuf.getChannelData(0);
  d.set(raw.subarray(0, out));
  for (let i = 0; i < fade; i++) {
    const k = i / fade;
    d[i] = (raw[i] ?? 0) * k + (raw[out + i] ?? 0) * (1 - k);
  }
  return windBuf;
}

const WIND_LEVEL = 0.03;

function startWind(c: AudioContext) {
  if (!master || wind) return;
  const t = c.currentTime;
  const src = c.createBufferSource(); src.buffer = windBuffer(c); src.loop = true;
  const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 600;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(WIND_LEVEL, t + 2.5);
  // slow breathing of the wind
  const lfo = c.createOscillator(), lfoGain = c.createGain();
  lfo.frequency.value = 0.12;
  lfoGain.gain.value = WIND_LEVEL * 0.35;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(lp).connect(gain).connect(master);
  src.onended = () => { src.disconnect(); lp.disconnect(); gain.disconnect(); lfo.disconnect(); lfoGain.disconnect(); };
  src.start();
  lfo.start();
  wind = { src, gain, lfo };
}

/** Gentle forest ambience: faint wind, occasional far birds and leaves. Needs a user gesture first. */
export function startAmbient() {
  if (!enabled() || ambientTimer !== null) return;
  const c = ac();
  if (!c) return;
  startWind(c);
  const loop = () => {
    if (!enabled()) { stopAmbient(); return; }
    if (!document.hidden) {
      const cc = ac();
      if (cc) {
        if (Math.random() < 0.7) chirp(0.012 + Math.random() * 0.014);
        else rustle(cc, { f: 1800 + Math.random() * 1200, to: 900, dur: 0.5 + Math.random() * 0.4, vol: 0.012, q: 0.7, attack: 0.15 });
      }
    }
    ambientTimer = window.setTimeout(loop, 4000 + Math.random() * 7000);
  };
  ambientTimer = window.setTimeout(loop, 1500);
}

export function stopAmbient() {
  if (ambientTimer !== null) clearTimeout(ambientTimer);
  ambientTimer = null;
  if (wind && ctx) {
    const t = ctx.currentTime, { src, gain, lfo } = wind;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(0, t, 0.15);
    src.stop(t + 0.8);
    lfo.stop(t + 0.8);
  }
  wind = null;
}

export function setSound(on: boolean) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* storage unavailable */ }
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

const INTERACTIVE = "button, a, [role=button]";

function isDisabled(el: Element) {
  return el.matches(":disabled") || el.closest("[aria-disabled=true], [data-disabled=true]") !== null;
}

let installed = false;
/**
 * Plays a sound on every button/link press and starts ambience on first gesture.
 * - `data-sound="none"` on the element (or an ancestor) silences it, for actions that play their own sound.
 * - `data-sound="click" | "nav"` on the element or an ancestor forces that sound.
 * - Otherwise elements inside nav/aside get the navigation sound, all others the click sound.
 * - Disabled controls are silent. Safe to call many times and on the server.
 */
export function installSoundEffects() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  window.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const target = e.target instanceof Element ? e.target : null;
    startAmbient();
    const el = target?.closest(INTERACTIVE);
    if (!el || isDisabled(el)) return;
    const mode = el.closest("[data-sound]")?.getAttribute("data-sound");
    if (mode === "none") return;
    if (mode === "nav" || (mode !== "click" && el.closest("nav, aside"))) nav();
    else click();
  }, { capture: true });
  // Pause audio while the tab is hidden; any sound call resumes it.
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else if (enabled() && ambientTimer !== null) ctx.resume().catch(() => {});
  });
}
