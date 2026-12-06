"use client";

import { adminFetch, getAdminSession } from "../../../lib/admin-session";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { ElementType } from "react";
import { useLanguage } from "../../../components/language-provider";
import {
  Activity, ArrowUpLeft, ArrowUpRight, Bell, Boxes, ChartNoAxesCombined,
  ClipboardList, FileText, Image, Package, RefreshCw, Settings, ShieldCheck, ShoppingBag,
  Tags, TicketPercent, Users, Wallet, AlertCircle, CheckCircle2, Clock3
} from "lucide-react";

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

function MetricCard({
  label, value, detail, icon: Icon, href, accent = false,
}: {
  label: string; value: string | number; detail: string; icon: ElementType; href: string; accent?: boolean;
}) {
  return (
    <Link href={href} className={`group relative overflow-hidden rounded-2xl border p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lg ${accent ? "border-[#b7f36b] bg-[#b7f36b]" : "border-black/[.07] bg-white"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent ? "bg-black text-[#b7f36b]" : "bg-[#f4f4f1] text-black"}`}><Icon size={19}/></div>
        <span className={`rounded-full p-2 transition group-hover:translate-x-[-2px] ${accent ? "bg-black/10" : "bg-black/[.04]"}`}><ArrowUpRight size={15}/></span>
      </div>
      <p className={`mt-6 text-xs font-semibold ${accent ? "text-black/65" : "text-black/45"}`}>{label}</p>
      <p className="mt-2 text-[clamp(1.8rem,3vw,2.35rem)] font-black leading-none tracking-[-.06em] tabular-nums">{value}</p>
      <p className={`mt-3 text-[10px] font-medium ${accent ? "text-black/55" : "text-black/40"}`}>{detail}</p>
    </Link>
  );
}

