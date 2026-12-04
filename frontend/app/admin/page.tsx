"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "../../components/language-provider";
import { StorefrontHeader } from "../../components/storefront-header";
import { Check, ImagePlus, LockKeyhole, Pencil, Plus, RefreshCw, Search, Trash2, X } from "lucide-react";

type Category = { id: string; name: string; nameAr?: string | null; slug: string; isActive: boolean };
type Product = {
  id: string; name: string; nameAr?: string | null; slug: string; sku: string;
  description: string; descriptionAr?: string | null; imageUrl?: string | null;
  basePrice: number; currency: string; stockQuantity: number; isFeatured: boolean;
  isPublished: boolean; categoryId?: string | null; categoryName?: string | null; galleryImageUrls?: string[]; variants?: { name: string; nameAr?: string | null; sku: string; price: number; stockQuantity: number; isActive: boolean }[];
};
type Draft = Omit<Product, "id" | "categoryName"> & { galleryImageUrlsText: string; variantsText: string };
const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");
const emptyDraft: Draft = { name: "", nameAr: "", slug: "", sku: "", description: "", descriptionAr: "", imageUrl: "", basePrice: 0, currency: "USD", stockQuantity: 0, isFeatured: false, isPublished: false, categoryId: "", galleryImageUrlsText: "", variantsText: "" };

