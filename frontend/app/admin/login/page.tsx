"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../../../components/language-provider";
import { saveAdminSession } from "../../../lib/admin-session";
import { ArrowRight, Dumbbell, Eye, EyeOff, Languages, LockKeyhole, ShieldCheck } from "lucide-react";

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");

export default function AdminLoginPage() {
  const { language, toggleLanguage } = useLanguage();
  const ar = language === "ar";
  const router = useRouter();
  const [email, setEmail] = useState("admin@admin.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !password) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`${API}/api/v1/admin/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
        cache: "no-store",
      });
      if (response.status === 401) throw new Error(ar ? "البريد الإلكتروني أو كلمة المرور غير صحيحة." : "Invalid email or password.");
      if (response.status === 503) throw new Error(ar ? "لم يتم إعداد بيانات دخول الإدارة في الخادم بعد." : "Admin credentials have not been configured on the API server.");
      if (!response.ok) throw new Error(ar ? "تعذر تسجيل الدخول. تحقق من اتصال الخادم." : "Unable to sign in. Check the API service.");
      const data = await response.json() as { token: string; expiresAt: string };
      if (!data.token) throw new Error(ar ? "لم يُرجع الخادم جلسة صالحة." : "The server did not return a valid session.");
      saveAdminSession(data.token);
      setPassword("");
      router.replace("/admin/dashboard");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : (ar ? "حدث خطأ غير متوقع." : "An unexpected error occurred."));
    } finally {
      setBusy(false);
    }
  }

  return <main className="admin-login-screen relative flex min-h-screen items-center justify-center overflow-hidden bg-[#101010] px-4 py-12 text-white" dir={ar ? "rtl" : "ltr"}>
    <div className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#b7f36b]/[.08] blur-3xl"/>
    <div className="pointer-events-none absolute -bottom-48 -right-32 h-[520px] w-[520px] rounded-full bg-white/[.04] blur-3xl"/>
    <button type="button" onClick={toggleLanguage} className="absolute end-5 top-5 inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 px-3 text-xs font-bold text-white/75 transition hover:bg-white/10"><Languages size={15}/>{ar ? "English" : "العربية"}</button>
    <div className="relative z-10 w-full max-w-[440px]">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#b7f36b] text-[#101010] shadow-[0_12px_50px_rgba(183,243,107,.14)]"><Dumbbell size={30}/></div>
        <p className="mt-5 text-[11px] font-black uppercase tracking-[.28em] text-[#b7f36b]">SPORT STORE</p>
        <h1 className="mt-3 text-3xl font-black tracking-[-.06em]">{ar ? "بوابة الإدارة" : "Admin portal"}</h1>
        <p className="mt-2 text-sm text-white/45">{ar ? "مساحة مستقلة وآمنة لإدارة المتجر" : "A dedicated and secure store workspace"}</p>
      </div>
      <form onSubmit={submit} className="rounded-[28px] border border-white/10 bg-white/[.06] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <div className="mb-7 flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#b7f36b]/15 text-[#b7f36b]"><LockKeyhole size={19}/></span>
          <div><h2 className="text-base font-extrabold">{ar ? "تسجيل الدخول" : "Sign in"}</h2><p className="mt-1 text-xs leading-5 text-white/45">{ar ? "أدخل بريد الإدارة وكلمة المرور." : "Enter your admin email and password."}</p></div>
        </div>
        <label className="block text-xs font-bold text-white/75">{ar ? "البريد الإلكتروني" : "Email address"}
          <input type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} placeholder="admin@admin.com" className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-black/25 px-4 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#b7f36b]/70" required/>
        </label>
        <label className="mt-4 block text-xs font-bold text-white/75">{ar ? "كلمة المرور" : "Password"}
          <div className="relative mt-2">
            <input autoComplete="current-password" type={showPassword ? "text" : "password"} value={password} onChange={event => setPassword(event.target.value)} placeholder={ar ? "أدخل كلمة المرور" : "Enter your password"} className="h-12 w-full rounded-xl border border-white/10 bg-black/25 px-4 pe-12 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#b7f36b]/70" required/>
            <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? (ar ? "إخفاء كلمة المرور" : "Hide password") : (ar ? "إظهار كلمة المرور" : "Show password")} className="absolute inset-y-0 end-0 flex w-12 items-center justify-center text-white/45 hover:text-white">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button>
          </div>
        </label>
        {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-xs leading-5 text-red-200">{error}</p>}
        <button type="submit" disabled={!email.trim() || !password || busy} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#b7f36b] text-sm font-black text-[#101010] transition hover:bg-[#c7ff83] disabled:cursor-not-allowed disabled:opacity-45">
          {busy ? (ar ? "جارٍ التحقق..." : "Verifying...") : (ar ? "دخول لوحة التحكم" : "Enter dashboard")}<ArrowRight size={16} className={ar ? "rotate-180" : ""}/>
        </button>
        <div className="mt-6 flex items-center justify-center gap-2 border-t border-white/10 pt-5 text-[10px] leading-5 text-white/35"><ShieldCheck size={14} className="shrink-0 text-[#b7f36b]/70"/>{ar ? "يتم التحقق من بيانات الدخول وإصدار جلسة مؤقتة من الخادم." : "Credentials are verified and a time-limited session is issued by the server."}</div>
      </form>
      <p className="mt-6 text-center text-[10px] text-white/25">SPORT STORE · MANAGEMENT SYSTEM</p>
    </div>
  </main>;
}
