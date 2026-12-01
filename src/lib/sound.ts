import { useEffect, useSyncExternalStore } from "react";

const KEY = "moysklad:sound";
const listeners = new Set<() => void>();
let enabled = false;
let audio: AudioContext | undefined;
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const emit = () => listeners.forEach((listener) => listener());

export function useSound() {
  const sound = useSyncExternalStore(subscribe, () => enabled, () => false);
  return { sound, toggleSound: () => { enabled = !enabled; localStorage.setItem(KEY, String(enabled)); emit(); } };
}

export function useInterfaceSound() {
  useEffect(() => {
    enabled = localStorage.getItem(KEY) === "true";
    emit();
    const click = (event: MouseEvent) => {
      if (!enabled || !(event.target instanceof Element)) return;
      const target = event.target.closest("button, a");
      if (!target || target.hasAttribute("disabled")) return;
      try {
        audio ??= new AudioContext();
        void audio.resume();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(640, audio.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(420, audio.currentTime + 0.06);
        gain.gain.setValueAtTime(0.025, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.07);
        oscillator.connect(gain); gain.connect(audio.destination);
        oscillator.start(); oscillator.stop(audio.currentTime + 0.08);
      } catch { /* Audio may be unavailable on this device. */ }
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
}
