import { useEffect, useState } from "react";
import { Eye, EyeOff, Feather, LogIn } from "lucide-react";
import { login, USERS, ROLE_LABEL } from "@/lib/auth";
import { installSoundEffects, success, chirp } from "@/lib/sound";
import bird from "@/assets/nature/green_bird.webp.asset.json";
import { fieldCls } from "./ui";
import { ThemeButton } from "./ThemeButton";
import { SoundButton } from "./SoundButton";
import { NatureBackground } from "./NatureBackground";

export function Login() {
  const [l, setL] = useState("");
  const [p, setP] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => installSoundEffects(), []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!login(l, p)) setErr("Неверный логин или пароль");
    else success();
  };

  return (
    <div className="relative isolate flex min-h-dvh items-center justify-center px-4 pb-4 pt-16 md:p-8">
      <NatureBackground leaves={14} />
      <div className="absolute right-4 top-4 z-10 flex gap-2"><SoundButton /><ThemeButton /></div>

      <div className="grid w-full max-w-5xl animate-rise overflow-hidden rounded-[2rem] border bg-card/80 shadow-[0_40px_80px_-30px_color-mix(in_oklab,var(--primary)_45%,transparent)] backdrop-blur-xl md:grid-cols-2">
        {/* Illustration */}
        <button type="button" onClick={() => chirp(0.06)} aria-label="Птичка" className="relative h-56 overflow-hidden md:h-auto md:min-h-[600px]">
          <img src={bird.url} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-700 hover:scale-105" />
          <div className="absolute inset-0 bg-linear-to-t from-[oklch(0.3_0.07_170/0.75)] via-transparent to-transparent" />
          <div className="absolute bottom-5 left-6 right-6 text-left text-white md:bottom-10">
            <p className="text-xs font-bold uppercase tracking-[0.25em] opacity-80">Мой склад</p>
            <p className="mt-1 text-2xl font-extrabold leading-tight md:text-4xl">Спокойная работа<br className="hidden md:block" /> каждый день</p>
          </div>
        </button>

        {/* Form */}
        <div className="flex flex-col justify-center p-6 md:p-12">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow animate-float"><Feather className="size-6" /></div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">С возвращением!</h1>
              <p className="text-sm text-muted-foreground">Войдите, чтобы начать смену</p>
            </div>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-muted-foreground">Логин</span>
              <input className={fieldCls + " h-12 rounded-full px-5"} value={l} onChange={(e) => { setL(e.target.value); setErr(""); }} autoComplete="username" placeholder="admin" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-muted-foreground">Пароль</span>
              <div className="relative">
                <input className={fieldCls + " h-12 rounded-full px-5 pr-12"} type={show ? "text" : "password"} value={p} onChange={(e) => { setP(e.target.value); setErr(""); }} autoComplete="current-password" placeholder="••••••" />
                <button type="button" aria-label="Показать пароль" onClick={() => setShow(!show)} className="absolute right-1.5 top-1.5 flex size-9 items-center justify-center rounded-full text-muted-foreground hover:text-foreground">
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </label>
            {err && <p className="text-sm font-medium text-destructive">{err}</p>}
            <button className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-primary font-bold text-primary-foreground shadow-glow transition hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.98]">
              <LogIn className="size-4" /> Войти
            </button>
          </form>
          <div className="mt-7 space-y-2">
            <p className="text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">Демо-доступ</p>
            {USERS.map((u) => (
              <button key={u.id} onClick={() => { setL(u.login); setP(u.password); setErr(""); }} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border bg-background/60 px-4 py-2.5 text-left text-sm shadow-soft transition hover:-translate-y-0.5 hover:border-primary">
                <span className="min-w-0 truncate"><b>{ROLE_LABEL[u.role]}</b> <span className="text-muted-foreground">· {u.login} / {u.password}</span></span>
                {u.role === "admin" ? <span className="rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-bold text-success">Полный</span> : <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">Скоро</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
