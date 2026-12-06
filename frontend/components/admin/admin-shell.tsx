"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "../language-provider";
import { clearAdminSession, getAdminSession } from "../../lib/admin-session";
import {
  LayoutDashboard, Package, Tags, ClipboardList, Users, TicketPercent,
  Image, FileText, Settings, Languages, LogOut, Menu, Dumbbell, Boxes, Bell, History
} from "lucide-react";

const links = [
  { href: "/admin/dashboard", icon: LayoutDashboard, en: "Overview", ar: "نظرة عامة" },
  { href: "/admin", icon: Package, en: "Products", ar: "المنتجات" },
  { href: "/admin/categories", icon: Tags, en: "Categories", ar: "التصنيفات" },
  { href: "/admin/operations", icon: ClipboardList, en: "Orders & inventory", ar: "الطلبات والمخزون" },
  { href: "/admin/customers", icon: Users, en: "Customers", ar: "العملاء" },
  { href: "/admin/coupons", icon: TicketPercent, en: "Discount coupons", ar: "كوبونات الخصم" },
  { href: "/admin/banners", icon: Image, en: "Banners", ar: "البنرات" },
  { href: "/admin/content", icon: FileText, en: "Pages & content", ar: "الصفحات والمحتوى" },
  { href: "/admin/settings", icon: Settings, en: "Store settings", ar: "إعدادات المتجر" },
  { href: "/admin/notifications", icon: Bell, en: "Notifications", ar: "الإشعارات" },
  { href: "/admin/audit-logs", icon: History, en: "Activity log", ar: "سجل العمليات" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { language, toggleLanguage } = useLanguage();
  const ar = language === "ar";
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    if (pathname === "/admin/login") {
      setAuthReady(true);
      return;
    }
    const key = getAdminSession();
    if (!key) {
      router.replace("/admin/login");
      return;
    }
    setAuthReady(true);
  }, [pathname, router]);

  function signOut() {
    clearAdminSession();
    router.replace("/admin/login");
    router.refresh();
  }

  if (pathname === "/admin/login") return <>{children}</>;
  if (!authReady) return <div className="grid min-h-screen place-items-center bg-[#f4f4f1]"><div className="text-center"><div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-black/15 border-t-[#719b3f]"/><p className="mt-4 text-xs font-semibold text-black/50">{ar ? "جارٍ التحقق من صلاحية الدخول..." : "Checking admin access..."}</p></div></div>;

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href="/admin/dashboard" className="flex h-[82px] items-center gap-3 border-b border-white/10 px-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b7f36b] text-[#101010]"><Dumbbell size={21}/></span>
        <span className="min-w-0"><b className="block text-[17px] font-black tracking-[-.06em] text-white">SPORT STORE</b><span className="mt-1 block text-[9px] font-bold uppercase tracking-[.2em] text-white/40">ADMIN WORKSPACE</span></span>
      </Link>
      <div className="px-5 pb-2 pt-7 text-[9px] font-black uppercase tracking-[.2em] text-white/35">{ar ? "إدارة المتجر" : "Store management"}</div>
      <nav className="flex-1 space-y-1 px-3">
        {links.map(item => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-[12px] font-semibold transition ${active ? "bg-[#b7f36b] !text-[#101010] shadow-sm [&_span]:!text-[#101010] [&_svg]:!text-[#101010]" : "!text-[#b7f36b] hover:bg-white/10 hover:!text-[#d2ff9c] [&_span]:!text-[#b7f36b] [&_svg]:!text-[#b7f36b] hover:[&_span]:!text-[#d2ff9c] hover:[&_svg]:!text-[#d2ff9c]"}`}>
            <Icon size={17}/><span>{ar ? item.ar : item.en}</span>{active && <span className="ms-auto h-1.5 w-1.5 rounded-full bg-[#101010]"/>}
          </Link>;
        })}
      </nav>
      <div className="m-3 rounded-2xl border border-white/10 bg-white/[.04] p-4">
        <div className="flex items-center gap-2 text-white"><Boxes size={16}/><span className="text-[11px] font-bold">{ar ? "مساحة الإدارة" : "Admin workspace"}</span></div>
        <p className="mt-2 text-[10px] leading-5 text-white/40">{ar ? "واجهة مستقلة لإدارة عمليات المتجر." : "A dedicated workspace for store operations."}</p>
      </div>
    </div>
  );

  return <div className="sport-admin-shell min-h-screen bg-[#f4f4f1]" dir={ar ? "rtl" : "ltr"}>
    <aside className="fixed inset-y-0 start-0 z-40 hidden w-[258px] bg-[#101010] lg:block">{sidebar}</aside>
    {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden"><button aria-label={ar ? "إغلاق القائمة" : "Close menu"} onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-black/50"/><aside className="absolute inset-y-0 start-0 w-[280px] max-w-[85vw] bg-[#101010] shadow-2xl">{sidebar}</aside></div>}
    <div className="sport-admin-content min-h-screen lg:ps-[258px]">
      <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-black/[.07] bg-white/90 px-4 backdrop-blur-xl sm:px-7">
        <div className="flex items-center gap-3">
          <button onClick={() => setMobileOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 lg:hidden" aria-label={ar ? "فتح القائمة" : "Open menu"}><Menu size={18}/></button>
          <div><p className="text-[9px] font-black uppercase tracking-[.2em] text-[#719b3f]">SPORT STORE / ADMIN</p><p className="mt-1 text-[12px] font-bold text-black/65">{ar ? "لوحة إدارة المتجر" : "Store administration"}</p></div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggleLanguage} className="inline-flex h-10 items-center gap-2 rounded-xl border border-black/10 px-3 text-[11px] font-bold hover:bg-black/[.03]"><Languages size={15}/>{ar ? "English" : "العربية"}</button>
          <button onClick={signOut} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#101010] px-3 text-[11px] font-bold text-white hover:bg-black/80"><LogOut size={15}/><span className="hidden sm:inline">{ar ? "تسجيل الخروج" : "Sign out"}</span></button>
        </div>
      </header>
      {children}
    </div>
  </div>;
}
