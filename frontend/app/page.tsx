import Link from "next/link";

const categories = [
  { number: "01", name: "Running", detail: "Shoes, apparel and essentials" },
  { number: "02", name: "Training", detail: "Strength and gym equipment" },
  { number: "03", name: "Football", detail: "Match-day gear and accessories" },
  { number: "04", name: "Outdoor", detail: "Adventure and performance gear" },
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <div className="border-b border-black/10 px-5 py-3 text-center text-xs font-medium tracking-[0.18em]">
        PERFORMANCE STARTS HERE — WORLDWIDE SPORTS ESSENTIALS
      </div>
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link href="/" className="text-2xl font-black tracking-[-0.08em]">SPORT<span className="text-[#83b94b]">.</span></Link>
        <nav className="hidden gap-8 text-sm font-semibold md:flex">
          <Link href="#categories">Categories</Link><Link href="#featured">Featured</Link><Link href="#about">Our standard</Link>
        </nav>
        <div className="flex items-center gap-4 text-sm font-semibold">
          <Link href="/account/sign-in">Account</Link><Link href="/cart" className="rounded-full bg-[#101010] px-5 py-3 text-white">Bag (0)</Link>
        </div>
      </header>
      <section className="mx-auto grid max-w-7xl gap-10 px-6 pb-16 pt-12 md:grid-cols-2 md:items-center md:pt-20">
        <div>
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-[#679a37]">Built for every move</p>
          <h1 className="max-w-2xl text-5xl font-black leading-[0.98] tracking-[-0.065em] md:text-7xl">MOVE<br/>BEYOND<br/><span className="text-[#83b94b]">LIMITS.</span></h1>
          <p className="mt-7 max-w-lg text-base leading-7 text-black/60">Discover performance footwear, training equipment and sports essentials selected for the way you move.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="#categories" className="rounded-full bg-[#101010] px-7 py-4 text-sm font-bold text-white">Explore categories ↗</Link><Link href="#featured" className="rounded-full border border-black/15 px-7 py-4 text-sm font-bold">Discover the edit</Link></div>
        </div>
        <div className="relative flex min-h-[390px] items-end overflow-hidden rounded-[2rem] bg-[#f1f1f1] p-8">
          <div className="absolute right-[-4%] top-[8%] h-64 w-64 rounded-full bg-[#b7f36b] blur-3xl"/>
          <div className="relative z-10 max-w-xs"><p className="text-xs font-bold uppercase tracking-[0.2em]">The performance edit</p><p className="mt-3 text-4xl font-black leading-none tracking-[-0.06em]">GEAR UP.<br/>SHOW UP.</p><p className="mt-4 text-sm text-black/55">A first look at the new sports essentials collection.</p></div>
          <span className="absolute bottom-7 right-8 text-8xl font-black tracking-[-0.1em] text-black/5">01</span>
        </div>
      </section>
      <section id="categories" className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#679a37]">Find your discipline</p><h2 className="mt-3 text-4xl font-black tracking-[-0.06em]">SHOP BY CATEGORY</h2></div><span className="font-mono text-xs text-black/50">01 / 04</span></div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((item) => <article key={item.number} className="group flex min-h-64 flex-col justify-between rounded-2xl bg-[#f1f1f1] p-6 transition-colors hover:bg-[#b7f36b]"><span className="font-mono text-xs text-black/50">{item.number}</span><div><h3 className="text-3xl font-black tracking-[-0.05em]">{item.name}</h3><p className="mt-2 text-sm text-black/55">{item.detail}</p></div></article>)}
        </div>
      </section>
      <section id="featured" className="mx-auto max-w-7xl px-6 py-16"><div className="rounded-[2rem] bg-[#101010] p-8 text-white md:p-14"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b7f36b]">The store foundation</p><h2 className="mt-4 max-w-2xl text-4xl font-black tracking-[-0.06em] md:text-6xl">A better kit for every goal.</h2><p className="mt-5 max-w-xl text-sm leading-7 text-white/60">Product discovery, customer accounts, inventory and order management are being built as connected parts of one commerce platform.</p></div></section>
      <footer id="about" className="border-t border-black/10 px-6 py-8 text-center text-xs text-black/50">SPORT STORE · PERFORMANCE FOR EVERYONE</footer>
    </main>
  );
}
