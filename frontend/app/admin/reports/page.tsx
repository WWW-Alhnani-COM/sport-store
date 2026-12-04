"use client";

import { useEffect, useState } from "react";
import { StorefrontHeader } from "../../../components/storefront-header";
import { useLanguage } from "../../../components/language-provider";

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");
type Report = {
  totalOrders: number; pendingPaymentOrders: number; paidOrderCount: number; cancelledOrders: number;
  paidRevenue: { currency: string; amount: number }[];
  statusCounts: { status: string; count: number }[];
  dailyPaidRevenue: { date: string; currency: string; orders: number; revenue: number }[];
  lowStock: { id: string; name: string; nameAr?: string | null; sku: string; stockQuantity: number }[];
  topProducts: { productName: string; sku: string; quantity: number; revenue: number }[];
};

export default function AdminReportsPage() {
  const { language } = useLanguage(); const ar = language === "ar";
  const [key, setKey] = useState(""); const [data, setData] = useState<Report | null>(null);
  const [from, setFrom] = useState(""); const [to, setTo] = useState("");
  const [ready, setReady] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState("");

  async function load(k = key) {
    setBusy(true); setError("");
    try {
      const params = new URLSearchParams();
      if (from) params.set("from", new Date(from).toISOString());
      if (to) params.set("to", new Date(to).toISOString());
      const r = await fetch(API + "/api/v1/admin/reports" + (params.size ? "?" + params.toString() : ""), { headers: { "X-Admin-Key": k }, cache: "no-store" });
      if (!r.ok) throw new Error(r.status === 401 ? "Invalid admin key" : "Unable to load reports");
      setData(await r.json()); setReady(true); sessionStorage.setItem("sport-store-admin-key", k);
    } catch (e) { setReady(false); setError(e instanceof Error ? e.message : "Request failed"); }
    finally { setBusy(false); }
  }
  useEffect(() => { const saved = sessionStorage.getItem("sport-store-admin-key"); if (saved) { setKey(saved); load(saved); } }, []);

  const money = (amount: number, currency: string) => new Intl.NumberFormat(ar ? "ar" : "en", { style: "currency", currency }).format(amount);
  const statusLabel = (value: string) => ({ Pending: ar ? "قيد المعالجة" : "Pending", Processing: ar ? "قيد التجهيز" : "Processing", Shipped: ar ? "تم الشحن" : "Shipped", Delivered: ar ? "تم التسليم" : "Delivered", Cancelled: ar ? "ملغي" : "Cancelled" }[value] || value);

  return <main className="min-h-screen bg-[#f5f5f2]"><StorefrontHeader /><div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#719b3f]">SPORT STORE / REPORTS</p><h1 className="mt-3 text-4xl font-black">{ar ? "التقارير والتحليلات" : "Reports & analytics"}</h1>
    {!ready && <section className="mt-7 max-w-lg rounded-2xl border border-black/10 bg-white p-6"><p className="text-sm text-black/55">{ar ? "أدخل مفتاح الإدارة." : "Enter the admin API key."}</p><input type="password" value={key} onChange={e => setKey(e.target.value)} placeholder="Admin API key" className="mt-4 h-11 w-full rounded-xl border px-3 text-sm" /><button onClick={() => load()} disabled={!key || busy} className="mt-3 h-11 rounded-xl bg-black px-5 text-xs font-bold text-white">{ar ? "دخول" : "Sign in"}</button></section>}
    {ready && data && <>
      <section className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[
        [ar ? "إجمالي الطلبات" : "Total orders", data.totalOrders],
        [ar ? "طلبات بانتظار الدفع" : "Pending payment", data.pendingPaymentOrders],
        [ar ? "الطلبات المدفوعة" : "Paid orders", data.paidOrderCount],
        [ar ? "الطلبات الملغاة" : "Cancelled orders", data.cancelledOrders],
      ].map(([label,value]) => <article key={String(label)} className="rounded-2xl border border-black/10 bg-white p-5"><p className="text-xs text-black/45">{label}</p><p className="mt-3 text-3xl font-black">{value}</p></article>)}</section>
      <section className="mt-6 rounded-2xl border border-black/10 bg-white p-6"><div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="font-black">{ar ? "الإيرادات المدفوعة" : "Paid revenue"}</h2><p className="mt-1 text-xs text-black/45">{ar ? "لا تُحتسب الطلبات بانتظار الدفع." : "Pending-payment orders are excluded."}</p></div><div className="flex flex-wrap gap-2"><label className="text-[10px] font-bold">{ar ? "من" : "From"}<input type="datetime-local" value={from} onChange={e => setFrom(e.target.value)} className="mt-1 block h-10 rounded-lg border border-black/10 px-2 text-xs"/></label><label className="text-[10px] font-bold">{ar ? "إلى" : "To"}<input type="datetime-local" value={to} onChange={e => setTo(e.target.value)} className="mt-1 block h-10 rounded-lg border border-black/10 px-2 text-xs"/></label><button onClick={() => load()} disabled={busy} className="h-10 rounded-lg bg-black px-4 text-xs font-bold text-white">{ar ? "تطبيق" : "Apply"}</button></div></div>
        <div className="mt-5 flex flex-wrap gap-3">{data.paidRevenue.length ? data.paidRevenue.map(x => <div key={x.currency} className="rounded-xl bg-[#f5f5f2] px-5 py-4"><p className="text-xs text-black/45">{x.currency}</p><p className="mt-1 text-2xl font-black">{money(x.amount, x.currency)}</p></div>) : <p className="text-sm text-black/45">{ar ? "لا توجد إيرادات مدفوعة ضمن الفترة المحددة." : "No paid revenue in the selected period."}</p>}</div>
      </section>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-black/10 bg-white p-6"><h2 className="font-black">{ar ? "حالات الطلبات" : "Order statuses"}</h2><div className="mt-4 space-y-3">{data.statusCounts.map(x => <div key={x.status} className="flex justify-between border-b border-black/5 pb-3 text-sm"><span>{statusLabel(x.status)}</span><b>{x.count}</b></div>)}</div></section>
        <section className="rounded-2xl border border-black/10 bg-white p-6"><h2 className="font-black">{ar ? "الأكثر مبيعاً (الطلبات المدفوعة)" : "Top products (paid orders)"}</h2><div className="mt-4 space-y-3">{data.topProducts.map(x => <div key={x.sku} className="flex justify-between gap-3 border-b border-black/5 pb-3 text-sm"><div><b>{x.productName}</b><p className="mt-1 text-[10px] text-black/45">{x.sku} · {x.quantity} {ar ? "قطعة" : "units"}</p></div><b>{x.revenue.toFixed(2)}</b></div>)}{!data.topProducts.length && <p className="text-sm text-black/45">{ar ? "لا توجد مبيعات مدفوعة بعد." : "No paid product sales yet."}</p>}</div></section>
      </div>
      <section className="mt-6 rounded-2xl border border-black/10 bg-white p-6"><h2 className="font-black">{ar ? "تنبيهات المخزون المنخفض" : "Low-stock alerts"}</h2><div className="mt-4 grid gap-2 sm:grid-cols-2">{data.lowStock.map(x => <div key={x.id} className="flex items-center justify-between rounded-xl bg-[#f5f5f2] p-3 text-sm"><span>{ar ? x.nameAr || x.name : x.name}<small className="mt-1 block text-[10px] text-black/45">{x.sku}</small></span><b className={x.stockQuantity === 0 ? "text-red-600" : "text-[#9a6b13]"}>{x.stockQuantity}</b></div>)}</div>{!data.lowStock.length && <p className="mt-4 text-sm text-black/45">{ar ? "لا توجد منتجات منخفضة المخزون." : "No low-stock products."}</p>}</section>
    </>}
    {error && <p role="alert" className="mt-5 text-sm text-red-600">{error}</p>}
  </div></main>;
}
