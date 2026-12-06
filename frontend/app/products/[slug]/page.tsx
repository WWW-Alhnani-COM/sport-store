"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ShoppingBag, Heart } from "lucide-react";
import { toggleFavorite, isFavorite, syncFavorites } from "../../../lib/favorites";
import { addToCart } from "../../../lib/cart";
import { StorefrontHeader } from "../../../components/storefront-header";
import { useLanguage } from "../../../components/language-provider";

type ProductVariant = { id: string; name: string; nameAr?: string | null; sku: string; price: number; stockQuantity: number };
type ProductDetails = {
  id: string;
  name: string;
  nameAr?: string | null;
  brand?: string | null;
  slug: string;
  sku: string;
  description: string;
  descriptionAr?: string | null;
  imageUrl?: string | null;
  images?: string[];
  variants?: ProductVariant[];
  basePrice: number;
  currency: string;
  stockQuantity: number;
  category?: { name: string; nameAr?: string | null; slug: string } | null;
};

const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");

export default function ProductDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useLanguage();
  const ar = language === "ar";
  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [added, setAdded] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetch(`${apiBase}/api/v1/products/${encodeURIComponent(slug)}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    })
      .then(async (response) => {
        if (response.status === 404) return null;
        if (!response.ok) throw new Error("Product request failed");
        return (await response.json()) as ProductDetails;
      })
      .then((value) => { setProduct(value); if (value) { setSelectedImage(value.imageUrl || value.images?.[0] || ""); setSelectedVariantId(value.variants?.find(v => v.stockQuantity > 0)?.id || value.variants?.[0]?.id || ""); void syncFavorites().then(() => setFavorite(isFavorite(value.id))); } })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setFailed(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [slug]);

  const title = product ? (ar ? product.nameAr || product.name : product.name) : "";
  const description = product ? (ar ? product.descriptionAr || product.description : product.description) : "";
  const selectedVariant = product?.variants?.find(v => v.id === selectedVariantId) || null;
  const displayPrice = selectedVariant?.price ?? product?.basePrice ?? 0;
  const displayStock = selectedVariant?.stockQuantity ?? product?.stockQuantity ?? 0;
  const displaySku = selectedVariant?.sku ?? product?.sku ?? "";

  return <main className="min-h-screen bg-[#f7f7f4]">
    <StorefrontHeader />
    <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
      <Link href="/categories" className="inline-flex items-center gap-2 text-xs font-bold text-black/55 hover:text-black"><ArrowLeft size={15} />{ar ? "متابعة التسوق" : "Continue shopping"}</Link>
      {loading ? <div className="mt-10 grid animate-pulse gap-8 md:grid-cols-2"><div className="aspect-square rounded-3xl bg-black/5" /><div className="h-80 rounded-3xl bg-black/5" /></div>
      : failed ? <div className="py-24 text-center"><h1 className="text-2xl font-black">{ar ? "تعذر تحميل المنتج" : "Unable to load product"}</h1><p className="mt-3 text-sm text-black/50">{ar ? "تحقق من اتصال المتجر ثم حاول مجدداً." : "Check the store connection and try again."}</p></div>
      : !product ? <div className="py-24 text-center"><h1 className="text-2xl font-black">{ar ? "المنتج غير موجود" : "Product not found"}</h1><Link href="/categories" className="mt-5 inline-block text-sm underline">{ar ? "العودة للتصنيفات" : "Back to categories"}</Link></div>
      : <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-14">
        <div><div className="overflow-hidden rounded-[2rem] bg-[#eeeeea]">{selectedImage ? <img src={selectedImage} alt={title} className="aspect-square h-full w-full object-cover" /> : <div className="flex aspect-square items-center justify-center text-xs font-bold uppercase tracking-[0.3em] text-black/25">Sport Store</div>}</div>{[...(product.imageUrl ? [product.imageUrl] : []), ...(product.images || [])].filter((url, index, all) => all.indexOf(url) === index).length > 1 && <div className="mt-3 grid grid-cols-5 gap-2">{[...(product.imageUrl ? [product.imageUrl] : []), ...(product.images || [])].filter((url, index, all) => all.indexOf(url) === index).map((url, index) => <button key={url} type="button" onClick={() => setSelectedImage(url)} className={`aspect-square overflow-hidden rounded-xl border ${selectedImage === url ? "border-[#719b3f] ring-2 ring-[#719b3f]/20" : "border-black/10"}`} aria-label={ar ? `الصورة ${index + 1}` : `Image ${index + 1}`}><img src={url} alt="" className="h-full w-full object-cover"/></button>)}</div>}</div>
        <section className="flex flex-col justify-center py-4">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-black/45">{product.brand}</p>{product.category && <Link href={`/categories/${product.category.slug}`} className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#719b3f]">{ar ? product.category.nameAr || product.category.name : product.category.name}</Link>}
          <h1 className="mt-4 text-4xl font-black tracking-[-0.06em] sm:text-6xl">{title}</h1>
          <p className="mt-5 text-2xl font-black">{new Intl.NumberFormat(ar ? "ar" : "en", { style: "currency", currency: product.currency }).format(displayPrice)}</p>{product.variants && product.variants.length > 0 && <label className="mt-5 block max-w-sm text-xs font-bold">{ar ? "اختر المقاس أو اللون" : "Choose size or color"}<select value={selectedVariantId} onChange={e => setSelectedVariantId(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-black/10 bg-white px-3 text-sm">{product.variants.map(variant => <option key={variant.id} value={variant.id} disabled={variant.stockQuantity < 1}>{ar ? variant.nameAr || variant.name : variant.name} — {variant.price.toFixed(2)} {product.currency} {variant.stockQuantity < 1 ? (ar ? "(نفد المخزون)" : "(Out of stock)") : ""}</option>)}</select></label>}
          <p className="mt-8 max-w-xl whitespace-pre-line text-sm leading-8 text-black/60">{description}</p>
          <div className="mt-8 flex flex-wrap items-center gap-4 border-y border-black/10 py-5 text-xs"><span className="text-black/45">{ar ? "رمز المنتج" : "SKU"}: {displaySku}</span><span className={displayStock > 0 ? "font-bold text-[#537d27]" : "font-bold text-red-600"}>{displayStock > 0 ? (ar ? "متوفر" : "In stock") : (ar ? "غير متوفر" : "Out of stock")}</span></div>
          <div className="mt-7 flex flex-wrap gap-3"><button type="button" onClick={() => setFavorite(toggleFavorite({id:product.id,slug:product.slug,name:product.name,nameAr:product.nameAr,imageUrl:product.imageUrl,price:product.basePrice,currency:product.currency}).some(x=>x.id===product.id))} className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-black/15" aria-label={ar?"إضافة إلى المفضلة":"Add to favorites"}><Heart size={17} fill={favorite?"currentColor":"none"}/></button><button disabled={displayStock < 1 || (!!product.variants?.length && !selectedVariant)} onClick={() => { addToCart({productId:product.id,variantId:selectedVariant?.id,variantName:selectedVariant ? (ar ? selectedVariant.nameAr || selectedVariant.name : selectedVariant.name) : undefined,slug:product.slug,name:product.name,nameAr:product.nameAr,imageUrl:product.imageUrl,sku:displaySku,price:displayPrice,currency:product.currency}); setAdded(true); }} className="inline-flex h-12 items-center gap-2 rounded-full bg-[#101010] px-7 text-xs font-bold text-white disabled:opacity-40"><ShoppingBag size={16}/>{ar ? "أضف إلى السلة" : "Add to cart"}</button><Link href="/cart" className="inline-flex h-12 items-center rounded-full border border-black/15 px-7 text-xs font-bold">{ar ? "عرض السلة" : "View cart"}</Link></div>{added&&<p role="status" className="mt-3 text-xs font-bold text-[#537d27]">{ar?"تمت إضافة المنتج إلى السلة.":"Product added to cart."}</p>}
        </section>
      </div>}
    </div>
  </main>;
}
