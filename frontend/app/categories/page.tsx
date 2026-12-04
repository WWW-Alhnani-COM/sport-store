"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { StorefrontHeader } from "../../components/storefront-header";
import { useLanguage } from "../../components/language-provider";

const categories = [
  { slug: "running", en: "Running", ar: "الجري", descriptionEn: "Shoes and essentials for every stride.", descriptionAr: "أحذية ومستلزمات لكل خطوة." },
  { slug: "training", en: "Training", ar: "التدريب", descriptionEn: "Build strength with the right equipment.", descriptionAr: "ابنِ قوتك باستخدام المعدات المناسبة." },
  { slug: "football", en: "Football", ar: "كرة القدم", descriptionEn: "Gear up for every moment on the pitch.", descriptionAr: "استعد لكل لحظة داخل الملعب." },
  { slug: "outdoor", en: "Outdoor", ar: "الأنشطة الخارجية", descriptionEn: "Essentials for your next adventure.", descriptionAr: "مستلزمات مغامرتك القادمة." },
];

export default function CategoriesPage() {
  const { language } = useLanguage();
  const ar = language === "ar";
  return <main className="min-h-screen bg-[#f7f7f4]"><StorefrontHeader /><div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-20">
    <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-black/55 hover:text-black"><ArrowLeft size={15} />{ar ? "الرئيسية" : "Home"}</Link>
    <p className="mt-12 text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#719b3f]">{ar ? "اكتشف مجموعتنا" : "Explore our collection"}</p>
    <h1 className="mt-4 text-5xl font-black uppercase tracking-[-0.08em] sm:text-7xl">{ar ? "كل التصنيفات." : "All categories."}</h1>
    <p className="mt-5 max-w-xl text-sm leading-7 text-black/55">{ar ? "اختر المجال الرياضي للعثور على المعدات والمستلزمات المناسبة لك." : "Choose your sport to find the equipment and essentials that fit your goals."}</p>
    <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{categories.map((item, index) => <Link key={item.slug} href={`/categories/${item.slug}`} className="group flex min-h-[270px] flex-col justify-between rounded-[1.6rem] bg-white p-7 transition-all hover:-translate-y-1 hover:bg-[#b7f36b]"><div className="flex items-center justify-between"><span className="font-mono text-xs text-black/40">0{index + 1}</span><span className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 transition-all group-hover:rotate-45 group-hover:bg-black group-hover:text-white"><ArrowUpRight size={17} /></span></div><div><h2 className="text-3xl font-black uppercase tracking-[-0.07em]">{ar ? item.ar : item.en}</h2><p className="mt-2 text-xs leading-6 text-black/55">{ar ? item.descriptionAr : item.descriptionEn}</p></div></Link>)}</div>
  </div></main>;
}
