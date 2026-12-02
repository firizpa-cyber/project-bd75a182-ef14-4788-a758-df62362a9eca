import { useEffect, useState } from "react";
import { ArrowRight, Check, Eye, EyeOff, ShieldCheck, Sparkles } from "lucide-react";
import { login, USERS, ROLE_LABEL } from "@/lib/auth";
import { installSoundEffects, success, chirp } from "@/lib/sound";
import bird from "@/assets/nature/green-parrot.webp";
import fern from "@/assets/nature/fern.webp";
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
    <div className="login-page relative isolate flex min-h-dvh items-center justify-center overflow-hidden px-4 py-6 sm:px-6 sm:py-10">
      <NatureBackground leaves={9} />
      <div className="login-shell relative grid w-full max-w-[1100px] animate-rise overflow-hidden rounded-[28px] md:grid-cols-[1fr_0.94fr] lg:rounded-[36px]">
        <div className="login-form-panel relative flex flex-col px-6 pb-7 pt-6 sm:px-10 sm:pb-9 sm:pt-8 lg:px-14 lg:pb-10 lg:pt-10">
          <div className="mb-9 flex items-center justify-between gap-4 sm:mb-11">
            <div className="flex items-center gap-3">
              <div className="login-brand-mark flex size-11 items-center justify-center overflow-hidden rounded-2xl">
                <img src={fern} alt="" className="h-10 w-6 rotate-[-28deg] object-contain" />
              </div>
              <div>
                <div className="text-[17px] font-extrabold tracking-[-0.04em]">мой склад<span className="text-primary">.</span></div>
                <div className="text-[10px] font-bold uppercase tracking-[0.17em] text-muted-foreground">ваш бизнес в порядке</div>
              </div>
            </div>
            <div className="flex shrink-0 gap-2"><SoundButton /><ThemeButton /></div>
          </div>

          <div className="mx-auto w-full max-w-[390px] flex-1">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-primary/5 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">
              <span className="size-1.5 rounded-full bg-primary" /> Рады видеть вас снова
            </div>
            <h1 className="text-[30px] font-extrabold leading-[1.16] tracking-[-0.055em] sm:text-[38px]">С возвращением<span className="text-primary">!</span></h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Войдите в аккаунт, чтобы продолжить работу.</p>

            <form onSubmit={submit} className="mt-7 space-y-4">
              <label className="block">
                <span className="mb-2 block text-xs font-bold">Логин</span>
                <input className="login-input h-12 w-full rounded-xl px-4 text-sm outline-hidden transition" value={l} onChange={(e) => { setL(e.target.value); setErr(""); }} autoComplete="username" placeholder="Введите логин" />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold">Пароль</span>
                <div className="relative">
                  <input className="login-input h-12 w-full rounded-xl px-4 pr-12 text-sm outline-hidden transition" type={show ? "text" : "password"} value={p} onChange={(e) => { setP(e.target.value); setErr(""); }} autoComplete="current-password" placeholder="Введите пароль" />
                  <button type="button" aria-label={show ? "Скрыть пароль" : "Показать пароль"} onClick={() => setShow(!show)} className="absolute right-1.5 top-1.5 flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-primary/5 hover:text-foreground">
                    {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                  </button>
                </div>
              </label>
              {err && <p role="alert" className="text-sm font-medium text-destructive">{err}</p>}
              <button data-sound="none" className="login-submit flex h-[50px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white transition hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.99]">
                Войти в аккаунт <ArrowRight className="size-4" />
              </button>
            </form>

            <div className="mt-7">
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-muted-foreground">Демо-доступ</span>
                <span className="h-px flex-1 bg-border" />
              </div>
              <div className="space-y-2">
                {USERS.map((u) => (
                  <button type="button" key={u.id} onClick={() => { setL(u.login); setP(u.password); setErr(""); }} className="demo-account group grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-3 py-2 text-left transition hover:-translate-y-0.5 hover:border-primary/35">
                    <span className="demo-avatar flex size-8 items-center justify-center rounded-lg text-[11px] font-extrabold">{u.role === "admin" ? "А" : u.role === "manager" ? "М" : "К"}</span>
                    <span className="min-w-0"><span className="block truncate text-xs font-extrabold">{u.role === "admin" ? "Админ" : ROLE_LABEL[u.role]}</span><span className="block truncate text-[10px] text-muted-foreground">{u.login} / {u.password}</span></span>
                    <span className={u.role === "admin" ? "rounded-full bg-success-soft px-2 py-1 text-[9px] font-bold text-success" : "rounded-full bg-muted px-2 py-1 text-[9px] font-bold text-muted-foreground"}>{u.role === "admin" ? "Полный доступ" : "Скоро"}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-7 flex items-center gap-2 text-[11px] font-medium text-muted-foreground"><ShieldCheck className="size-4 text-primary/70" /> Ваше спокойное пространство для работы</div>
        </div>

        <button type="button" data-sound="none" onClick={() => chirp(0.04)} aria-label="Послушать пение птицы" className="login-photo group relative order-first h-[220px] overflow-hidden text-left md:order-last md:h-auto md:min-h-[690px]">
          <img src={bird} alt="Зелёная птица среди тропических листьев" className="absolute inset-0 size-full object-cover object-center transition-transform duration-[1.5s] group-hover:scale-105" />
          <span className="login-photo-shade absolute inset-0" />
          <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/15 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white/90 backdrop-blur-md sm:left-7 sm:top-7"><Sparkles className="size-3.5" /> В гармонии с делом</span>
          <span className="absolute bottom-6 left-6 right-6 text-white sm:bottom-9 sm:left-9 sm:right-9">
            <span className="mb-3 hidden items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/75 md:flex"><span className="h-px w-8 bg-white/70" /> Просто. Удобно. Спокойно.</span>
            <span className="block text-[26px] font-extrabold leading-[1.12] tracking-[-0.04em] sm:text-[34px] lg:text-[42px]">Больше природы.<br />Меньше забот.</span>
            <span className="mt-3 hidden max-w-[270px] text-sm leading-6 text-white/80 md:block">Всё, что нужно для вашего бизнеса, в одном месте.</span>
            <span className="mt-5 hidden items-center gap-2 text-xs font-semibold text-white/85 md:flex"><span className="flex size-5 items-center justify-center rounded-full bg-white/20"><Check className="size-3" /></span> Создано для вашего комфорта</span>
          </span>
          <span className="absolute bottom-8 right-8 hidden size-10 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md md:flex"><ArrowRight className="size-4 -rotate-45" /></span>
        </button>
      </div>
    </div>
  );
}
