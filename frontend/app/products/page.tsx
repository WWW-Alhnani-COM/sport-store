"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, ArrowUpRight, RefreshCw } from "lucide-react";
import { StorefrontHeader } from "../../components/storefront-header";
import { useLanguage } from "../../components/language-provider";

type Product = {
  id: string; name: string; nameAr?: string | null; brand: string; slug: string; sku: string;
  imageUrl?: string | null; basePrice: number; currency: string;
  stockQuantity: number; isFeatured: boolean;
  category?: { name: string; nameAr?: string | null; slug: string } | null;
};
type ProductResponse = { items: Product[]; page: number; pageSize: number; total: number; totalPages: number };

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");

export default function ProductsPage() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ProductResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ search, sort, page: String(page), pageSize: "24" });
    if (minPrice !== "") query.set("minPrice", minPrice);
    if (maxPrice !== "") query.set("maxPrice", maxPrice);
    setLoading(true);
    setFailed(false);
    fetch(`${API}/api/v1/products?${query.toString()}`, { signal: controller.signal, headers: { Accept: "application/json" } })
      .then(async response => {
        if (!response.ok) throw new Error(`Catalog request failed: ${response.status}`);
        return await response.json() as ProductResponse;
      })
      .then(setData)
      .catch(error => {
        if (error instanceof Error && error.name === "AbortError") return;
        setFailed(true);
        setData(null);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [search, sort, minPrice, maxPrice, page]);

  const number = useMemo(() => new Intl.NumberFormat(ar ? "ar" : "en"), [ar]);
  const reset = () => { setSearch(""); setSort("featured"); setMinPrice(""); setMaxPrice(""); setPage(1); };

  return <main className="min-h-screen bg-[#f7f7f4] text-[#101010]">
    <StorefrontHeader />
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-[#719b3f]">{ar ? "كتالوج سبورت ستور" : "SPORT STORE / CATALOG"}</p>
      <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><h1 className="text-5xl font-black uppercase tracking-[-.08em] sm:text-7xl">{ar ? "كل المنتجات." : "All products."}</h1><p className="mt-4 max-w-xl text-sm leading-7 text-black/55">{ar ? "اكتشف جميع المنتجات الرياضية المتاحة، وابحث ورتب النتائج حسب احتياجك." : "Explore the complete range of published sports products and refine the results to fit your needs."}</p></div>
        <p className="text-xs font-semibold text-black/45">{ar ? "إجمالي النتائج" : "Total results"} / {number.format(data?.total ?? 0)}</p>
      </div>
      <section className="mt-9 grid gap-3 rounded-2xl border border-black/10 bg-white p-4 md:grid-cols-[minmax(0,1fr)_180px_130px_130px_auto]">
        <label className="flex h-12 items-center gap-3 rounded-xl bg-[#f5f5f2] px-4"><Search size={17} className="shrink-0 text-black/40"/><input value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} placeholder={ar ? "ابحث باسم المنتج أو الرمز..." : "Search products or SKU..."} className="w-full bg-transparent text-sm outline-none"/></label>
        <label className="flex h-12 items-center gap-2 rounded-xl bg-[#f5f5f2] px-3"><SlidersHorizontal size={15} className="text-black/40"/><select value={sort} onChange={e=>{setSort(e.target.value);setPage(1);}} className="w-full bg-transparent text-xs font-semibold outline-none"><option value="featured">{ar?"الأكثر تميزاً":"Featured"}</option><option value="newest">{ar?"الأحدث":"Newest"}</option><option value="price-asc">{ar?"السعر الأقل":"Price: low"}</option><option value="price-desc">{ar?"السعر الأعلى":"Price: high"}</option></select></label>
        <input aria-label={ar?"أقل سعر":"Minimum price"} type="number" min="0" value={minPrice} onChange={e=>{setMinPrice(e.target.value);setPage(1);}} placeholder={ar?"أقل سعر":"Min price"} className="h-12 min-w-0 rounded-xl bg-[#f5f5f2] px-3 text-xs outline-none"/>
        <input aria-label={ar?"أعلى سعر":"Maximum price"} type="number" min="0" value={maxPrice} onChange={e=>{setMaxPrice(e.target.value);setPage(1);}} placeholder={ar?"أعلى سعر":"Max price"} className="h-12 min-w-0 rounded-xl bg-[#f5f5f2] px-3 text-xs outline-none"/>
        <button onClick={reset} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-black/10 px-4 text-xs font-bold"><RefreshCw size={14}/>{ar?"إعادة":"Reset"}</button>
      </section>
      {failed ? <div className="mt-8 rounded-2xl border border-red-200 bg-white px-6 py-14 text-center"><h2 className="text-lg font-black">{ar?"تعذر تحميل المنتجات":"Unable to load products"}</h2><p className="mt-2 text-sm text-black/50">{ar?"تحقق من اتصال واجهة المتجر البرمجية ثم أعد المحاولة.":"Check the store API connection and try again."}</p><button onClick={()=>setPage(p=>p)} className="mt-5 rounded-full bg-black px-5 py-3 text-xs font-bold text-white">{ar?"إعادة المحاولة":"Retry"}</button></div>
      : loading ? <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{Array.from({length:8}).map((_,i)=><div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-black/5"/>)}</div>
      : !data?.items.length ? <div className="mt-8 rounded-2xl border border-dashed border-black/15 bg-white/70 px-6 py-20 text-center"><h2 className="text-xl font-black">{ar?"لا توجد منتجات مطابقة":"No matching products"}</h2><p className="mt-2 text-sm text-black/50">{ar?"جرّب تغيير كلمات البحث أو نطاق السعر.":"Try changing your search terms or price range."}</p><button onClick={reset} className="mt-5 text-xs font-bold underline">{ar?"مسح الفلاتر":"Clear filters"}</button></div>
      : <><div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{data.items.map(product=><Link key={product.id} href={`/products/${product.slug}`} className="group overflow-hidden rounded-2xl border border-black/10 bg-white transition hover:-translate-y-1 hover:shadow-xl"><div className="relative aspect-[4/5] overflow-hidden bg-[#efefeb]">{product.imageUrl?<img src={product.imageUrl} alt={ar?product.nameAr||product.name:product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>:<div className="flex h-full items-center justify-center text-xs font-bold uppercase tracking-widest text-black/25">Sport Store</div>}{product.isFeatured&&<span className="absolute left-3 top-3 rounded-full bg-[#b7f36b] px-3 py-1 text-[9px] font-black uppercase">{ar?"مميز":"Featured"}</span>}</div><div className="p-3 sm:p-4"><p className="text-[9px] font-black uppercase tracking-[.16em] text-black/45">{product.brand}</p><p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-[#719b3f]">{product.category?(ar?product.category.nameAr||product.category.name:product.category.name):"SPORT"}</p><h2 className="mt-1 line-clamp-2 min-h-10 text-sm font-bold">{ar?product.nameAr||product.name:product.name}</h2><p className="mt-2 text-sm font-black">{new Intl.NumberFormat(ar?"ar":"en",{style:"currency",currency:product.currency}).format(product.basePrice)}</p><p className="mt-1 text-[10px] text-black/45">{product.stockQuantity>0?(ar?"متوفر":"In stock"):(ar?"غير متوفر":"Out of stock")}</p></div></Link>)}</div><div className="mt-9 flex items-center justify-between gap-4"><p className="text-xs text-black/45">{ar?"صفحة":"Page"} {number.format(data.page)} {ar?"من":"of"} {number.format(data.totalPages)}</p><div className="flex gap-2"><button disabled={page<=1} onClick={()=>setPage(p=>Math.max(1,p-1))} className="h-11 rounded-full border border-black/15 px-5 text-xs font-bold disabled:opacity-30">{ar?"السابق":"Previous"}</button><button disabled={page>=data.totalPages} onClick={()=>setPage(p=>p+1)} className="inline-flex h-11 items-center gap-2 rounded-full bg-[#101010] px-5 text-xs font-bold text-white disabled:opacity-30">{ar?"التالي":"Next"}<ArrowUpRight size={14}/></button></div></div></>}
    </div>
  </main>;
}
