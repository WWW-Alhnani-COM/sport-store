"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, Globe2, ShieldCheck, Zap } from "lucide-react";
import { StorefrontHeader } from "../components/storefront-header";
import { useLanguage } from "../components/language-provider";

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://sport-store-api.onrender.com").replace(/\/$/, "");
type Category = { id: string; name: string; nameAr?: string | null; slug: string; description?: string | null; descriptionAr?: string | null };


export default function HomePage() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [categories, setCategories] = useState<Category[]>([]);
  const [catalogError, setCatalogError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(API + "/api/v1/categories", { signal: controller.signal, cache: "no-store" })
      .then(async response => { if (!response.ok) throw new Error("Categories unavailable"); return await response.json() as Category[]; })
      .then(setCategories)
      .catch(error => { if (error instanceof Error && error.name !== "AbortError") setCatalogError(true); });
    return () => controller.abort();
  }, []);
  return (
    <main id="top" className="overflow-hidden">
      <div className="bg-[#101010] px-4 py-2.5 text-center text-[9px] font-bold uppercase tracking-[0.22em] text-white sm:text-[10px]">{ar ? "مصمم للحركة ✳ مستلزمات رياضية حول العالم" : "Built for movement ✳ Worldwide sports essentials"}</div>
      <StorefrontHeader />
      <section className="relative mx-auto grid min-h-[640px] max-w-[1440px] items-center gap-8 px-5 py-16 sm:px-8 lg:min-h-[700px] lg:grid-cols-[1.05fr_.95fr] lg:px-12 lg:py-20">
        <div className="relative z-10 max-w-[720px]">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-black/10 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.17em] text-black/60"><span className="h-1.5 w-1.5 rounded-full bg-[#8fc64b]" />{ar ? "حركتك. معاييرك." : "Your movement. Your standard."}</div>
          <h1 className="text-[clamp(4.2rem,10vw,9.5rem)] font-black uppercase leading-[0.79] tracking-[-0.095em]">{ar ? <>تحرك<br />تجاوز<br /><span className="text-[#8fc64b]">حدودك<span className="text-black">.</span></span></> : <>Move<br />beyond<br /><span className="text-[#8fc64b]">limits<span className="text-black">.</span></span></>}</h1>
          <div className="mt-9 flex max-w-[490px] flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-[310px] text-[14px] leading-7 text-black/55">{ar ? "معدات ومستلزمات رياضية لكل نشاط. اختر التجهيزات التي تدفعك إلى الأمام." : "Equipment and essentials for every discipline. Find the kit that keeps you moving forward."}</p>
            <Link href="/categories" className="group inline-flex shrink-0 items-center gap-3 text-[12px] font-extrabold uppercase tracking-[0.12em]">{ar ? "استكشف التصنيفات" : "Explore categories"} <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#b7f36b] transition-transform group-hover:translate-x-1"><ArrowUpRight size={17} /></span></Link>
          </div>
        </div>
        <div className="hero-art relative mx-auto flex aspect-[0.93] w-full max-w-[570px] items-center justify-center overflow-hidden rounded-[2rem] bg-[#f0f1ec] lg:aspect-[0.88]">
          <div className="absolute -right-20 -top-20 h-[340px] w-[340px] rounded-full bg-[#b7f36b]" /><div className="absolute -bottom-28 -left-16 h-[310px] w-[310px] rounded-full border-[48px] border-white/80" />
          <div className="absolute left-7 top-7 z-10 text-[9px] font-bold uppercase tracking-[0.2em] text-black/45">{ar ? "الأداء / 001" : "Performance / 001"}</div>
          <div className="relative z-10 flex h-[62%] w-[72%] rotate-[-12deg] items-center justify-center rounded-[48%_52%_42%_58%] border-[18px] border-[#171717] bg-gradient-to-br from-[#3a3a3a] to-[#090909] shadow-[0_35px_65px_rgba(0,0,0,0.24)]"><div className="absolute left-[8%] top-[15%] h-[12%] w-[75%] rotate-[8deg] rounded-full bg-[#b7f36b]" /><div className="absolute bottom-[18%] left-[14%] h-[7%] w-[65%] rotate-[8deg] rounded-full bg-white/80" /><div className="absolute -bottom-[17%] left-[18%] h-[22%] w-[22%] rounded-full border-[9px] border-[#151515] bg-[#b7f36b]" /><div className="absolute -bottom-[17%] right-[12%] h-[22%] w-[22%] rounded-full border-[9px] border-[#151515] bg-[#b7f36b]" /></div>
          <div className="absolute bottom-7 left-7 z-10"><p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/45">{ar ? "المعيار الجديد" : "The new standard"}</p><p className="mt-1 text-2xl font-black uppercase tracking-[-0.06em]">{ar ? "جاهز عندما تكون." : "Ready when you are."}</p></div>
          <span className="absolute right-7 top-7 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white"><ArrowUpRight size={18} /></span>
        </div>
        <div className="absolute bottom-5 left-12 hidden items-center gap-3 text-[9px] font-bold uppercase tracking-[0.18em] text-black/35 lg:flex"><ArrowDown size={13} />{ar ? "مرر للاستكشاف" : "Scroll to explore"}</div>
      </section>
      <section id="categories" className="bg-[#f4f4f1] px-5 py-20 sm:px-8 lg:px-12 lg:py-28"><div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#719b3f]">{ar ? "اختر نشاطك / 01" : "Find your discipline / 01"}</p><h2 className="mt-4 text-4xl font-black uppercase leading-none tracking-[-0.075em] sm:text-6xl">{ar ? "تسوق حسب التصنيف." : "Shop by category."}</h2></div><p className="max-w-[290px] text-[13px] leading-6 text-black/50">{ar ? "من خطوتك الأولى إلى إنجازك القادم، ابدأ بما يحفزك." : "From your first step to your next personal best, start with what moves you."}</p></div>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{categories.map((item, index) => <Link key={item.id} href={`/categories/${item.slug}`} className="category-card group relative flex min-h-[285px] flex-col justify-between overflow-hidden rounded-[1.5rem] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:bg-[#b7f36b]"><div className="flex items-center justify-between"><span className="font-mono text-[10px] text-black/45">{String(index + 1).padStart(2, "0")} / {String(categories.length).padStart(2, "0")}</span><span className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 transition-all group-hover:rotate-45 group-hover:bg-black group-hover:text-white"><ArrowUpRight size={16} /></span></div><div className="category-visual category-visual-shoe" aria-hidden="true"><span>{item.slug.slice(0, 3).toUpperCase()}</span></div><div className="relative z-10"><h3 className="text-[30px] font-black uppercase tracking-[-0.07em]">{ar ? item.nameAr || item.name : item.name}</h3><p className="mt-1 line-clamp-2 text-[11px] text-black/50">{ar ? item.descriptionAr || item.description || "" : item.description || ""}</p></div></Link>)}</div>
      </div></section>
      <section id="discover" className="px-5 py-20 sm:px-8 lg:px-12 lg:py-28"><div className="mx-auto grid max-w-[1440px] overflow-hidden rounded-[2rem] bg-[#101010] text-white lg:grid-cols-[1.2fr_.8fr]"><div className="p-8 sm:p-12 lg:p-16"><p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#b7f36b]">{ar ? "فلسفة سبورت ستور" : "The Sport Store approach"}</p><h2 className="mt-6 max-w-[650px] text-5xl font-black uppercase leading-[0.9] tracking-[-0.08em]">{ar ? <>جهز نفسك.<br />انطلق.<br /><span className="text-[#b7f36b]">تقدم أكثر.</span></> : <>Gear up.<br />Show up.<br /><span className="text-[#b7f36b]">Go further.</span></>}</h2><p className="mt-7 max-w-[430px] text-[13px] leading-7 text-white/55">{ar ? "تجربة تسوق رياضية واضحة، تركز على المنتجات والخدمة وتمنحك حرية متابعة أهدافك." : "A considered sports-shopping experience, built around clear product information, dependable service and the freedom to pursue your own goals."}</p><Link href="/categories" className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#b7f36b] px-6 py-3.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-black">{ar ? "اعثر على تجهيزاتك" : "Find your gear"} <ArrowUpRight size={15} /></Link></div>
        <div className="relative min-h-[300px] overflow-hidden bg-[#b7f36b] p-8 text-black"><div className="absolute -right-20 -top-20 h-[380px] w-[380px] rounded-full border border-black/15" /><div className="absolute -right-8 -top-8 h-[280px] w-[280px] rounded-full border border-black/15" /><div className="absolute -bottom-24 -left-20 h-[300px] w-[300px] rounded-full bg-black/[0.06]" /><span className="relative z-10 text-[10px] font-extrabold uppercase tracking-[0.2em]">{ar ? "مصمم للحركة" : "Made for motion"}</span><div className="absolute bottom-8 left-8 right-8 z-10 grid grid-cols-2 gap-5"><div><Globe2 size={20} /><p className="mt-3 text-[12px] font-extrabold uppercase">{ar ? "رؤية عالمية" : "Global mindset"}</p><p className="mt-1 text-[10px] text-black/55">{ar ? "متجر مصمم للجميع." : "A store built for everyone."}</p></div><div><ShieldCheck size={20} /><p className="mt-3 text-[12px] font-extrabold uppercase">{ar ? "معايير واضحة" : "Clear standards"}</p><p className="mt-1 text-[10px] text-black/55">{ar ? "تجربة تركز على المنتج." : "Product-first shopping."}</p></div></div></div>
      </div></section>
      <section id="standard" className="border-t border-black/10 px-5 py-14 sm:px-8 lg:px-12"><div className="mx-auto grid max-w-[1440px] gap-8 sm:grid-cols-3"><div className="flex gap-4"><Zap size={20} className="mt-1 shrink-0 text-[#719b3f]" /><div><h3 className="text-[12px] font-extrabold uppercase tracking-[0.08em]">{ar ? "مصمم للحركة" : "Made for movement"}</h3><p className="mt-2 text-[11px] leading-5 text-black/50">{ar ? "معدات تناسب طريقة تدريبك ولعبك." : "Explore equipment for the way you train and play."}</p></div></div><div className="flex gap-4"><Globe2 size={20} className="mt-1 shrink-0 text-[#719b3f]" /><div><h3 className="text-[12px] font-extrabold uppercase tracking-[0.08em]">{ar ? "رؤية عالمية" : "Global by design"}</h3><p className="mt-2 text-[11px] leading-5 text-black/50">{ar ? "أساس مرن للتسوق الدولي." : "A flexible foundation for international shopping."}</p></div></div><div className="flex gap-4"><ShieldCheck size={20} className="mt-1 shrink-0 text-[#719b3f]" /><div><h3 className="text-[12px] font-extrabold uppercase tracking-[0.08em]">{ar ? "وضوح في التفاصيل" : "Built with clarity"}</h3><p className="mt-2 text-[11px] leading-5 text-black/50">{ar ? "معلومات واضحة عن المنتجات والطلبات." : "Straightforward product and order information."}</p></div></div></div></section>
      <footer className="bg-[#101010] px-5 py-8 text-white sm:px-8 lg:px-12"><div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-5 sm:flex-row sm:items-center"><Link href="/" className="text-xl font-black tracking-[-0.09em]">SPORT<span className="text-[#b7f36b]">.</span></Link><p className="text-[10px] text-white/45">© {new Date().getFullYear()} SPORT STORE. {ar ? "الأداء للجميع." : "PERFORMANCE FOR EVERYONE."}</p><Link href="#top" className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/70 hover:text-[#b7f36b]">{ar ? "العودة للأعلى ↑" : "Back to top ↑"}</Link></div></footer>
    </main>
  );
}
