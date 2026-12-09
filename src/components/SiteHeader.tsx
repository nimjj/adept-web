"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SERVICE_GROUPS, TOP_LINKS } from "@/lib/site";

function Chevron({ open }: { open?: boolean }) {
  return (
    <svg width="9" height="6" viewBox="0 0 9 6" aria-hidden="true" className={`ml-2.5 transition-transform ${open ? "rotate-180" : ""}`}>
      <path d="M1 1l3.5 3.5L8 1" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [mobileServices, setMobileServices] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMega(false);
        setDrawer(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
  }, [drawer]);

  const close = () => {
    setMega(false);
    setDrawer(false);
  };

  const navLink =
    "block cursor-pointer py-5 text-[13px] font-medium uppercase leading-[13px] text-black transition-colors hover:text-[#666] [font-family:'Helvetica_Neue',Helvetica,Roboto,Arial,sans-serif]";

  return (
    <>
      <header
        className={`chrome fixed inset-x-0 top-0 z-[100] flex w-full items-center border-b border-b-[rgba(255,255,255,0.2)] bg-white transition-[padding,box-shadow] duration-200 ${
          scrolled ? "py-3.75 shadow-[0_1px_8px_rgba(0,0,0,0.08)]" : "py-3.75 md:py-5"
        }`}
        data-scrolled={scrolled}
      >
        <div className="mx-auto flex w-full max-w-[90rem] items-center justify-between px-5 md:px-[55px]">
          <Link href="/" title="Adept Technologies" className="flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Adept Technologies" width={945} height={299} className="max-h-[65px] w-auto max-w-full" />
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="m-0 flex list-none p-0 leading-none">
              <li
                className="flex whitespace-nowrap"
                onMouseEnter={() => setMega(true)}
                onMouseLeave={() => setMega(false)}
                onFocus={() => setMega(true)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) setMega(false);
                }}
              >
                <Link href="/" className={`${navLink} flex items-center ${mega ? "!text-[#666]" : ""}`} aria-haspopup="true" aria-expanded={mega} onClick={(e) => { e.preventDefault(); setMega(true); }}>
                  Services
                  <Chevron />
                </Link>
                <div
                  className={`absolute right-[30px] z-[101] bg-[#101010] px-[30px] pb-[30px] pt-7 transition-opacity duration-150 ${
                    scrolled ? "top-[73px]" : "top-[79px]"
                  } ${mega ? "visible opacity-100" : "invisible opacity-0"}`}
                >
                  <div className="flex gap-[60px]">
                    {SERVICE_GROUPS.map((g) => (
                      <div key={g.title}>
                        <div className="mb-[18px] text-[13px] font-bold uppercase leading-4 text-white [font-family:Arial,sans-serif]">{g.title}</div>
                        <ul className="m-0 flex list-none flex-col gap-[11.5px] p-0">
                          {g.links.map((l) => (
                            <li key={l.href}>
                              <Link href={l.href} onClick={close} className="text-[13px] leading-[18px] text-white [font-family:Arial,sans-serif] hover:text-[#afb3be]">
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </li>
              {TOP_LINKS.map((l) => (
                <li key={l.href} className="ml-7.5 flex whitespace-nowrap">
                  <Link href={l.href} className={navLink}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <button type="button" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)} className="flex h-8 w-8 cursor-pointer flex-col items-center justify-center gap-[5px] border-0 bg-transparent p-0 lg:hidden">
            <span className="block h-px w-4 bg-[#08142e]" />
            <span className="block h-px w-4 bg-[#08142e]" />
            <span className="block h-px w-4 bg-[#08142e]" />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-[110] bg-black/30 transition-opacity duration-300 lg:hidden ${drawer ? "visible opacity-100" : "invisible opacity-0"}`} onClick={close} aria-hidden="true" />
      <nav
        aria-label="Mobile"
        inert={!drawer}
        className={`chrome fixed right-0 top-0 z-[111] h-full w-[320px] max-w-[85vw] overflow-y-auto bg-white px-[30px] pt-[45px] transition-transform duration-300 lg:hidden ${drawer ? "translate-x-0" : "translate-x-full"}`}
      >
        <button type="button" aria-label="Close menu" onClick={close} className="absolute right-[30px] top-[30px] cursor-pointer border-0 bg-transparent p-0 text-[#999]">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1" fill="none" />
          </svg>
        </button>
        <ul className="m-0 list-none p-0 [font-family:Arial,sans-serif]">
          <li>
            <button type="button" aria-expanded={mobileServices} onClick={() => setMobileServices((v) => !v)} className="flex w-full cursor-pointer items-center border-0 bg-transparent py-[10px] text-left text-[20px] leading-[26px] text-[#535353]">
              Services
              <Chevron open={mobileServices} />
            </button>
            <div className={`overflow-hidden transition-[max-height] duration-300 ${mobileServices ? "max-h-[700px]" : "max-h-0"}`}>
              {SERVICE_GROUPS.map((g) => (
                <div key={g.title} className="pb-3 pl-3 pt-2">
                  <div className="mb-1 text-[12px] font-bold uppercase text-[#08142e]">{g.title}</div>
                  <ul className="m-0 list-none p-0">
                    {g.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} onClick={close} className="block py-1.5 text-[15px] leading-5 text-[#535353] hover:text-black">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </li>
          {TOP_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={close} className="block py-[10px] text-[20px] leading-[26px] text-[#535353] hover:text-black">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <hr className="mt-[30px] border-0 border-t border-[#ccc]" />
      </nav>
    </>
  );
}
