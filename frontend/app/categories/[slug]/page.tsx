"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { StorefrontHeader } from "../../../components/storefront-header";
import { useLanguage } from "../../../components/language-provider";

const categories: Record<string, { en: string; ar: string; descriptionEn: string; descriptionAr: string }> = {
  running: { en: "Running", ar: "الجري", descriptionEn: "Find the right essentials for every stride.", descriptionAr: "اعثر على المستلزمات المناسبة لكل خطوة." },
  training: { en: "Training", ar: "التدريب", descriptionEn: "Equipment to support your strength and focus.", descriptionAr: "معدات تدعم قوتك وتركيزك." },
  football: { en: "Football", ar: "كرة القدم", descriptionEn: "Prepare for every moment on the pitch.", descriptionAr: "استعد لكل لحظة داخل الملعب." },
  outdoor: { en: "Outdoor", ar: "الأنشطة الخارجية", descriptionEn: "Get ready to go beyond the usual.", descriptionAr: "استعد لتجاوز حدود المعتاد." },
};

export default function CategoryProductsPage() {
  const params = useParams<{ slug: string }>();
  const paramsSlug = params.slug;
  const category = categories[paramsSlug];
  const { language } = useLanguage();
  const ar = language === "ar";
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const title = category ? (ar ? category.ar : category.en) : (ar ? "تصنيف غير موجود" : "Category not found");
  const helper = useMemo(() => search.trim() ? (ar ? "لا توجد نتائج مطابقة حالياً." : "No matching products yet.") : (ar ? "سيتم عرض المنتجات هنا عند إضافتها إلى كتالوج المتجر." : "Products will appear here once they are added to the store catalog."), [search, ar]);

  if (!category) return <main className="min-h-screen bg-[#f7f7f4]"><StorefrontHeader /><div className="mx-auto max-w-4xl px-5 py-24 text-center"><h1 className="text-4xl font-black">{title}</h1><Link href="/categories" className="mt-6 inline-block text-sm underline">{ar ? "العودة إلى التصنيفات" : "Back to categories"}</Link></div></main>;

  return <main className="min-h-screen bg-[#f7f7f4]"><StorefrontHeader /><div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
    <Link href="/categories" className="inline-flex items-center gap-2 text-xs font-bold text-black/55 hover:text-black"><ArrowLeft size={15} />{ar ? "كل التصنيفات" : "All categories"}</Link>
    <div className="mt-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#719b3f]">{ar ? "تصفح المنتجات" : "Browse products"}</p><h1 className="mt-3 text-5xl font-black uppercase tracking-[-0.08em] sm:text-7xl">{title}.</h1><p className="mt-4 max-w-xl text-sm leading-7 text-black/55">{ar ? category.descriptionAr : category.descriptionEn}</p></div><span className="text-xs font-semibold text-black/45">{ar ? "المنتجات" : "Products"} / 0</span></div>
    <div className="mt-10 flex flex-col gap-3 rounded-2xl border border-black/10 bg-white p-4 sm:flex-row"><label className="flex flex-1 items-center gap-3 rounded-xl bg-[#f5f5f2] px-4"><Search size={17} className="text-black/40" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={ar ? "ابحث في هذا التصنيف..." : "Search this category..."} className="h-12 w-full bg-transparent text-sm outline-none" /></label><label className="flex items-center gap-3 rounded-xl bg-[#f5f5f2] px-4"><SlidersHorizontal size={16} className="text-black/45" /><span className="text-xs font-semibold text-black/50">{ar ? "الترتيب" : "Sort"}</span><select value={sort} onChange={(event) => setSort(event.target.value)} className="h-12 bg-transparent text-sm font-semibold outline-none"><option value="featured">{ar ? "مميز" : "Featured"}</option><option value="price-asc">{ar ? "السعر: الأقل أولاً" : "Price: low to high"}</option><option value="price-desc">{ar ? "السعر: الأعلى أولاً" : "Price: high to low"}</option><option value="newest">{ar ? "الأحدث" : "Newest"}</option></select></label></div>
    <div className="mt-8 flex min-h-[280px] flex-col items-center justify-center rounded-[1.7rem] border border-dashed border-black/15 bg-white/60 px-6 text-center"><div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#b7f36b]"><Search size={22} /></div><h2 className="mt-5 text-xl font-black">{ar ? "لا توجد منتجات بعد" : "No products yet"}</h2><p className="mt-2 max-w-md text-sm leading-6 text-black/50">{helper}</p></div>
  </div></main>;
}
