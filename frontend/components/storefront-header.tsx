"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X, Languages, ShoppingBag, UserRound } from "lucide-react";
import { useLanguage } from "./language-provider";

export function StorefrontHeader() {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState<{ id: string; slug: string; name: string; nameAr?: string | null }[]>([]);
  const [store, setStore] = useState<{ storeName?: string; storeNameAr?: string; logoUrl?: string | null } | null>(null);
  const { language, toggleLanguage } = useLanguage();
  useEffect(() => {
    const api = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");
    fetch(api + "/api/v1/categories", { cache: "no-store" }).then(r => r.ok ? r.json() : []).then(setCategories).catch(() => undefined);
    fetch(api + "/api/v1/storefront/config", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(setStore).catch(() => undefined);
  }, []);
  const ar = language === "ar";
  const links = [
    { href: "/products", label: ar ? "كل المنتجات" : "All products" },
    ...categories.slice(0, 3).map(category => ({ href: "/categories/" + category.slug, label: ar ? category.nameAr || category.name : category.name })),
    { href: "/categories", label: ar ? "كل التصنيفات" : "All categories" },
    { href: "/#standard", label: ar ? "معاييرنا" : "Our standard" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.07] bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label="Sport Store home" className="group inline-flex max-w-[220px] items-center gap-2">
          {store?.logoUrl ? <img src={store.logoUrl} alt={ar ? store.storeNameAr || store.storeName || "Sport Store" : store.storeName || "Sport Store"} className="max-h-10 max-w-[150px] object-contain" /> : <span className="truncate text-[22px] font-black leading-none tracking-[-0.07em]">{ar ? store?.storeNameAr || store?.storeName || "سبورت ستور" : store?.storeName || "SPORT STORE"}</span>}
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#b7f36b] transition-transform group-hover:scale-125" />
        </Link>
        <nav aria-label={ar ? "التنقل الرئيسي" : "Main navigation"} className="hidden items-center gap-7 md:flex">
          {links.map((link) => <Link key={link.href} href={link.href} className="text-[13px] font-semibold text-black/60 transition-colors hover:text-black">{link.label}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/cart" aria-label={ar ? "سلة التسوق" : "Shopping cart"} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10"><ShoppingBag size={17}/></Link>
          <Link href="/account" aria-label={ar ? "حسابي" : "My account"} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10"><UserRound size={17}/></Link>
          <button type="button" onClick={toggleLanguage} aria-label={ar ? "Switch language to English" : "تغيير اللغة إلى العربية"} className="inline-flex h-10 items-center gap-2 rounded-full border border-black/10 px-3 text-[11px] font-bold transition-colors hover:bg-[#f4f4f1]">
            <Languages size={15} /><span>{ar ? "EN" : "العربية"}</span>
          </button>
          <Link href="/categories" className="hidden items-center gap-2 rounded-full bg-[#101010] px-5 py-3 text-[12px] font-bold text-white transition-colors hover:bg-[#303030] sm:inline-flex">
            {ar ? "تصفح المتجر" : "Explore store"} <ArrowUpRight size={15} />
          </Link>
          <button type="button" aria-label={open ? (ar ? "إغلاق القائمة" : "Close navigation") : (ar ? "فتح القائمة" : "Open navigation")} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen((value) => !value)} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/10 md:hidden">
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
      {open && <nav id="mobile-navigation" aria-label={ar ? "قائمة الجوال" : "Mobile navigation"} className="border-t border-black/[0.07] bg-white px-5 py-5 md:hidden"><div className="mx-auto flex max-w-[1440px] flex-col gap-1">{links.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-sm font-semibold hover:bg-black/[0.04]">{link.label}</Link>)}</div></nav>}
    </header>
  );
}
