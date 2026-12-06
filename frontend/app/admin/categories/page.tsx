"use client";

import { adminFetch, getAdminSession } from "../../../lib/admin-session";
import { useEffect, useState } from "react";
import { StorefrontHeader } from "../../../components/storefront-header";
import { useLanguage } from "../../../components/language-provider";
import { ImageUploader } from "../../../components/admin/image-uploader";

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");
type Category = { id: string; name: string; nameAr?: string | null; slug: string; description?: string | null; descriptionAr?: string | null; imageUrl?: string | null; sortOrder: number; isActive: boolean };
type Draft = Omit<Category, "id">;
const emptyDraft: Draft = { name: "", nameAr: "", slug: "", description: "", descriptionAr: "", imageUrl: "", sortOrder: 0, isActive: true };

export default function AdminCategories() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [key, setKey] = useState("");
  const [rows, setRows] = useState<Category[]>([]);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  async function load(k = key) {
    setBusy(true); setError("");
    try {
      const response = await adminFetch(API + "/api/v1/admin/categories", { headers: { "X-Admin-Key": k }, cache: "no-store" });
      if (!response.ok) throw new Error(response.status === 401 ? "Invalid admin key" : "Unable to load categories");
      setRows(await response.json());
      setAuthenticated(true);
      sessionStorage.setItem("sport-store-admin-key", k);
    } catch (e) { setAuthenticated(false); setError(e instanceof Error ? e.message : "Request failed"); }
    finally { setBusy(false); }
  }

  useEffect(() => { const saved = getAdminSession(); if (saved) { setKey(saved); load(saved); } }, []);

  function edit(row: Category) {
    setEditing(row.id);
    setDraft({ name: row.name, nameAr: row.nameAr || "", slug: row.slug, description: row.description || "", descriptionAr: row.descriptionAr || "", imageUrl: row.imageUrl || "", sortOrder: row.sortOrder, isActive: row.isActive });
    setError(""); setNotice("");
  }
  function reset() { setEditing(null); setDraft(emptyDraft); }

  async function save() {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await adminFetch(API + (editing ? "/api/v1/admin/categories/" + editing : "/api/v1/admin/categories"), {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Key": key },
        body: JSON.stringify(draft),
      });
      if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.message || "Unable to save category"); }
      setNotice(ar ? "تم حفظ التصنيف." : "Category saved.");
      reset(); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setBusy(false); }
  }

  async function remove(row: Category) {
    if (!window.confirm(ar ? "هل تريد حذف هذا التصنيف؟" : "Delete this category?")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await adminFetch(API + "/api/v1/admin/categories/" + row.id, { method: "DELETE", headers: { "X-Admin-Key": key } });
      if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.message || (ar ? "تعذر حذف التصنيف. قد يحتوي على منتجات." : "Unable to delete category. It may contain products.")); }
      setNotice(ar ? "تم حذف التصنيف." : "Category deleted."); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Delete failed"); }
    finally { setBusy(false); }
  }

  const field = (label: string, value: string | number, change: (value: string) => void, type = "text") => (
    <label className="block text-xs font-bold">{label}<input type={type} value={value} onChange={e => change(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-black/10 px-3 text-sm" /></label>
  );

  return <main className="min-h-screen bg-[#f5f5f2]"><StorefrontHeader /><div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#719b3f]">SPORT STORE / CATEGORIES</p>
    <h1 className="mt-3 text-4xl font-black">{ar ? "إدارة التصنيفات" : "Category management"}</h1>
    {!authenticated && !getAdminSession() && <section className="mt-7 max-w-lg rounded-2xl border border-black/10 bg-white p-6"><p className="text-sm text-black/55">{ar ? "أدخل مفتاح الإدارة." : "Enter the admin API key."}</p><input type="password" value={key} onChange={e => setKey(e.target.value)} placeholder="Admin API key" className="mt-4 h-11 w-full rounded-xl border px-3 text-sm" /><button onClick={() => load()} disabled={!key || busy} className="mt-3 h-11 rounded-xl bg-black px-5 text-xs font-bold text-white">{ar ? "دخول" : "Sign in"}</button></section>}
    {authenticated && <div className="mt-7 grid gap-6 lg:grid-cols-[380px_1fr]">
      <section className="h-fit rounded-2xl border border-black/10 bg-white p-6"><h2 className="font-black">{editing ? (ar ? "تعديل التصنيف" : "Edit category") : (ar ? "إضافة تصنيف" : "Add category")}</h2>
        <div className="mt-4 grid gap-3">{field(ar ? "الاسم بالإنجليزية" : "English name", draft.name, v => setDraft(x => ({ ...x, name: v })))}{field(ar ? "الاسم بالعربية" : "Arabic name", draft.nameAr || "", v => setDraft(x => ({ ...x, nameAr: v })))}{field("Slug", draft.slug, v => setDraft(x => ({ ...x, slug: v })))}{field(ar ? "الوصف بالإنجليزية" : "English description", draft.description || "", v => setDraft(x => ({ ...x, description: v })))}{field(ar ? "الوصف بالعربية" : "Arabic description", draft.descriptionAr || "", v => setDraft(x => ({ ...x, descriptionAr: v })))}<ImageUploader label={ar ? "صورة التصنيف" : "Category image"} folder="categories" value={draft.imageUrl || ""} onChange={v => setDraft(x => ({ ...x, imageUrl: String(v) }))} />{field(ar ? "ترتيب العرض" : "Sort order", draft.sortOrder, v => setDraft(x => ({ ...x, sortOrder: Number(v) || 0 })), "number")}
          <label className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={draft.isActive} onChange={e => setDraft(x => ({ ...x, isActive: e.target.checked }))} />{ar ? "تصنيف نشط" : "Active category"}</label>
        </div>
        <button onClick={save} disabled={busy || !draft.name.trim() || !draft.slug.trim()} className="mt-5 h-11 w-full rounded-xl bg-black text-xs font-bold text-white">{busy ? "..." : editing ? (ar ? "حفظ التعديلات" : "Save changes") : (ar ? "إنشاء التصنيف" : "Create category")}</button>
        {editing && <button onClick={reset} className="mt-2 h-10 w-full rounded-xl border border-black/10 text-xs font-bold">{ar ? "إلغاء التعديل" : "Cancel edit"}</button>}
      </section>
      <section className="rounded-2xl border border-black/10 bg-white p-6"><div className="flex items-center justify-between"><h2 className="font-black">{ar ? "التصنيفات الحالية" : "Existing categories"}</h2><button onClick={() => load()} disabled={busy} className="text-xs font-bold underline">{ar ? "تحديث" : "Refresh"}</button></div>
        <div className="mt-4 divide-y divide-black/5">{rows.map(row => <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><b className="text-sm">{ar ? row.nameAr || row.name : row.name}</b><p className="mt-1 text-xs text-black/45">{row.slug} · {row.isActive ? (ar ? "نشط" : "Active") : (ar ? "غير نشط" : "Inactive")} · #{row.sortOrder}</p></div><div className="flex gap-2"><button onClick={() => edit(row)} className="rounded-lg border border-black/10 px-3 py-2 text-xs font-bold">{ar ? "تعديل" : "Edit"}</button><button onClick={() => remove(row)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600">{ar ? "حذف" : "Delete"}</button></div></div>)}</div>
        {!rows.length && <p className="py-8 text-center text-sm text-black/45">{ar ? "لا توجد تصنيفات." : "No categories found."}</p>}
      </section>
    </div>}
    {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}{notice && <p className="mt-4 text-sm text-green-700">{notice}</p>}
  </div></main>;
}
