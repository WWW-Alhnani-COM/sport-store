"use client";

import { adminFetch, getAdminSession } from "../../../lib/admin-session";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownLeft, ArrowUpLeft, ArrowUpRight, Bell, Boxes,
  ClipboardList, Clock3, CreditCard, ExternalLink, History, Package,
  Plus, RefreshCw, Settings2, ShieldCheck, ShoppingBag, Users, Wallet
} from "lucide-react";
import { useLanguage } from "../../../components/language-provider";

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");

type Stats = {
  totalProducts: number;
  publishedProducts: number;
  totalOrders: number;
  pendingOrders: number;
  pendingPaymentOrders: number;
  totalCustomers: number;
  revenue: number;
};
type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  status: string;
  paymentStatus: string;
  currency: string;
  total: number;
  createdAt: string;
};
type Audit = {
  id: string;
  actorEmail: string;
  action: string;
  httpMethod: string;
  path: string;
  statusCode: number;
  createdAt: string;
};

function MetricCard({ label, value, detail, icon: Icon, href, accent = false }: {
  label: string; value: string; detail: string; icon: typeof Package; href: string; accent?: boolean;
}) {
  return <Link href={href} className={`group rounded-[22px] border p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lg ${accent ? "border-[#b7f36b] bg-[#b7f36b]" : "border-black/[.07] bg-white hover:border-black/15"}`}>
    <div className="flex items-start justify-between gap-3">
      <span className={`grid h-11 w-11 place-items-center rounded-2xl ${accent ? "bg-black text-[#b7f36b]" : "bg-[#f3f4f0] text-black"}`}><Icon size={19}/></span>
      <span className={`grid h-8 w-8 place-items-center rounded-full transition group-hover:translate-x-[-2px] ${accent ? "bg-black/10" : "bg-black/[.04]"}`}><ArrowUpLeft size={15}/></span>
    </div>
    <p className={`mt-5 text-xs font-semibold ${accent ? "text-black/65" : "text-black/45"}`}>{label}</p>
    <p className="mt-2 text-[clamp(1.7rem,3vw,2.35rem)] font-black tracking-[-.06em] tabular-nums">{value}</p>
    <p className={`mt-2 text-[11px] ${accent ? "text-black/60" : "text-black/40"}`}>{detail}</p>
  </Link>;
}

