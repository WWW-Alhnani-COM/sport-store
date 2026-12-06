"use client";

import { adminFetch, getAdminSession } from "../../../lib/admin-session";
import { useEffect, useState } from "react";
import { StorefrontHeader } from "../../../components/storefront-header";
import { useLanguage } from "../../../components/language-provider";
import { ImageUploader } from "../../../components/admin/image-uploader";

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");
type Banner = { id: string; title: string; titleAr?: string | null; subtitle?: string | null; subtitleAr?: string | null; imageUrl?: string | null; mobileImageUrl?: string | null; linkUrl?: string | null; sortOrder: number; isActive: boolean; startsAt?: string | null; endsAt?: string | null };
type Draft = Omit<Banner, "id">;
const empty: Draft = { title: "", titleAr: "", subtitle: "", subtitleAr: "", imageUrl: "", mobileImageUrl: "", linkUrl: "", sortOrder: 0, isActive: true, startsAt: null, endsAt: null };

export default function AdminBannersPage() {
  const { language } = useLanguage(); const ar = language === "ar";
  const [key, setKey] = useState(""); const [rows, setRows] = useState<Banner[]>([]);
  const [draft, setDraft] = useState<Draft>(empty); const [editing, setEditing] = useState<string | null>(null);
  const [ready, setReady] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [notice, setNotice] = useState("");

  async function load(k = key) {
    setBusy(true); setError("");
    try { const r = await adminFetch(API + "/api/v1/admin/banners", { headers: { "X-Admin-Key": k }, cache: "no-store" }); if (!r.ok) throw new Error(r.status === 401 ? "Invalid admin key" : "Unable to load banners"); setRows(await r.json()); setReady(true); sessionStorage.setItem("sport-store-admin-key", k); }
    catch (e) { setReady(false); setError(e instanceof Error ? e.message : "Request failed"); }
    finally { setBusy(false); }
  }
  useEffect(() => { const saved = getAdminSession(); if (saved) { setKey(saved); load(saved); } }, []);
  function edit(row: Banner) { setEditing(row.id); setDraft({ title: row.title, titleAr: row.titleAr || "", subtitle: row.subtitle || "", subtitleAr: row.subtitleAr || "", imageUrl: row.imageUrl || "", mobileImageUrl: row.mobileImageUrl || "", linkUrl: row.linkUrl || "", sortOrder: row.sortOrder, isActive: row.isActive, startsAt: row.startsAt || null, endsAt: row.endsAt || null }); setError(""); setNotice(""); }
  function reset() { setEditing(null); setDraft(empty); }
  async function save() {
    setBusy(true); setError(""); setNotice("");
    try { const r = await adminFetch(API + (editing ? "/api/v1/admin/banners/" + editing : "/api/v1/admin/banners"), { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json", "X-Admin-Key": key }, body: JSON.stringify(draft) }); if (!r.ok) { const b = await r.json().catch(() => ({})); throw new Error(b.message || "Unable to save banner"); } setNotice(ar ? "تم حفظ البنر." : "Banner saved."); reset(); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setBusy(false); }
  }
  async function remove(row: Banner) {
    if (!window.confirm(ar ? "حذف هذا البنر؟" : "Delete this banner?")) return;
    setBusy(true); setError(""); setNotice("");
    try { const r = await adminFetch(API + "/api/v1/admin/banners/" + row.id, { method: "DELETE", headers: { "X-Admin-Key": key } }); if (!r.ok) throw new Error("Unable to delete banner"); setNotice(ar ? "تم حذف البنر." : "Banner deleted."); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Delete failed"); }
    finally { setBusy(false); }
  }
  const field = (label: string, value: string | number, change: (v: string) => void, type = "text") => <label className="block text-xs font-bold">{label}<input type={type} value={value} onChange={e => change(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-black/10 px-3 text-sm" /></label>;

  return <main className="min-h-screen bg-[#f5f5f2]"><StorefrontHeader /><div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#719b3f]">SPORT STORE / BANNERS</p><h1 className="mt-3 text-4xl font-black">{ar ? "إدارة البنرات" : "Banner management"}</h1>
    {!ready && !getAdminSession() && <section className="mt-7 max-w-lg rounded-2xl border border-black/10 bg-white p-6"><p className="text-sm text-black/55">{ar ? "أدخل مفتاح الإدارة." : "Enter the admin API key."}</p><input type="password" value={key} onChange={e => setKey(e.target.value)} placeholder="Admin API key" className="mt-4 h-11 w-full rounded-xl border px-3 text-sm" /><button onClick={() => load()} disabled={!key || busy} className="mt-3 h-11 rounded-xl bg-black px-5 text-xs font-bold text-white">{ar ? "دخول" : "Sign in"}</button></section>}
    {ready && <div className="mt-7 grid gap-6 lg:grid-cols-[420px_1fr]">
      <section className="h-fit rounded-2xl border border-black/10 bg-white p-6"><h2 className="font-black">{editing ? (ar ? "تعديل البنر" : "Edit banner") : (ar ? "إضافة بنر" : "Add banner")}</h2><div className="mt-4 grid gap-3">
        {field(ar ? "العنوان بالإنجليزية" : "English title", draft.title, v => setDraft(x => ({ ...x, title: v })))}
        {field(ar ? "العنوان بالعربية" : "Arabic title", draft.titleAr || "", v => setDraft(x => ({ ...x, titleAr: v })))}
        {field(ar ? "الوصف بالإنجليزية" : "English subtitle", draft.subtitle || "", v => setDraft(x => ({ ...x, subtitle: v })))}
        {field(ar ? "الوصف بالعربية" : "Arabic subtitle", draft.subtitleAr || "", v => setDraft(x => ({ ...x, subtitleAr: v })))}
        <ImageUploader label={ar ? "صورة البنر لسطح المكتب" : "Desktop banner image"} folder="banners" value={draft.imageUrl || ""} onChange={v => setDraft(x => ({ ...x, imageUrl: String(v) }))} />
        <ImageUploader label={ar ? "صورة البنر للهاتف" : "Mobile banner image"} folder="banners" value={draft.mobileImageUrl || ""} onChange={v => setDraft(x => ({ ...x, mobileImageUrl: String(v) }))} />
        {field(ar ? "رابط الانتقال" : "Link URL", draft.linkUrl || "", v => setDraft(x => ({ ...x, linkUrl: v })))}
        {field(ar ? "ترتيب العرض" : "Sort order", draft.sortOrder, v => setDraft(x => ({ ...x, sortOrder: Number(v) || 0 })), "number")}
        <label className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={draft.isActive} onChange={e => setDraft(x => ({ ...x, isActive: e.target.checked }))} />{ar ? "بنر نشط" : "Active banner"}</label>
      </div><button onClick={save} disabled={busy || !draft.title.trim()} className="mt-5 h-11 w-full rounded-xl bg-black text-xs font-bold text-white">{busy ? "..." : editing ? (ar ? "حفظ التعديلات" : "Save changes") : (ar ? "إنشاء البنر" : "Create banner")}</button>{editing && <button onClick={reset} className="mt-2 h-10 w-full rounded-xl border border-black/10 text-xs font-bold">{ar ? "إلغاء" : "Cancel"}</button>}</section>
      <section className="rounded-2xl border border-black/10 bg-white p-6"><div className="flex items-center justify-between"><h2 className="font-black">{ar ? "البنرات الحالية" : "Existing banners"}</h2><button onClick={() => load()} className="text-xs font-bold underline">{ar ? "تحديث" : "Refresh"}</button></div><div className="mt-4 space-y-3">{rows.map(row => <article key={row.id} className="flex flex-wrap items-center gap-4 rounded-xl border border-black/10 p-3">{row.imageUrl && <img src={row.imageUrl} alt="" className="h-20 w-28 rounded-lg bg-[#f4f4f1] object-cover"/>}<div className="min-w-0 flex-1"><b className="text-sm">{ar ? row.titleAr || row.title : row.title}</b><p className="mt-1 text-xs text-black/45">{row.isActive ? (ar ? "نشط" : "Active") : (ar ? "غير نشط" : "Inactive")} · #{row.sortOrder}</p></div><div className="flex gap-2"><button onClick={() => edit(row)} className="rounded-lg border border-black/10 px-3 py-2 text-xs font-bold">{ar ? "تعديل" : "Edit"}</button><button onClick={() => remove(row)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600">{ar ? "حذف" : "Delete"}</button></div></article>)}</div>{!rows.length && <p className="py-8 text-center text-sm text-black/45">{ar ? "لا توجد بنرات بعد." : "No banners have been created yet."}</p>}</section>
    </div>}
    {error && <p role="alert" className="mt-5 text-sm text-red-600">{error}</p>}{notice && <p role="status" className="mt-5 text-sm text-green-700">{notice}</p>}
  </div></main>;
}
