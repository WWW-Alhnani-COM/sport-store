"use client";

import { adminFetch, getAdminSession } from "../../../lib/admin-session";
import { useEffect, useState } from "react";
import { StorefrontHeader } from "../../../components/storefront-header";
import { useLanguage } from "../../../components/language-provider";

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");
type PageRow = { id: string; slug: string; title: string; titleAr?: string | null; body: string; bodyAr?: string | null; isPublished: boolean; updatedAt: string };
type Draft = Omit<PageRow, "id" | "updatedAt">;
const empty: Draft = { slug: "", title: "", titleAr: "", body: "", bodyAr: "", isPublished: false };

export default function AdminContentPage() {
  const { language } = useLanguage(); const ar = language === "ar";
  const [key, setKey] = useState(""); const [rows, setRows] = useState<PageRow[]>([]);
  const [draft, setDraft] = useState<Draft>(empty); const [editing, setEditing] = useState<string | null>(null);
  const [ready, setReady] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [notice, setNotice] = useState("");

  async function load(k = key) {
    setBusy(true); setError("");
    try { const r = await adminFetch(API + "/api/v1/admin/content", { headers: { "X-Admin-Key": k }, cache: "no-store" }); if (!r.ok) throw new Error(r.status === 401 ? "Invalid admin key" : "Unable to load pages"); setRows(await r.json()); setReady(true); sessionStorage.setItem("sport-store-admin-key", k); }
    catch (e) { setReady(false); setError(e instanceof Error ? e.message : "Request failed"); }
    finally { setBusy(false); }
  }
  useEffect(() => { const saved = getAdminSession(); if (saved) { setKey(saved); load(saved); } }, []);
  function edit(row: PageRow) { setEditing(row.id); setDraft({ slug: row.slug, title: row.title, titleAr: row.titleAr || "", body: row.body, bodyAr: row.bodyAr || "", isPublished: row.isPublished }); setError(""); setNotice(""); }
  function reset() { setEditing(null); setDraft(empty); }
  async function save() {
    setBusy(true); setError(""); setNotice("");
    try { const r = await adminFetch(API + (editing ? "/api/v1/admin/content/" + editing : "/api/v1/admin/content"), { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json", "X-Admin-Key": key }, body: JSON.stringify(draft) }); if (!r.ok) { const b = await r.json().catch(() => ({})); throw new Error(b.message || "Unable to save page"); } setNotice(ar ? "تم حفظ الصفحة." : "Page saved."); reset(); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setBusy(false); }
  }
  async function remove(row: PageRow) {
    if (!window.confirm(ar ? "حذف هذه الصفحة؟" : "Delete this page?")) return;
    setBusy(true); setError(""); setNotice("");
    try { const r = await adminFetch(API + "/api/v1/admin/content/" + row.id, { method: "DELETE", headers: { "X-Admin-Key": key } }); if (!r.ok) throw new Error("Unable to delete page"); setNotice(ar ? "تم حذف الصفحة." : "Page deleted."); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Delete failed"); }
    finally { setBusy(false); }
  }
  const field = (label: string, value: string, change: (v: string) => void) => <label className="block text-xs font-bold">{label}<input value={value} onChange={e => change(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-black/10 px-3 text-sm" /></label>;
  const area = (label: string, value: string, change: (v: string) => void) => <label className="block text-xs font-bold">{label}<textarea value={value} onChange={e => change(e.target.value)} rows={7} className="mt-2 w-full rounded-xl border border-black/10 p-3 text-sm leading-6" /></label>;

  return <main className="min-h-screen bg-[#f5f5f2]"><StorefrontHeader /><div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#719b3f]">SPORT STORE / CONTENT</p><h1 className="mt-3 text-4xl font-black">{ar ? "إدارة محتوى الصفحات" : "Content management"}</h1>
    {!ready && !getAdminSession() && <section className="mt-7 max-w-lg rounded-2xl border border-black/10 bg-white p-6"><p className="text-sm text-black/55">{ar ? "أدخل مفتاح الإدارة." : "Enter the admin API key."}</p><input type="password" value={key} onChange={e => setKey(e.target.value)} placeholder="Admin API key" className="mt-4 h-11 w-full rounded-xl border px-3 text-sm" /><button onClick={() => load()} disabled={!key || busy} className="mt-3 h-11 rounded-xl bg-black px-5 text-xs font-bold text-white">{ar ? "دخول" : "Sign in"}</button></section>}
    {ready && <div className="mt-7 grid gap-6 lg:grid-cols-[420px_1fr]">
      <section className="h-fit rounded-2xl border border-black/10 bg-white p-6"><h2 className="font-black">{editing ? (ar ? "تعديل الصفحة" : "Edit page") : (ar ? "إضافة صفحة" : "Add page")}</h2><div className="mt-4 grid gap-3">
        {field("Slug (about, contact, faq, privacy, terms, returns)", draft.slug, v => setDraft(x => ({ ...x, slug: v })))}
        {field(ar ? "العنوان بالإنجليزية" : "English title", draft.title, v => setDraft(x => ({ ...x, title: v })))}
        {field(ar ? "العنوان بالعربية" : "Arabic title", draft.titleAr || "", v => setDraft(x => ({ ...x, titleAr: v })))}
        {area(ar ? "المحتوى بالإنجليزية" : "English body", draft.body, v => setDraft(x => ({ ...x, body: v })))}
        {area(ar ? "المحتوى بالعربية" : "Arabic body", draft.bodyAr || "", v => setDraft(x => ({ ...x, bodyAr: v })))}
        <label className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={draft.isPublished} onChange={e => setDraft(x => ({ ...x, isPublished: e.target.checked }))} />{ar ? "نشر الصفحة" : "Publish page"}</label>
      </div><button onClick={save} disabled={busy || !draft.slug.trim() || !draft.title.trim() || !draft.body.trim()} className="mt-5 h-11 w-full rounded-xl bg-black text-xs font-bold text-white">{busy ? "..." : editing ? (ar ? "حفظ التعديلات" : "Save changes") : (ar ? "إنشاء الصفحة" : "Create page")}</button>{editing && <button onClick={reset} className="mt-2 h-10 w-full rounded-xl border border-black/10 text-xs font-bold">{ar ? "إلغاء" : "Cancel"}</button>}</section>
      <section className="rounded-2xl border border-black/10 bg-white p-6"><div className="flex items-center justify-between"><h2 className="font-black">{ar ? "الصفحات" : "Pages"}</h2><button onClick={() => load()} className="text-xs font-bold underline">{ar ? "تحديث" : "Refresh"}</button></div><div className="mt-4 divide-y divide-black/5">{rows.map(row => <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><b className="text-sm">{ar ? row.titleAr || row.title : row.title}</b><p className="mt-1 text-xs text-black/45">/{row.slug} · {row.isPublished ? (ar ? "منشورة" : "Published") : (ar ? "مسودة" : "Draft")}</p></div><div className="flex gap-2"><button onClick={() => edit(row)} className="rounded-lg border border-black/10 px-3 py-2 text-xs font-bold">{ar ? "تعديل" : "Edit"}</button><button onClick={() => remove(row)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600">{ar ? "حذف" : "Delete"}</button></div></div>)}</div>{!rows.length && <p className="py-8 text-center text-sm text-black/45">{ar ? "لم تتم إضافة صفحات بعد." : "No content pages have been created yet."}</p>}</section>
    </div>}
    {error && <p role="alert" className="mt-5 text-sm text-red-600">{error}</p>}{notice && <p role="status" className="mt-5 text-sm text-green-700">{notice}</p>}
  </div></main>;
}