function StatusPill({ value, ar }: { value: string; ar: boolean }) {
  const normalized = value.toLowerCase();
  const tone = normalized.includes("paid") || normalized.includes("completed") || normalized.includes("delivered")
    ? "bg-emerald-50 text-emerald-700"
    : normalized.includes("cancel") || normalized.includes("failed")
      ? "bg-red-50 text-red-700"
      : "bg-amber-50 text-amber-700";
  const labels: Record<string, [string, string]> = {
    pending: ["قيد الانتظار", "Pending"],
    processing: ["قيد التجهيز", "Processing"],
    shipped: ["تم الشحن", "Shipped"],
    delivered: ["تم التسليم", "Delivered"],
    cancelled: ["ملغي", "Cancelled"],
    paid: ["مدفوع", "Paid"],
    pendingpayment: ["بانتظار الدفع", "Awaiting payment"]
  };
  const label = labels[normalized.replace(/[ _-]/g, "")] || [value, value];
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${tone}`}>{ar ? label[0] : label[1]}</span>;
}

export default function AdminDashboard() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [stats, setStats] = useState<Stats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activity, setActivity] = useState<Audit[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async () => {
    const token = getAdminSession();
    if (!token) return;
    setBusy(true);
    setError("");
    try {
      const headers = { "X-Admin-Key": token };
      const [statsResponse, ordersResponse, activityResponse] = await Promise.all([
        adminFetch(`${API}/api/v1/admin/dashboard`, { headers, cache: "no-store" }),
        adminFetch(`${API}/api/v1/admin/orders`, { headers, cache: "no-store" }),
        adminFetch(`${API}/api/v1/admin/audit-logs?take=8`, { headers, cache: "no-store" })
      ]);
      if (!statsResponse.ok || !ordersResponse.ok || !activityResponse.ok) {
        throw new Error(ar ? "تعذر تحميل بعض بيانات لوحة التحكم. حاول التحديث." : "Some dashboard data could not be loaded. Please refresh.");
      }
      const [nextStats, nextOrders, nextActivity] = await Promise.all([
        statsResponse.json() as Promise<Stats>,
        ordersResponse.json() as Promise<Order[]>,
        activityResponse.json() as Promise<Audit[]>
      ]);
      setStats(nextStats);
      setOrders(nextOrders.slice(0, 6));
      setActivity(nextActivity.slice(0, 7));
      setLastUpdated(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : (ar ? "حدث خطأ أثناء تحميل البيانات." : "Unable to load dashboard data."));
    } finally {
      setBusy(false);
    }
  }, [ar]);

  useEffect(() => { void load(); }, [load]);

  const number = useMemo(() => new Intl.NumberFormat(ar ? "ar" : "en", { maximumFractionDigits: 0 }), [ar]);
  const money = useCallback((amount: number, currency: string) =>
    new Intl.NumberFormat(ar ? "ar-SA" : "en", { style: "currency", currency: currency || "SAR", maximumFractionDigits: 2 }).format(amount), [ar]);
  const date = useCallback((value: string) => new Intl.DateTimeFormat(ar ? "ar" : "en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)), [ar]);
  const publishedRate = stats && stats.totalProducts > 0 ? Math.round((stats.publishedProducts / stats.totalProducts) * 100) : 0;
  const pendingRate = stats && stats.totalOrders > 0 ? Math.min(100, Math.round((stats.pendingOrders / stats.totalOrders) * 100)) : 0;

  const shortcuts = [
    { href: "/admin", icon: Package, title: ar ? "إضافة منتج" : "Add product", description: ar ? "أنشئ منتجاً جديداً وحدّث المخزون" : "Create a product and manage stock" },
    { href: "/admin/operations", icon: ClipboardList, title: ar ? "إدارة الطلبات" : "Manage orders", description: ar ? "راجع الطلبات وحدّث حالتها" : "Review orders and update their status" },
    { href: "/admin/categories", icon: Boxes, title: ar ? "إدارة التصنيفات" : "Manage categories", description: ar ? "نظّم أقسام المتجر" : "Organize your store catalog" },
    { href: "/admin/notifications", icon: Bell, title: ar ? "إرسال إشعار" : "Send notification", description: ar ? "تواصل مع عملاء المتجر" : "Communicate with store customers" }
  ];

  return <main className="min-h-screen bg-[#f5f6f2] px-4 py-6 sm:px-7 sm:py-8 lg:px-9" dir={ar ? "rtl" : "ltr"}>
    <div className="mx-auto max-w-[1480px]">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.22em] text-[#719b3f]">SPORT STORE / CONTROL CENTER</p>
          <h1 className="mt-3 text-3xl font-black tracking-[-.055em] sm:text-[40px]">{ar ? "مركز التحكم" : "Control center"}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-black/45">{ar ? "نظرة تشغيلية موحّدة على أداء المتجر والطلبات والعملاء وآخر التغييرات." : "A unified operational view of store performance, orders, customers and recent changes."}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {lastUpdated && <span className="me-1 text-[10px] text-black/40">{ar ? "آخر تحديث" : "Updated"}: {lastUpdated.toLocaleTimeString(ar ? "ar" : "en", { hour: "2-digit", minute: "2-digit" })}</span>}
          <button onClick={() => void load()} disabled={busy} className="inline-flex h-10 items-center gap-2 rounded-xl border border-black/10 bg-white px-4 text-xs font-bold transition hover:bg-black/[.03] disabled:opacity-50"><RefreshCw size={14} className={busy ? "animate-spin" : ""}/>{ar ? "تحديث البيانات" : "Refresh data"}</button>
        </div>
      </div>

      {error && <div role="alert" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"><span>{error}</span><button onClick={() => void load()} className="font-bold underline">{ar ? "إعادة المحاولة" : "Retry"}</button></div>}

      {!stats ? <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label={ar ? "جارٍ تحميل المؤشرات" : "Loading metrics"}>
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-44 animate-pulse rounded-[22px] border border-black/[.05] bg-white"/> )}
      </section> : <>
        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label={ar ? "إجمالي المبيعات المدفوعة" : "Paid revenue"} value={number.format(stats.revenue)} detail={ar ? "قيمة الطلبات المدفوعة غير الملغاة" : "Paid, non-cancelled orders"} icon={Wallet} href="/admin/operations" accent/>
          <MetricCard label={ar ? "إجمالي الطلبات" : "Total orders"} value={number.format(stats.totalOrders)} detail={ar ? "كل الطلبات المسجلة" : "All recorded orders"} icon={ShoppingBag} href="/admin/operations"/>
          <MetricCard label={ar ? "العملاء" : "Customers"} value={number.format(stats.totalCustomers)} detail={ar ? "حسابات العملاء المسجلة" : "Registered customer accounts"} icon={Users} href="/admin/customers"/>
          <MetricCard label={ar ? "المنتجات" : "Products"} value={number.format(stats.totalProducts)} detail={ar ? `${number.format(stats.publishedProducts)} منتج منشور` : `${number.format(stats.publishedProducts)} published products`} icon={Package} href="/admin"/>
        </section>

        <section className="mt-5 grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
          <div className="rounded-[22px] border border-black/[.07] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div><p className="text-[10px] font-black uppercase tracking-[.18em] text-[#719b3f]">{ar ? "مركز المتابعة" : "OPERATIONS OVERVIEW"}</p><h2 className="mt-2 text-lg font-black">{ar ? "حالة المتجر" : "Store health"}</h2></div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f3f4f0]"><Activity size={18}/></span>
            </div>
            <div className="mt-7 space-y-6">
              <div>
                <div className="mb-2 flex items-center justify-between gap-3 text-xs"><span className="font-bold">{ar ? "المنتجات المنشورة" : "Published products"}</span><b className="tabular-nums">{number.format(stats.publishedProducts)} / {number.format(stats.totalProducts)}</b></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#f0f1ed]"><div className="h-full rounded-full bg-[#9bdc4e] transition-all" style={{ width: `${publishedRate}%` }}/></div>
                <p className="mt-2 text-[10px] text-black/40">{number.format(publishedRate)}% {ar ? "من إجمالي المنتجات" : "of all products"}</p>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between gap-3 text-xs"><span className="font-bold">{ar ? "الطلبات قيد الانتظار" : "Pending orders"}</span><b className="tabular-nums">{number.format(stats.pendingOrders)} / {number.format(stats.totalOrders)}</b></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#f0f1ed]"><div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${pendingRate}%` }}/></div>
                <p className="mt-2 text-[10px] text-black/40">{number.format(stats.pendingPaymentOrders)} {ar ? "طلباً بانتظار الدفع" : "orders awaiting payment"}</p>
              </div>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-3">
              <Link href="/admin/operations" className="rounded-2xl bg-[#f7f8f5] p-4 transition hover:bg-[#eff1eb]"><span className="text-[10px] font-semibold text-black/45">{ar ? "طلبات قيد الانتظار" : "Pending orders"}</span><b className="mt-2 block text-2xl font-black tabular-nums">{number.format(stats.pendingOrders)}</b></Link>
              <Link href="/admin/operations" className="rounded-2xl bg-[#f7f8f5] p-4 transition hover:bg-[#eff1eb]"><span className="text-[10px] font-semibold text-black/45">{ar ? "بانتظار الدفع" : "Awaiting payment"}</span><b className="mt-2 block text-2xl font-black tabular-nums">{number.format(stats.pendingPaymentOrders)}</b></Link>
            </div>
          </div>

          <div className="rounded-[22px] bg-[#11130f] p-5 text-white sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div><p className="text-[10px] font-black uppercase tracking-[.18em] text-[#b7f36b]">{ar ? "إجراءات سريعة" : "QUICK ACTIONS"}</p><h2 className="mt-2 text-lg font-black">{ar ? "ماذا تريد أن تنجز؟" : "What would you like to do?"}</h2></div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-[#b7f36b]"><Plus size={19}/></span>
            </div>
            <div className="mt-5 space-y-2">
              {shortcuts.map(item => { const Icon = item.icon; return <Link key={item.href} href={item.href} className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.045] p-3 transition hover:border-[#b7f36b]/50 hover:bg-white/[.08]">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#b7f36b] text-black"><Icon size={17}/></span>
                <span className="min-w-0 flex-1"><b className="block text-xs">{item.title}</b><span className="mt-1 block truncate text-[10px] text-white/45">{item.description}</span></span>
                <ArrowUpRight size={15} className="text-white/40 transition group-hover:text-[#b7f36b]"/>
              </Link>; })}
            </div>
          </div>
        </section>

        <section className="mt-5 grid gap-4 xl:grid-cols-[1.1fr_.9fr]">
          <div className="overflow-hidden rounded-[22px] border border-black/[.07] bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-black/[.06] px-5 py-5 sm:px-6">
              <div><p className="text-[10px] font-black uppercase tracking-[.18em] text-[#719b3f]">{ar ? "المبيعات" : "COMMERCE"}</p><h2 className="mt-1 text-lg font-black">{ar ? "أحدث الطلبات" : "Recent orders"}</h2></div>
              <Link href="/admin/operations" className="inline-flex items-center gap-1 text-[10px] font-bold text-black/50 hover:text-black">{ar ? "كل الطلبات" : "All orders"} <ExternalLink size={12}/></Link>
            </div>
            <div className="divide-y divide-black/[.05]">
              {orders.map(order => <div key={order.id} className="flex flex-wrap items-center gap-3 px-5 py-4 sm:px-6">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f3f4f0]"><ShoppingBag size={16}/></span>
                <div className="min-w-0 flex-1"><p className="truncate text-xs font-black">{order.orderNumber || order.id}</p><p className="mt-1 truncate text-[10px] text-black/40">{order.customerName} · {date(order.createdAt)}</p></div>
                <div className="text-end"><p className="text-xs font-black tabular-nums">{money(order.total, order.currency)}</p><div className="mt-1"><StatusPill value={order.status} ar={ar}/></div></div>
              </div>)}
              {orders.length === 0 && <p className="px-6 py-10 text-center text-xs text-black/40">{ar ? "لا توجد طلبات حتى الآن." : "No orders yet."}</p>}
            </div>
          </div>

          <div className="overflow-hidden rounded-[22px] border border-black/[.07] bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-black/[.06] px-5 py-5 sm:px-6">
              <div><p className="text-[10px] font-black uppercase tracking-[.18em] text-[#719b3f]">{ar ? "الشفافية" : "AUDIT TRAIL"}</p><h2 className="mt-1 text-lg font-black">{ar ? "آخر نشاط إداري" : "Recent admin activity"}</h2></div>
              <Link href="/admin/audit-logs" className="inline-flex items-center gap-1 text-[10px] font-bold text-black/50 hover:text-black">{ar ? "السجل الكامل" : "Full log"} <ExternalLink size={12}/></Link>
            </div>
            <div className="px-5 py-2 sm:px-6">
              {activity.map((item, index) => <div key={item.id} className="flex gap-3 py-3">
                <div className="flex flex-col items-center"><span className={`grid h-8 w-8 place-items-center rounded-full ${item.statusCode >= 400 ? "bg-red-50 text-red-600" : "bg-[#f1f5e9] text-[#628c32]"}`}><ShieldCheck size={14}/></span>{index !== activity.length - 1 && <span className="mt-1 min-h-4 w-px flex-1 bg-black/10"/>}</div>
                <div className="min-w-0 flex-1 pb-1"><div className="flex flex-wrap items-center gap-2"><b className="text-[11px]">{item.action}</b><span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${item.statusCode >= 400 ? "bg-red-50 text-red-600" : "bg-black/[.05] text-black/45"}`}>{item.statusCode}</span></div><p className="mt-1 truncate text-[10px] text-black/45">{item.actorEmail} · {item.httpMethod} {item.path}</p><p className="mt-1 text-[9px] text-black/35">{date(item.createdAt)}</p></div>
              </div>)}
              {activity.length === 0 && <p className="py-9 text-center text-xs text-black/40">{ar ? "لا توجد عمليات مسجلة بعد." : "No recorded activity yet."}</p>}
            </div>
          </div>
        </section>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[.06] bg-white px-5 py-4">
          <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f3f4f0]"><Settings2 size={16}/></span><div><p className="text-xs font-bold">{ar ? "إعدادات المتجر" : "Store configuration"}</p><p className="mt-1 text-[10px] text-black/40">{ar ? "الهوية والمحتوى وإعدادات التشغيل" : "Brand identity, content and operational settings"}</p></div></div>
          <Link href="/admin/settings" className="inline-flex h-9 items-center gap-2 rounded-xl bg-black px-4 text-[10px] font-bold text-white">{ar ? "فتح الإعدادات" : "Open settings"} <ArrowDownLeft size={13}/></Link>
        </div>
      </>}
    </div>
  </main>;
}
