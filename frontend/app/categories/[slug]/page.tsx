"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { StorefrontHeader } from "../../../components/storefront-header";
import { useLanguage } from "../../../components/language-provider";

type Product = {
  id: string;
  name: string;
  nameAr?: string | null;
  slug: string;
  description: string;
  descriptionAr?: string | null;
  imageUrl?: string | null;
  basePrice: number;
  currency: string;
  stockQuantity: number;
  isFeatured: boolean;
};

type ProductResponse = {
  items: Product[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

const categories: Record<string, { en: string; ar: string; descriptionEn: string; descriptionAr: string }> = {
  running: { en: "Running", ar: "الجري", descriptionEn: "Find the right essentials for every stride.", descriptionAr: "اعثر على المستلزمات المناسبة لكل خطوة." },
  training: { en: "Training", ar: "التدريب", descriptionEn: "Equipment to support your strength and focus.", descriptionAr: "معدات تدعم قوتك وتركيزك." },
  football: { en: "Football", ar: "كرة القدم", descriptionEn: "Prepare for every moment on the pitch.", descriptionAr: "استعد لكل لحظة داخل الملعب." },
  outdoor: { en: "Outdoor", ar: "الأنشطة الخارجية", descriptionEn: "Get ready to go beyond the usual.", descriptionAr: "استعد لتجاوز حدود المعتاد." },
};

const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");

export default function CategoryProductsPage() {
  const params = useParams<{ slug: string }>();
  const paramsSlug = params.slug;
  const category = categories[paramsSlug];
  const { language } = useLanguage();
  const ar = language === "ar";
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);
  const title = category ? (ar ? category.ar : category.en) : (ar ? "تصنيف غير موجود" : "Category not found");

  useEffect(() => {
    if (!category) return;
    const controller = new AbortController();
    const params = new URLSearchParams({
      category: paramsSlug,
      search,
      sort,
      page: "1",
      pageSize: "24",
    });
    setLoading(true);
    setApiError(false);
    fetch(`${apiBase}/api/v1/products?${params.toString()}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Catalog request failed: ${response.status}`);
        return (await response.json()) as ProductResponse;
      })
      .then((data) => {
        setProducts(data.items ?? []);
        setTotal(data.total ?? 0);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setApiError(true);
        setProducts([]);
        setTotal(0);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [category, paramsSlug, search, sort]);

  const emptyMessage = useMemo(() => search.trim()
    ? (ar ? "لا توجد منتجات تطابق بحثك." : "No products match your search.")
    : (ar ? "لا توجد منتجات منشورة في هذا التصنيف حالياً." : "There are no published products in this category yet."),
  [search, ar]);

  if (!category) return <main className="min-h-screen bg-[#f7f7f4]"><StorefrontHeader /><div className="mx-auto max-w-4xl px-5 py-24 text-center"><h1 className="text-4xl font-black">{title}</h1><Link href="/categories" className="mt-6 inline-block text-sm underline">{ar ? "العودة إلى التصنيفات" : "Back to categories"}</Link></div></main>;

  return <main className="min-h-screen bg-[#f7f7f4]"><StorefrontHeader /><div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
    <Link href="/categories" className="inline-flex items-center gap-2 text-xs font-bold text-black/55 hover:text-black"><ArrowLeft size={15} />{ar ? "كل التصنيفات" : "All categories"}</Link>
    <div className="mt-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#719b3f]">{ar ? "تصفح المنتجات" : "Browse products"}</p><h1 className="mt-3 text-5xl font-black uppercase tracking-[-0.08em] sm:text-7xl">{title}.</h1><p className="mt-4 max-w-xl text-sm leading-7 text-black/55">{ar ? category.descriptionAr : category.descriptionEn}</p></div><span className="text-xs font-semibold text-black/45">{ar ? "المنتجات" : "Products"} / {total}</span></div>
    <div className="mt-10 flex flex-col gap-3 rounded-2xl border border-black/10 bg-white p-4 sm:flex-row"><label className="flex flex-1 items-center gap-3 rounded-xl bg-[#f5f5f2] px-4"><Search size={17} className="text-black/40" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={ar ? "ابحث في هذا التصنيف..." : "Search this category..."} className="h-12 w-full bg-transparent text-sm outline-none" /></label><label className="flex items-center gap-3 rounded-xl bg-[#f5f5f2] px-4"><SlidersHorizontal size={16} className="text-black/45" /><span className="text-xs font-semibold text-black/50">{ar ? "الترتيب" : "Sort"}</span><select value={sort} onChange={(event) => setSort(event.target.value)} className="h-12 bg-transparent text-sm font-semibold outline-none"><option value="featured">{ar ? "مميز" : "Featured"}</option><option value="price-asc">{ar ? "السعر: الأقل أولاً" : "Price: low to high"}</option><option value="price-desc">{ar ? "السعر: الأعلى أولاً" : "Price: high to low"}</option><option value="newest">{ar ? "الأحدث" : "Newest"}</option></select></label></div>

    {apiError ? <div className="mt-8 rounded-2xl border border-red-200 bg-white px-6 py-12 text-center"><h2 className="text-lg font-black">{ar ? "تعذر تحميل المنتجات" : "Unable to load products"}</h2><p className="mt-2 text-sm text-black/50">{ar ? "تحقق من اتصال خدمة المتجر ثم أعد المحاولة." : "Check the store API connection and try again."}</p></div>
    : loading ? <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, index) => <div key={index} className="aspect-[4/5] animate-pulse rounded-2xl bg-black/5" />)}</div>
    : products.length === 0 ? <div className="mt-8 flex min-h-[280px] flex-col items-center justify-center rounded-[1.7rem] border border-dashed border-black/15 bg-white/60 px-6 text-center"><div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#b7f36b]"><Search size={22} /></div><h2 className="mt-5 text-xl font-black">{ar ? "لا توجد منتجات" : "No products found"}</h2><p className="mt-2 max-w-md text-sm leading-6 text-black/50">{emptyMessage}</p></div>
    : <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{products.map((product) => <Link key={product.id} href={`/products/${product.slug}`} className="group overflow-hidden rounded-2xl border border-black/10 bg-white transition hover:-translate-y-1 hover:shadow-xl"><div className="relative aspect-[4/5] overflow-hidden bg-[#f0f0ec]">{product.imageUrl ? <img src={product.imageUrl} alt={ar ? product.nameAr || product.name : product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-xs font-bold uppercase tracking-widest text-black/25">Sport Store</div>}{product.isFeatured && <span className="absolute left-3 top-3 rounded-full bg-[#b7f36b] px-3 py-1 text-[9px] font-black uppercase tracking-wider">{ar ? "مميز" : "Featured"}</span>}</div><div className="p-3 sm:p-4"><h2 className="line-clamp-2 min-h-10 text-sm font-bold">{ar ? product.nameAr || product.name : product.name}</h2><p className="mt-2 text-sm font-black">{new Intl.NumberFormat(ar ? "ar" : "en", { style: "currency", currency: product.currency }).format(product.basePrice)}</p><p className="mt-1 text-[10px] text-black/45">{product.stockQuantity > 0 ? (ar ? "متوفر" : "In stock") : (ar ? "غير متوفر" : "Out of stock")}</p></div></Link>)}</div>}
  </div></main>;
}
