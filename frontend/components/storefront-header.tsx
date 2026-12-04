"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

const links = [
  { href: "#categories", label: "Categories" },
  { href: "#standard", label: "Our standard" },
  { href: "#discover", label: "Discover" },
];

export function StorefrontHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.07] bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label="Sport Store home" className="group inline-flex items-center gap-2">
          <span className="text-[25px] font-black leading-none tracking-[-0.09em]">SPORT</span>
          <span className="h-2.5 w-2.5 rounded-full bg-[#b7f36b] transition-transform group-hover:scale-125" />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-[13px] font-semibold text-black/60 transition-colors hover:text-black">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="#discover" className="hidden items-center gap-2 rounded-full bg-[#101010] px-5 py-3 text-[12px] font-bold text-white transition-colors hover:bg-[#303030] sm:inline-flex">
            Explore store <ArrowUpRight size={15} />
          </Link>
          <button
            type="button"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/10 md:hidden"
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="border-t border-black/[0.07] bg-white px-5 py-5 md:hidden">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-1">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-sm font-semibold hover:bg-black/[0.04]">
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
