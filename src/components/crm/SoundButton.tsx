import { Volume2, VolumeX } from "lucide-react";
import { setSound, useSound } from "@/lib/sound";

export function SoundButton() {
  const on = useSound();
  return (
    <button data-sound="none" onClick={() => setSound(!on)} aria-label={on ? "Выключить звуки природы" : "Включить звуки природы"} className="flex size-10 items-center justify-center rounded-xl border bg-card text-muted-foreground shadow-soft transition hover:text-foreground active:scale-95">
      {on ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
    </button>
  );
}