export default function AdminProductsPage() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [key, setKey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editing, setEditing] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const headers = useMemo(() => ({ "Content-Type": "application/json", "X-Admin-Key": key }), [key]);
  async function load() {
    setBusy(true); setError("");
    try {
      const [p, c] = await Promise.all([
        fetch(`${API}/api/v1/admin/products`, { headers: { "X-Admin-Key": key }, cache: "no-store" }),
        fetch(`${API}/api/v1/admin/categories`, { headers: { "X-Admin-Key": key }, cache: "no-store" }),
      ]);
      if (p.status === 401 || c.status === 401) throw new Error(ar ? "مفتاح الإدارة غير صحيح." : "Invalid admin key.");
      if (!p.ok || !c.ok) throw new Error(ar ? "تعذر الوصول إلى الإدارة. تحقق من إعداد مفتاح API." : "Admin API unavailable. Check the API key configuration.");
      setProducts(await p.json()); setCategories(await c.json()); setAuthenticated(true);
      sessionStorage.setItem("sport-store-admin-key", key);
    } catch (e) { setAuthenticated(false); setError(e instanceof Error ? e.message : "Request failed"); }
    finally { setBusy(false); }
  }
  useEffect(() => { const saved = sessionStorage.getItem("sport-store-admin-key"); if (saved) setKey(saved); }, []);
  useEffect(() => { if (key && !authenticated) { /* explicit sign-in button prevents silent requests */ } }, [key, authenticated]);

  function startEdit(product: Product) {
    setEditing(product.id);
    setDraft({ name: product.name, nameAr: product.nameAr || "", slug: product.slug, sku: product.sku,
      description: product.description, descriptionAr: product.descriptionAr || "", imageUrl: product.imageUrl || "",
      basePrice: product.basePrice, currency: product.currency, stockQuantity: product.stockQuantity,
      isFeatured: product.isFeatured, isPublished: product.isPublished, categoryId: product.categoryId || "", galleryImageUrlsText: (product.galleryImageUrls || []).join("\n"), variantsText: (product.variants || []).map(v => [v.name, v.nameAr || "", v.sku, v.price, v.stockQuantity].join(" | ")).join("\n") });
    setError(""); setNotice("");
  }
  function startNew() { setEditing(null); setDraft(emptyDraft); setError(""); setNotice(""); }
  function change<K extends keyof Draft>(field: K, value: Draft[K]) { setDraft(current => ({ ...current, [field]: value })); }
  async function save() {
    setBusy(true); setError(""); setNotice("");
    try {
      const url = editing ? `${API}/api/v1/admin/products/${editing}` : `${API}/api/v1/admin/products`;
      const response = await fetch(url, { method: editing ? "PUT" : "POST", headers, body: JSON.stringify({ ...draft, categoryId: draft.categoryId || null, galleryImageUrls: draft.galleryImageUrlsText.split("\n").map(x => x.trim()).filter(Boolean), variants: draft.variantsText.split("\n").map(line => line.split("|").map(x => x.trim())).filter(parts => parts.length >= 5 && parts[0] && parts[2]).map(parts => ({ name: parts[0], nameAr: parts[1] || null, sku: parts[2], price: Number(parts[3]), stockQuantity: Number(parts[4]), isActive: true })) }) });
      if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.message || (ar ? "تعذر حفظ المنتج." : "Could not save product.")); }
      setNotice(ar ? "تم حفظ المنتج." : "Product saved."); startNew(); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setBusy(false); }
  }
  async function remove(product: Product) {
    if (!window.confirm(ar ? `حذف المنتج «${product.nameAr || product.name}» نهائياً؟` : `Permanently delete “${product.name}”?`)) return;
    setBusy(true); setError("");
    try {
      const response = await fetch(`${API}/api/v1/admin/products/${product.id}`, { method: "DELETE", headers });
      if (!response.ok) throw new Error(ar ? "تعذر حذف المنتج." : "Could not delete product.");
      setProducts(current => current.filter(x => x.id !== product.id));
      if (editing === product.id) startNew();
    } catch (e) { setError(e instanceof Error ? e.message : "Delete failed"); }
    finally { setBusy(false); }
  }
  const filtered = products.filter(p => [p.name, p.nameAr, p.sku].some(v => (v || "").toLowerCase().includes(query.toLowerCase())));

  return <main className="min-h-screen bg-[#f5f5f2] text-[#101010]"><StorefrontHeader /><div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[10px] font-black uppercase tracking-[.22em] text-[#719b3f]">SPORT STORE / ADMIN</p><h1 className="mt-3 text-4xl font-black tracking-[-.07em]">{ar ? "إدارة المنتجات" : "Product management"}</h1><p className="mt-2 text-sm text-black/50">{ar ? "إضافة المنتجات وتحديث الأسعار والمخزون وحالة النشر." : "Create products and manage pricing, inventory and publishing."}</p></div>{authenticated && <button onClick={startNew} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#101010] px-5 text-xs font-bold text-white"><Plus size={16}/>{ar ? "منتج جديد" : "New product"}</button>}</div>
    {!authenticated ? <section className="mx-auto mt-12 max-w-lg rounded-3xl border border-black/10 bg-white p-7 shadow-sm"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#b7f36b]"><LockKeyhole size={21}/></div><h2 className="mt-5 text-xl font-black">{ar ? "دخول الإدارة" : "Admin access"}</h2><p className="mt-2 text-sm leading-6 text-black/55">{ar ? "أدخل مفتاح الإدارة الذي تم ضبطه في متغير Admin__ApiKey بخدمة API على Render." : "Enter the key configured as Admin__ApiKey in the API service on Render."}</p><input type="password" value={key} onChange={e=>setKey(e.target.value)} placeholder={ar ? "مفتاح الإدارة" : "Admin API key"} className="mt-5 h-12 w-full rounded-xl border border-black/10 px-4 text-sm outline-none focus:border-[#719b3f]"/><button disabled={!key || busy} onClick={load} className="mt-3 h-12 w-full rounded-xl bg-[#101010] text-sm font-bold text-white disabled:opacity-40">{busy ? (ar ? "جارٍ التحقق..." : "Checking...") : (ar ? "دخول" : "Sign in")}</button></section>
    : <div className="mt-9 grid gap-7 xl:grid-cols-[minmax(0,1fr)_420px]"><section className="min-w-0 rounded-3xl border border-black/10 bg-white p-5 sm:p-7"><div className="flex flex-col gap-3 sm:flex-row"><label className="flex h-11 flex-1 items-center gap-2 rounded-xl bg-[#f5f5f2] px-3"><Search size={16} className="text-black/40"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={ar ? "بحث بالاسم أو SKU" : "Search name or SKU"} className="w-full bg-transparent text-sm outline-none"/></label><button onClick={load} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-black/10 px-4 text-xs font-bold"><RefreshCw size={14}/>{ar ? "تحديث" : "Refresh"}</button></div><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="border-b border-black/10 text-[10px] uppercase tracking-wider text-black/45"><tr><th className="py-3">{ar ? "المنتج" : "Product"}</th><th>{ar ? "السعر" : "Price"}</th><th>{ar ? "المخزون" : "Stock"}</th><th>{ar ? "الحالة" : "Status"}</th><th className="text-right">{ar ? "إجراءات" : "Actions"}</th></tr></thead><tbody>{filtered.map(p=><tr key={p.id} className="border-b border-black/5"><td className="py-4"><div className="font-bold">{ar ? p.nameAr || p.name : p.name}</div><div className="mt-1 text-[10px] text-black/40">{p.sku} · {p.categoryName || "—"}</div></td><td className="font-semibold">{p.basePrice.toFixed(2)} {p.currency}</td><td>{p.stockQuantity}</td><td><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${p.isPublished ? "bg-[#b7f36b]/40" : "bg-black/5"}`}>{p.isPublished ? (ar ? "منشور" : "Published") : (ar ? "مسودة" : "Draft")}</span></td><td><div className="flex justify-end gap-2"><button onClick={()=>startEdit(p)} aria-label="Edit" className="rounded-lg border border-black/10 p-2"><Pencil size={14}/></button><button onClick={()=>remove(p)} aria-label="Delete" className="rounded-lg border border-red-200 p-2 text-red-600"><Trash2 size={14}/></button></div></td></tr>)}</tbody></table>{filtered.length===0 && <p className="py-12 text-center text-sm text-black/45">{ar ? "لا توجد منتجات." : "No products found."}</p>}</div></section>
    <section className="rounded-3xl border border-black/10 bg-white p-5 sm:p-7"><div className="flex items-center justify-between"><h2 className="text-lg font-black">{editing ? (ar ? "تعديل المنتج" : "Edit product") : (ar ? "إضافة منتج" : "Add product")}</h2>{editing && <button onClick={startNew} className="rounded-lg p-2"><X size={17}/></button>}</div><div className="mt-5 grid gap-3"><Field label={ar ? "الاسم بالإنجليزية *" : "Name (English) *"} value={draft.name} onChange={v=>change("name",v)}/><Field label={ar ? "الاسم بالعربية" : "Name (Arabic)"} value={draft.nameAr || ""} onChange={v=>change("nameAr",v)}/><Field label="Slug *" value={draft.slug} onChange={v=>change("slug",v)}/><Field label="SKU *" value={draft.sku} onChange={v=>change("sku",v)}/><Field label={ar ? "الوصف بالإنجليزية *" : "Description (English) *"} value={draft.description} onChange={v=>change("description",v)} area/><Field label={ar ? "الوصف بالعربية" : "Description (Arabic)"} value={draft.descriptionAr || ""} onChange={v=>change("descriptionAr",v)} area/><Field label={ar ? "رابط الصورة" : "Image URL"} value={draft.imageUrl || ""} onChange={v=>change("imageUrl",v)} /><Field label={ar ? "روابط صور إضافية (رابط لكل سطر)" : "Additional gallery image URLs (one per line)"} value={draft.galleryImageUrlsText} onChange={v=>change("galleryImageUrlsText",v)} area /><Field label={ar ? "المتغيرات (الاسم | الاسم العربي | SKU | السعر | المخزون) — متغير لكل سطر" : "Variants (Name | Arabic name | SKU | Price | Stock) — one per line"} value={draft.variantsText} onChange={v=>change("variantsText",v)} area /><div className="grid grid-cols-2 gap-3"><Field label={ar ? "السعر" : "Price"} type="number" value={String(draft.basePrice)} onChange={v=>change("basePrice",Number(v))}/><Field label={ar ? "العملة" : "Currency"} value={draft.currency} onChange={v=>change("currency",v.toUpperCase())}/><Field label={ar ? "الكمية" : "Stock"} type="number" value={String(draft.stockQuantity)} onChange={v=>change("stockQuantity",Number(v))}/><label className="text-xs font-bold">{ar ? "التصنيف" : "Category"}<select value={draft.categoryId || ""} onChange={e=>change("categoryId",e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-sm"><option value="">{ar ? "بدون تصنيف" : "Uncategorized"}</option>{categories.map(c=><option key={c.id} value={c.id}>{ar ? c.nameAr || c.name : c.name}</option>)}</select></label></div><div className="flex flex-wrap gap-4 py-2"><Toggle checked={draft.isFeatured} onChange={v=>change("isFeatured",v)} label={ar ? "منتج مميز" : "Featured"}/><Toggle checked={draft.isPublished} onChange={v=>change("isPublished",v)} label={ar ? "نشر المنتج" : "Published"}/></div><button disabled={busy} onClick={save} className="mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#101010] text-sm font-bold text-white disabled:opacity-40"><Check size={16}/>{busy ? (ar ? "جارٍ الحفظ..." : "Saving...") : (ar ? "حفظ المنتج" : "Save product")}</button></div></section></div>}
    {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-white p-4 text-sm text-red-700">{error}</p>}{notice && <p role="status" className="mt-5 rounded-xl bg-[#b7f36b]/30 p-4 text-sm font-bold">{notice}</p>}
    <p className="mt-8 text-[11px] leading-6 text-black/45">{ar ? "الأمان: لا تُفعّل واجهة الإدارة قبل تعيين مفتاح عشوائي طويل (32 حرفاً على الأقل) في إعدادات خدمة API." : "Security: do not enable admin access until a long random key (at least 32 characters) is configured on the API service."}</p>
  </div></main>;
}

function Field({ label, value, onChange, type = "text", area = false }: { label: string; value: string; onChange: (value: string) => void; type?: string; area?: boolean }) {
  return <label className="block text-xs font-bold">{label}{area ? <textarea value={value} onChange={e=>onChange(e.target.value)} rows={3} className="mt-2 w-full rounded-xl border border-black/10 p-3 text-sm font-normal outline-none focus:border-[#719b3f]"/> : <input type={type} value={value} onChange={e=>onChange(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-black/10 px-3 text-sm font-normal outline-none focus:border-[#719b3f]"/>}</label>;
}
function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return <label className="inline-flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)} className="h-4 w-4 accent-[#719b3f]"/>{label}</label>;
}
