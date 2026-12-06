"use client";

import { adminFetch, getAdminSession } from "../../../lib/admin-session";
import { useEffect, useState } from "react";
import { StorefrontHeader } from "../../../components/storefront-header";
import { useLanguage } from "../../../components/language-provider";

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");
type Coupon = { id: string; code: string; description?: string | null; descriptionAr?: string | null; discountType: "Percentage" | "Fixed"; discountValue: number; minimumSubtotal: number; maximumDiscount?: number | null; startsAt?: string | null; endsAt?: string | null; maxRedemptions?: number | null; redemptionCount: number; isActive: boolean };
type Draft = Omit<Coupon, "id" | "redemptionCount"> & { startsAt: string; endsAt: string; maxRedemptions: number | null };
const empty: Draft = { code: "", description: "", descriptionAr: "", discountType: "Percentage", discountValue: 10, minimumSubtotal: 0, maximumDiscount: null, startsAt: "", endsAt: "", maxRedemptions: null, isActive: true };

export default function AdminCouponsPage() {
  const { language } = useLanguage(); const ar = language === "ar";
  const [key, setKey] = useState(""); const [rows, setRows] = useState<Coupon[]>([]);
  const [draft, setDraft] = useState<Draft>(empty); const [editing, setEditing] = useState<string | null>(null);
  const [ready, setReady] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [notice, setNotice] = useState("");

  async function load(k = key) {
    setBusy(true); setError("");
    try { const r = await adminFetch(API + "/api/v1/admin/coupons", { headers: { "X-Admin-Key": k }, cache: "no-store" }); if (!r.ok) throw new Error(r.status === 401 ? "Invalid admin key" : "Unable to load coupons"); setRows(await r.json()); setReady(true); sessionStorage.setItem("sport-store-admin-key", k); }
    catch (e) { setReady(false); setError(e instanceof Error ? e.message : "Request failed"); }
    finally { setBusy(false); }
  }
  useEffect(() => { const saved = getAdminSession(); if (saved) { setKey(saved); load(saved); } }, []);
  function edit(row: Coupon) {
    setEditing(row.id);
    setDraft({ code: row.code, description: row.description || "", descriptionAr: row.descriptionAr || "", discountType: row.discountType, discountValue: row.discountValue, minimumSubtotal: row.minimumSubtotal, maximumDiscount: row.maximumDiscount ?? null, startsAt: row.startsAt ? row.startsAt.slice(0, 16) : "", endsAt: row.endsAt ? row.endsAt.slice(0, 16) : "", maxRedemptions: row.maxRedemptions ?? null, isActive: row.isActive });
    setError(""); setNotice("");
  }
  function reset() { setEditing(null); setDraft(empty); }
  async function save() {
    setBusy(true); setError(""); setNotice("");
    try {
      const payload = { ...draft, code: draft.code.trim().toUpperCase(), startsAt: draft.startsAt ? new Date(draft.startsAt).toISOString() : null, endsAt: draft.endsAt ? new Date(draft.endsAt).toISOString() : null };
      const r = await adminFetch(API + (editing ? "/api/v1/admin/coupons/" + editing : "/api/v1/admin/coupons"), { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json", "X-Admin-Key": key }, body: JSON.stringify(payload) });
      if (!r.ok) { const b = await r.json().catch(() => ({})); throw new Error(b.message || "Unable to save coupon"); }
      setNotice(ar ? "تم حفظ رمز الخصم." : "Coupon saved."); reset(); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setBusy(false); }
  }
  async function remove(row: Coupon) {
    if (!window.confirm(ar ? "حذف رمز الخصم؟" : "Delete this coupon?")) return;
    setBusy(true); setError(""); setNotice("");
    try { const r = await adminFetch(API + "/api/v1/admin/coupons/" + row.id, { method: "DELETE", headers: { "X-Admin-Key": key } }); if (!r.ok) throw new Error("Unable to delete coupon"); setNotice(ar ? "تم حذف الرمز." : "Coupon deleted."); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Delete failed"); }
    finally { setBusy(false); }
  }
  const field = (label: string, keyName: keyof Draft, type = "text") => <label className="block text-xs font-bold">{label}<input type={type} value={String(draft[keyName] ?? "")} onChange={e => setDraft(x => ({ ...x, [keyName]: type === "number" ? (e.target.value === "" ? null : Number(e.target.value)) : e.target.value }))} className="mt-2 h-11 w-full rounded-xl border border-black/10 px-3 text-sm" /></label>;

  return <main className="min-h-screen bg-[#f5f5f2]"><StorefrontHeader /><div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#719b3f]">SPORT STORE / COUPONS</p><h1 className="mt-3 text-4xl font-black">{ar ? "العروض ورموز الخصم" : "Coupons and discounts"}</h1>
    {!ready && !getAdminSession() && <section className="mt-7 max-w-lg rounded-2xl border border-black/10 bg-white p-6"><p className="text-sm text-black/55">{ar ? "أدخل مفتاح الإدارة." : "Enter the admin API key."}</p><input type="password" value={key} onChange={e => setKey(e.target.value)} placeholder="Admin API key" className="mt-4 h-11 w-full rounded-xl border px-3 text-sm" /><button onClick={() => load()} disabled={!key || busy} className="mt-3 h-11 rounded-xl bg-black px-5 text-xs font-bold text-white">{ar ? "دخول" : "Sign in"}</button></section>}
    {ready && <div className="mt-7 grid gap-6 lg:grid-cols-[400px_1fr]">
      <section className="h-fit rounded-2xl border border-black/10 bg-white p-6"><h2 className="font-black">{editing ? (ar ? "تعديل الرمز" : "Edit coupon") : (ar ? "إنشاء رمز خصم" : "Create coupon")}</h2><div className="mt-4 grid gap-3">
        {field(ar ? "رمز الخصم" : "Coupon code", "code")}
        {field(ar ? "الوصف بالإنجليزية" : "Description (English)", "description")}
        {field(ar ? "الوصف بالعربية" : "Description (Arabic)", "descriptionAr")}
        <label className="block text-xs font-bold">{ar ? "نوع الخصم" : "Discount type"}<select value={draft.discountType} onChange={e => setDraft(x => ({ ...x, discountType: e.target.value as Draft["discountType"] }))} className="mt-2 h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-sm"><option value="Percentage">{ar ? "نسبة مئوية" : "Percentage"}</option><option value="Fixed">{ar ? "مبلغ ثابت" : "Fixed amount"}</option></select></label>
        {field(ar ? "قيمة الخصم" : "Discount value", "discountValue", "number")}
        {field(ar ? "الحد الأدنى للطلب" : "Minimum subtotal", "minimumSubtotal", "number")}
        {field(ar ? "أقصى خصم (اختياري)" : "Maximum discount (optional)", "maximumDiscount", "number")}
        {field(ar ? "بداية العرض" : "Starts at", "startsAt", "datetime-local")}
        {field(ar ? "نهاية العرض" : "Ends at", "endsAt", "datetime-local")}
        {field(ar ? "الحد الأقصى للاستخدام" : "Maximum redemptions", "maxRedemptions", "number")}
        <label className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={draft.isActive} onChange={e => setDraft(x => ({ ...x, isActive: e.target.checked }))} />{ar ? "رمز نشط" : "Active coupon"}</label>
      </div><button onClick={save} disabled={busy || !draft.code.trim() || draft.discountValue <= 0} className="mt-5 h-11 w-full rounded-xl bg-black text-xs font-bold text-white">{busy ? "..." : editing ? (ar ? "حفظ التعديلات" : "Save changes") : (ar ? "إنشاء الرمز" : "Create coupon")}</button>{editing && <button onClick={reset} className="mt-2 h-10 w-full rounded-xl border border-black/10 text-xs font-bold">{ar ? "إلغاء" : "Cancel"}</button>}</section>
      <section className="rounded-2xl border border-black/10 bg-white p-6"><div className="flex items-center justify-between"><h2 className="font-black">{ar ? "الرموز الحالية" : "Existing coupons"}</h2><button onClick={() => load()} className="text-xs font-bold underline">{ar ? "تحديث" : "Refresh"}</button></div><div className="mt-4 space-y-3">{rows.map(row => <article key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/10 p-4"><div><b className="text-sm">{row.code}</b><p className="mt-1 text-xs text-black/45">{row.discountType === "Percentage" ? row.discountValue + "%" : row.discountValue.toFixed(2)} · {ar ? "استخدامات" : "Redemptions"}: {row.redemptionCount}{row.maxRedemptions ? "/" + row.maxRedemptions : ""}</p><p className="mt-1 text-[10px] text-black/45">{row.isActive ? (ar ? "نشط" : "Active") : (ar ? "غير نشط" : "Inactive")}</p></div><div className="flex gap-2"><button onClick={() => edit(row)} className="rounded-lg border border-black/10 px-3 py-2 text-xs font-bold">{ar ? "تعديل" : "Edit"}</button><button onClick={() => remove(row)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600">{ar ? "حذف" : "Delete"}</button></div></article>)}</div>{!rows.length && <p className="py-8 text-center text-sm text-black/45">{ar ? "لا توجد رموز خصم." : "No coupons created yet."}</p>}</section>
    </div>}
    {error && <p role="alert" className="mt-5 text-sm text-red-600">{error}</p>}{notice && <p role="status" className="mt-5 text-sm text-green-700">{notice}</p>}
  </div></main>;
}
