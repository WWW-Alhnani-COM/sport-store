"use client";

import { adminFetch, getAdminSession } from "../../../lib/admin-session";
import { useEffect, useState } from "react";
import { StorefrontHeader } from "../../../components/storefront-header";
import { useLanguage } from "../../../components/language-provider";
import { ImageUploader } from "../../../components/admin/image-uploader";

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");
type Settings = { storeName: string; storeNameAr?: string | null; logoUrl?: string | null; heroImageUrl?: string | null; supportEmail?: string | null; supportPhone?: string | null; whatsAppNumber?: string | null; defaultCurrency: string; defaultShippingFee: number; freeShippingThreshold?: number | null; shippingNotice?: string | null; shippingNoticeAr?: string | null };
const empty: Settings = { storeName: "SPORT STORE", storeNameAr: "سبورت ستور", logoUrl: "", heroImageUrl: "", supportEmail: "", supportPhone: "", whatsAppNumber: "", defaultCurrency: "USD", defaultShippingFee: 0, freeShippingThreshold: null, shippingNotice: "", shippingNoticeAr: "" };

export default function AdminSettingsPage() {
  const { language } = useLanguage(); const ar = language === "ar";
  const [key, setKey] = useState(""); const [settings, setSettings] = useState<Settings>(empty);
  const [ready, setReady] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  async function load(k = key) {
    setBusy(true); setError("");
    try { const r = await adminFetch(API + "/api/v1/admin/settings", { headers: { "X-Admin-Key": k }, cache: "no-store" }); if (!r.ok) throw new Error(r.status === 401 ? "Invalid admin key" : "Unable to load settings"); setSettings({ ...empty, ...await r.json() }); setReady(true); sessionStorage.setItem("sport-store-admin-key", k); }
    catch (e) { setReady(false); setError(e instanceof Error ? e.message : "Request failed"); }
    finally { setBusy(false); }
  }
  useEffect(() => { const saved = getAdminSession(); if (saved) { setKey(saved); load(saved); } }, []);
  function change<K extends keyof Settings>(field: K, value: Settings[K]) { setSettings(s => ({ ...s, [field]: value })); }
  async function save() {
    setBusy(true); setError(""); setNotice("");
    try { const r = await adminFetch(API + "/api/v1/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json", "X-Admin-Key": key }, body: JSON.stringify({ ...settings, freeShippingThreshold: settings.freeShippingThreshold === null || settings.freeShippingThreshold === undefined ? null : Number(settings.freeShippingThreshold) }) }); if (!r.ok) { const b = await r.json().catch(() => ({})); throw new Error(b.message || "Unable to save settings"); } setNotice(ar ? "تم حفظ إعدادات المتجر." : "Store settings saved."); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setBusy(false); }
  }
  const field = (label: string, keyName: keyof Settings, type = "text") => <label className="block text-xs font-bold">{label}<input type={type} value={String(settings[keyName] ?? "")} onChange={e => change(keyName, type === "number" ? (e.target.value === "" ? null : Number(e.target.value)) as Settings[keyof Settings] : e.target.value as Settings[keyof Settings])} className="mt-2 h-11 w-full rounded-xl border border-black/10 px-3 text-sm" /></label>;

  return <main className="min-h-screen bg-[#f5f5f2]"><StorefrontHeader /><div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#719b3f]">SPORT STORE / SETTINGS</p><h1 className="mt-3 text-4xl font-black">{ar ? "إعدادات المتجر" : "Store settings"}</h1>
    {!ready && !getAdminSession() && <section className="mt-7 max-w-lg rounded-2xl border border-black/10 bg-white p-6"><p className="text-sm text-black/55">{ar ? "أدخل مفتاح الإدارة." : "Enter the admin API key."}</p><input type="password" value={key} onChange={e => setKey(e.target.value)} placeholder="Admin API key" className="mt-4 h-11 w-full rounded-xl border px-3 text-sm" /><button onClick={() => load()} disabled={!key || busy} className="mt-3 h-11 rounded-xl bg-black px-5 text-xs font-bold text-white">{ar ? "دخول" : "Sign in"}</button></section>}
    {ready && <section className="mt-7 rounded-2xl border border-black/10 bg-white p-6 sm:p-8"><h2 className="text-lg font-black">{ar ? "هوية المتجر والتواصل" : "Store identity and contact"}</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">
      {field(ar ? "اسم المتجر بالإنجليزية" : "Store name", "storeName")}
      {field(ar ? "اسم المتجر بالعربية" : "Arabic store name", "storeNameAr")}
      <ImageUploader label={ar ? "شعار المتجر" : "Store logo"} folder="store" value={settings.logoUrl || ""} onChange={v => change("logoUrl", String(v))} />
      <ImageUploader label={ar ? "صورة بطاقة Performance / 001 (PNG أو WebP شفافة)" : "Performance / 001 hero image (transparent PNG or WebP)"} folder="store" value={settings.heroImageUrl || ""} onChange={v => change("heroImageUrl", String(v))} transparentOnly />
      {field("Support email", "supportEmail", "email")}
      {field(ar ? "هاتف الدعم" : "Support phone", "supportPhone", "tel")}
      {field("WhatsApp", "whatsAppNumber", "tel")}
    </div><div className="my-8 border-t border-black/10"/><h2 className="text-lg font-black">{ar ? "العملة والشحن" : "Currency and shipping"}</h2><div className="mt-5 grid gap-4 sm:grid-cols-3">
      {field(ar ? "العملة الافتراضية" : "Default currency", "defaultCurrency")}
      {field(ar ? "رسوم الشحن" : "Default shipping fee", "defaultShippingFee", "number")}
      {field(ar ? "حد الشحن المجاني (اختياري)" : "Free shipping threshold (optional)", "freeShippingThreshold", "number")}
    </div><div className="mt-4 grid gap-4 sm:grid-cols-2">
      <label className="block text-xs font-bold">{ar ? "ملاحظة الشحن بالإنجليزية" : "Shipping notice (English)"}<textarea value={settings.shippingNotice || ""} onChange={e => change("shippingNotice", e.target.value)} rows={3} className="mt-2 w-full rounded-xl border border-black/10 p-3 text-sm"/></label>
      <label className="block text-xs font-bold">{ar ? "ملاحظة الشحن بالعربية" : "Shipping notice (Arabic)"}<textarea value={settings.shippingNoticeAr || ""} onChange={e => change("shippingNoticeAr", e.target.value)} rows={3} className="mt-2 w-full rounded-xl border border-black/10 p-3 text-sm"/></label>
    </div><p className="mt-4 text-xs leading-6 text-black/45">{ar ? "يتم تطبيق رسوم الشحن على الطلبات بعملة المتجر الافتراضية. إذا اختلفت عملة المنتجات عن العملة الافتراضية، لن يتم قبول رسوم شحن غير متوافقة." : "Shipping fees are applied in the store's default currency. Orders with a different product currency cannot use a non-zero shipping fee."}</p>
    <button onClick={save} disabled={busy || !settings.storeName.trim() || settings.defaultCurrency.length !== 3 || settings.defaultShippingFee < 0} className="mt-7 h-12 w-full rounded-xl bg-black text-sm font-bold text-white disabled:opacity-40">{busy ? "..." : ar ? "حفظ الإعدادات" : "Save settings"}</button></section>}
    {error && <p role="alert" className="mt-5 text-sm text-red-600">{error}</p>}{notice && <p role="status" className="mt-5 text-sm text-green-700">{notice}</p>}
  </div></main>;
}
