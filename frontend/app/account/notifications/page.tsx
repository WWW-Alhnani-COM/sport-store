"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StorefrontHeader } from "../../../components/storefront-header";
import { useLanguage } from "../../../components/language-provider";
import { customerRequest, getCustomerToken } from "../../../lib/customer-session";
import { Bell, Check } from "lucide-react";

type Notification = { id: string; title: string; titleAr?: string | null; message: string; messageAr?: string | null; type: string; isRead: boolean; createdAt: string };

export default function CustomerNotificationsPage() {
  const { language } = useLanguage(); const ar = language === "ar";
  const [rows, setRows] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => {
    if (!getCustomerToken()) { setLoading(false); return; }
    customerRequest<Notification[]>("/api/v1/account/notifications")
      .then(setRows).catch(e => setError(e instanceof Error ? e.message : "Unable to load notifications"))
      .finally(() => setLoading(false));
  }, []);
  async function markRead(id: string) {
    try {
      await customerRequest<void>(`/api/v1/account/notifications/${id}/read`, { method: "PUT" });
      setRows(current => current.map(row => row.id === id ? { ...row, isRead: true } : row));
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to update notification"); }
  }
  const signedIn = !!getCustomerToken();
  return <main className="min-h-screen bg-[#f7f7f4]"><StorefrontHeader/><div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#719b3f]">SPORT STORE / ACCOUNT / NOTIFICATIONS</p>
    <h1 className="mt-3 text-4xl font-black">{ar ? "إشعاراتي" : "My notifications"}</h1>
    {!signedIn ? <section className="mt-8 rounded-2xl border border-black/10 bg-white p-8 text-center"><p className="font-bold">{ar ? "سجّل الدخول لعرض إشعاراتك." : "Sign in to view your notifications."}</p><Link href="/account?next=/account/notifications" className="mt-5 inline-flex rounded-full bg-black px-6 py-3 text-xs font-bold text-white">{ar ? "تسجيل الدخول" : "Sign in"}</Link></section>
    : loading ? <p className="mt-8 text-sm text-black/50">{ar ? "جارٍ تحميل الإشعارات..." : "Loading notifications..."}</p>
    : <section className="mt-8 divide-y divide-black/5 rounded-2xl border border-black/10 bg-white p-5 sm:p-7">{rows.map(row => <article key={row.id} className="flex gap-4 py-5 first:pt-0 last:pb-0"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#b7f36b]/30"><Bell size={18}/></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><b className="text-sm">{ar ? row.titleAr || row.title : row.title}</b>{!row.isRead && <span className="rounded-full bg-[#b7f36b]/40 px-2 py-1 text-[9px] font-black">{ar ? "جديد" : "NEW"}</span>}<time className="ms-auto text-[10px] text-black/40">{new Date(row.createdAt).toLocaleString(ar ? "ar" : "en")}</time></div><p className="mt-2 text-sm leading-6 text-black/55">{ar ? row.messageAr || row.message : row.message}</p>{!row.isRead && <button onClick={() => void markRead(row.id)} className="mt-3 inline-flex items-center gap-2 text-[11px] font-bold text-[#557d2b]"><Check size={14}/>{ar ? "تحديد كمقروء" : "Mark as read"}</button>}</div></article>)}
      {rows.length === 0 && <p className="py-12 text-center text-sm text-black/45">{ar ? "لا توجد إشعارات حالياً." : "You have no notifications yet."}</p>}
    </section>}
    {error && <p role="alert" className="mt-4 rounded-xl bg-white p-4 text-sm text-red-600">{error}</p>}
  </div></main>;
}
