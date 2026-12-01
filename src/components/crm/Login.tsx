import { useState } from "react";
import { ArrowRight, Cctv, Eye, EyeOff, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";
import { login, USERS, ROLE_LABEL } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import bird from "@/assets/botanical-bird.jpg";
import { ThemeButton } from "./ThemeButton";
import { SoundButton } from "./SoundButton";

export function Login() {
  const [l, setL] = useState("");
  const [p, setP] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!login(l, p)) setErr("Неверный логин или пароль");
  };
  return (
    <div className="login-page">
      <img className="login-art" src={bird} alt="Зелёная птица среди листвы" width={1536} height={1024} />
      <div className="login-veil" />
      <header className="login-header">
        <div className="flex items-center gap-3"><span className="brand-mark"><Cctv className="size-6" /></span><div><div className="text-lg font-extrabold">Мой склад</div><div className="text-xs text-muted-foreground">Техника и видеонаблюдение</div></div></div>
        <div className="flex gap-2"><SoundButton /><ThemeButton /></div>
      </header>
      <main className="login-content animate-rise">
        <div className="mb-7">
          <span className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase text-primary"><span className="size-2 rounded-full bg-success" /> Рабочее пространство</span>
          <h1 className="login-title">С возвращением<span className="text-primary">.</span></h1>
          <p className="mt-3 text-sm text-muted-foreground">Хороший день начинается с порядка.</p>
        </div>
        <form onSubmit={submit} className="space-y-5">
          <label className="block"><span className="mb-2 block text-xs font-bold">Логин</span><div className="relative"><UserRound className="absolute left-4 top-4 size-4 text-muted-foreground" /><input className="login-input pl-11" value={l} onChange={(e) => { setL(e.target.value); setErr(""); }} autoComplete="username" placeholder="Ваш логин" required /></div></label>
          <label className="block"><span className="mb-2 block text-xs font-bold">Пароль</span><div className="relative"><LockKeyhole className="absolute left-4 top-4 size-4 text-muted-foreground" /><input className="login-input pl-11 pr-12" type={show ? "text" : "password"} value={p} onChange={(e) => { setP(e.target.value); setErr(""); }} autoComplete="current-password" placeholder="Ваш пароль" required /><Button variant="bare" size="bare" type="button" aria-label={show ? "Скрыть пароль" : "Показать пароль"} title={show ? "Скрыть пароль" : "Показать пароль"} onClick={() => setShow(!show)} className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-lg text-muted-foreground">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</Button></div></label>
          {err && <p role="alert" className="text-sm font-medium text-destructive">{err}</p>}
          <Button type="submit" className="h-13 w-full justify-between rounded-xl px-5 font-bold"><span>Войти в мой склад</span><ArrowRight /></Button>
        </form>
        <div className="mt-8 border-t pt-5">
          <p className="mb-3 text-xs font-semibold text-muted-foreground">Демо-доступ</p>
          <div className="space-y-2">{USERS.map((u) => <Button variant="bare" size="bare" key={u.id} type="button" onClick={() => { setL(u.login); setP(u.password); setErr(""); }} className="demo-user grid min-h-14 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-3 py-2.5 text-left"><span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">{u.role === "admin" ? <ShieldCheck className="size-4" /> : <UserRound className="size-4" />}</span><span className="min-w-0"><span className="block text-xs font-bold">{ROLE_LABEL[u.role]}</span><span className="block truncate text-[11px] text-muted-foreground">{u.login} / {u.password}</span></span><span className="text-[10px] font-bold text-muted-foreground">{u.role === "admin" ? "Полный доступ" : "Скоро"}</span></Button>)}</div>
        </div>
      </main>
      <footer className="login-footer"><ShieldCheck className="size-3.5" /> Мой склад · Всё на своём месте</footer>
    </div>
  );
}
