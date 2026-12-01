import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSound } from "@/lib/sound";

export function SoundButton() {
  const { sound, toggleSound } = useSound();
  const label = sound ? "Выключить звуки" : "Включить звуки";
  return <Button variant="outline" size="icon" onClick={toggleSound} aria-label={label} aria-pressed={sound} title={label} className="size-10 rounded-xl text-muted-foreground">{sound ? <Volume2 /> : <VolumeX />}</Button>;
}