const shortcuts = [
  { href: "/admin", label: "Products", labelAr: "المنتجات", description: "Create and update catalog items", descriptionAr: "إنشاء المنتجات وتحديث بياناتها", icon: Package },
  { href: "/admin/operations", label: "Orders & inventory", labelAr: "الطلبات والمخزون", description: "Process orders and stock movements", descriptionAr: "معالجة الطلبات وحركات المخزون", icon: ClipboardList },
  { href: "/admin/categories", label: "Categories", labelAr: "التصنيفات", description: "Organize the store catalog", descriptionAr: "تنظيم أقسام المتجر", icon: Tags },
  { href: "/admin/customers", label: "Customers", labelAr: "العملاء", description: "Review customer accounts", descriptionAr: "مراجعة حسابات العملاء", icon: Users },
  { href: "/admin/coupons", label: "Discounts", labelAr: "الخصومات", description: "Manage promotional codes", descriptionAr: "إدارة رموز العروض والخصومات", icon: TicketPercent },
  { href: "/admin/banners", label: "Storefront banners", labelAr: "بنرات المتجر", description: "Control homepage campaigns", descriptionAr: "التحكم في حملات الواجهة الرئيسية", icon: Image },
  { href: "/admin/content", label: "Pages & content", labelAr: "الصفحات والمحتوى", description: "Edit customer-facing pages", descriptionAr: "تحديث صفحات ومحتوى المتجر", icon: FileText },
  { href: "/admin/settings", label: "Store settings", labelAr: "إعدادات المتجر", description: "Configure store information", descriptionAr: "ضبط بيانات وإعدادات المتجر", icon: Settings },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { language } = useLanguage();
  const ar = language === "ar";

  const load = useCallback(async () => {
    if (!getAdminSession()) return;
    setBusy(true);
    setError("");
    try {
      const response = await adminFetch(API + "/api/v1/admin/dashboard", { cache: "no-store" });
      if (!response.ok) throw new Error(response.status === 401 ? "Admin session expired. Sign in again." : "Unable to load dashboard data.");
      const data = await response.json() as Stats;
      setStats(data);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const number = (value: number) => new Intl.NumberFormat(ar ? "ar" : "en", { maximumFractionDigits: 0 }).format(value || 0);
  const money = (value: number) => new Intl.NumberFormat(ar ? "ar" : "en", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value || 0);
  const publishedRate = stats && stats.totalProducts > 0 ? Math.min(100, Math.round((stats.publishedProducts / stats.totalProducts) * 100)) : 0;
  const pendingRate = stats && stats.totalOrders > 0 ? Math.min(100, Math.round((stats.pendingOrders / stats.totalOrders) * 100)) : 0;

  return (
    <main className="min-h-screen bg-[#f4f4f1] px-4 py-7 sm:px-7 sm:py-9 xl:px-10">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.22em] text-[#719b3f]">
              <span className="h-2 w-2 rounded-full bg-[#b7f36b] ring-4 ring-[#b7f36b]/20"/> SPORT STORE <span className="text-black/25">/</span> OVERVIEW
            </div>
            <h1 className="mt-3 text-3xl font-black tracking-[-.06em] sm:text-4xl">{ar ? "نظرة عامة على المتجر" : "Store overview"}</h1>
            <p className="mt-2 text-sm text-black/45">{ar ? "مركز موحّد لمتابعة أداء المتجر وإدارة عملياته اليومية." : "Your command center for store performance and daily operations."}</p>
          </div>
          <div className="flex items-center gap-3">
            {lastUpdated && <span className="hidden text-[10px] text-black/40 sm:block">{ar ? "آخر تحديث" : "Updated"} · {lastUpdated.toLocaleTimeString(ar ? "ar" : "en", { hour: "2-digit", minute: "2-digit" })}</span>}
            <button onClick={() => void load()} disabled={busy} className="inline-flex h-11 items-center gap-2 rounded-xl border border-black/10 bg-white px-4 text-xs font-bold transition hover:border-black/25 disabled:opacity-50">
              <RefreshCw size={14} className={busy ? "animate-spin" : ""}/>{ar ? "تحديث البيانات" : "Refresh data"}
            </button>
          </div>
        </div>

        {error && <div role="alert" className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-white p-4 text-sm text-red-700"><AlertCircle size={18} className="mt-0.5 shrink-0"/><div><p className="font-bold">{ar ? "تعذر تحديث لوحة التحكم" : "Dashboard update failed"}</p><p className="mt-1 text-xs">{error}</p></div></div>}

        {!stats && busy && <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map(n => <div key={n} className="h-40 animate-pulse rounded-2xl border border-black/[.05] bg-white"/> )}</div>}

        {stats && <>
          <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label={ar ? "إجمالي المنتجات" : "Total products"} value={number(stats.totalProducts)} detail={ar ? "جميع المنتجات في الكتالوج" : "Items in your catalog"} icon={ShoppingBag} href="/admin" accent/>
            <MetricCard label={ar ? "إجمالي الطلبات" : "Total orders"} value={number(stats.totalOrders)} detail={ar ? "كل الطلبات المسجلة" : "All recorded orders"} icon={Boxes} href="/admin/operations"/>
            <MetricCard label={ar ? "إجمالي العملاء" : "Total customers"} value={number(stats.totalCustomers)} detail={ar ? "حسابات العملاء المسجلة" : "Registered customer accounts"} icon={Users} href="/admin/customers"/>
            <MetricCard label={ar ? "الإيرادات المدفوعة" : "Paid revenue"} value={money(stats.revenue)} detail={ar ? "قيمة الإيرادات المسجلة" : "Recorded paid revenue"} icon={Wallet} href="/admin/operations"/>
          </section>

          <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,.85fr)]">
            <div className="rounded-2xl border border-black/[.07] bg-white p-5 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div><p className="text-[10px] font-black uppercase tracking-[.18em] text-[#719b3f]">{ar ? "مؤشرات التشغيل" : "OPERATIONS SNAPSHOT"}</p><h2 className="mt-2 text-xl font-black tracking-tight">{ar ? "حالة المتجر" : "Store health"}</h2></div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f4f4f1]"><ChartNoAxesCombined size={19}/></span>
              </div>
              <div className="mt-7 grid gap-7 sm:grid-cols-2">
                <div>
                  <div className="flex items-end justify-between gap-3"><div><p className="text-xs font-semibold text-black/45">{ar ? "المنتجات المنشورة" : "Published products"}</p><p className="mt-2 text-3xl font-black tabular-nums">{number(stats.publishedProducts)}<span className="ms-2 text-sm font-semibold text-black/35">/ {number(stats.totalProducts)}</span></p></div><span className="text-sm font-black text-[#638c32]">{publishedRate}%</span></div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#f0f0ec]"><div className="h-full rounded-full bg-[#b7f36b] transition-all" style={{width: publishedRate + "%"}}/></div>
                  <p className="mt-2 text-[10px] text-black/40">{ar ? "نسبة المنتجات المنشورة من إجمالي الكتالوج" : "Share of catalog currently published"}</p>
                </div>
                <div>
                  <div className="flex items-end justify-between gap-3"><div><p className="text-xs font-semibold text-black/45">{ar ? "الطلبات قيد المعالجة" : "Pending orders"}</p><p className="mt-2 text-3xl font-black tabular-nums">{number(stats.pendingOrders)}<span className="ms-2 text-sm font-semibold text-black/35">/ {number(stats.totalOrders)}</span></p></div><span className="text-sm font-black text-[#638c32]">{pendingRate}%</span></div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#f0f0ec]"><div className="h-full rounded-full bg-black transition-all" style={{width: pendingRate + "%"}}/></div>
                  <p className="mt-2 text-[10px] text-black/40">{ar ? "نسبة الطلبات التي تحتاج إلى متابعة" : "Share of orders requiring attention"}</p>
                </div>
              </div>
              <div className="mt-7 grid gap-3 border-t border-black/[.06] pt-5 sm:grid-cols-2">
                <Link href="/admin" className="flex items-center justify-between rounded-xl bg-[#f7f7f4] p-4 transition hover:bg-[#eff5e8]"><span className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white"><CheckCircle2 size={17}/></span><span><b className="block text-xs">{ar ? "منتجات منشورة" : "Published"}</b><small className="mt-1 block text-[10px] text-black/40">{ar ? "إدارة ظهور المنتجات" : "Manage product visibility"}</small></span></span><ArrowUpLeft size={15}/></Link>
                <Link href="/admin/operations" className="flex items-center justify-between rounded-xl bg-[#f7f7f4] p-4 transition hover:bg-[#eff5e8]"><span className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white"><Clock3 size={17}/></span><span><b className="block text-xs">{ar ? "طلبات بانتظار الدفع" : "Awaiting payment"}</b><small className="mt-1 block text-[10px] text-black/40">{number(stats.pendingPaymentOrders)} {ar ? "طلب" : "orders"}</small></span></span><ArrowUpLeft size={15}/></Link>
              </div>
            </div>

            <aside className="rounded-2xl bg-[#101010] p-5 text-white sm:p-7">
              <div className="flex items-center justify-between"><p className="text-[10px] font-black uppercase tracking-[.18em] text-[#b7f36b]">{ar ? "يتطلب انتباهك" : "NEEDS ATTENTION"}</p><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10"><Activity size={17} className="text-[#b7f36b]"/></span></div>
              <h2 className="mt-5 text-2xl font-black tracking-tight">{ar ? "متابعة العمليات" : "Keep operations moving"}</h2>
              <p className="mt-2 text-xs leading-6 text-white/45">{ar ? "راجع الطلبات المفتوحة وتأكد من تحديث حالتها ومتابعة عمليات الدفع." : "Review open orders, keep statuses current, and follow up on pending payments."}</p>
              <div className="mt-7 space-y-3">
                <Link href="/admin/operations" className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[.06] p-4 transition hover:bg-white/10"><span className="flex items-center gap-3"><ClipboardList size={17} className="text-[#b7f36b]"/><span className="text-xs font-bold">{ar ? "طلبات قيد المعالجة" : "Pending orders"}</span></span><b className="text-lg tabular-nums">{number(stats.pendingOrders)}</b></Link>
                <Link href="/admin/operations" className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[.06] p-4 transition hover:bg-white/10"><span className="flex items-center gap-3"><Wallet size={17} className="text-[#b7f36b]"/><span className="text-xs font-bold">{ar ? "بانتظار الدفع" : "Awaiting payment"}</span></span><b className="text-lg tabular-nums">{number(stats.pendingPaymentOrders)}</b></Link>
              </div>
              <Link href="/admin/operations" className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#b7f36b] text-xs font-black text-black transition hover:bg-[#c8ff86]">{ar ? "فتح إدارة الطلبات" : "Open order management"}<ArrowUpRight size={15}/></Link>
            </aside>
          </section>

          <section className="mt-8">
            <div className="flex items-end justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.18em] text-[#719b3f]">{ar ? "الوصول السريع" : "QUICK ACCESS"}</p><h2 className="mt-2 text-xl font-black">{ar ? "إدارة المتجر" : "Manage your store"}</h2></div><Link href="/admin/audit-logs" className="text-[11px] font-bold text-black/50 transition hover:text-black">{ar ? "سجل العمليات ←" : "Activity log →"}</Link></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {shortcuts.map(item => { const Icon = item.icon; return <Link key={item.href} href={item.href} className="group rounded-2xl border border-black/[.07] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#b7f36b] hover:shadow-md"><div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f4f4f1] transition group-hover:bg-[#b7f36b]"><Icon size={18}/></span><ArrowUpRight size={15} className="text-black/25 transition group-hover:text-black"/></div><h3 className="mt-5 text-sm font-black">{ar ? item.labelAr : item.label}</h3><p className="mt-1 text-[10px] leading-5 text-black/40">{ar ? item.descriptionAr : item.description}</p></Link>; })}
            </div>
          </section>

          <section className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link href="/admin/notifications" className="flex items-center gap-4 rounded-2xl border border-black/[.07] bg-white p-5 transition hover:border-[#b7f36b]"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f4f4f1]"><Bell size={19}/></span><span className="min-w-0 flex-1"><b className="block text-xs">{ar ? "مركز الإشعارات" : "Notification center"}</b><small className="mt-1 block text-[10px] text-black/40">{ar ? "تابع إشعارات المتجر وأرسل التحديثات للعملاء." : "Review store notifications and send customer updates."}</small></span><ArrowUpRight size={16}/></Link>
            <Link href="/admin/audit-logs" className="flex items-center gap-4 rounded-2xl border border-black/[.07] bg-white p-5 transition hover:border-[#b7f36b]"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f4f4f1]"><ShieldCheck size={19}/></span><span className="min-w-0 flex-1"><b className="block text-xs">{ar ? "سجل التدقيق والعمليات" : "Audit & activity log"}</b><small className="mt-1 block text-[10px] text-black/40">{ar ? "راجع التغييرات والإجراءات المسجلة في لوحة الإدارة." : "Review recorded changes and administrative actions."}</small></span><ArrowUpRight size={16}/></Link>
          </section>
        </>}

        {!stats && !busy && !error && <div className="mt-8 rounded-2xl border border-black/[.07] bg-white p-10 text-center"><p className="text-sm font-bold">{ar ? "لا توجد بيانات لعرضها حالياً" : "No dashboard data available"}</p><button onClick={() => void load()} className="mt-4 rounded-xl bg-black px-5 py-3 text-xs font-bold text-white">{ar ? "إعادة المحاولة" : "Try again"}</button></div>}
      </div>
    </main>
  );
}
