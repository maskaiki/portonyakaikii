"use client";

import React, { useState, useEffect, useRef } from "react";

const NAV_LINKS = [
  { label: "Explore", href: "#hero" },
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Arsenal", href: "#skills" },
  { label: "Journey", href: "#journey" },
  { label: "Contact", href: "#contact" },
] as const;

function MagneticButton({
  children,
  href,
  className,
}: {
  children: React.ReactNode;
  href: string;
  className?: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate3d(${(dx * 0.28).toFixed(2)}px, ${(dy * 0.28).toFixed(2)}px, 0)`;
    };
    const onLeave = () => {
      el.style.transform = "translate3d(0, 0, 0)";
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <a
      ref={ref}
      href={href}
      className={className}
      style={{ transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)" }}
    >
      {children}
    </a>
  );
}

export function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const isScrolledRef = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      const isPast = window.scrollY > 40;
      if (isPast !== isScrolledRef.current) {
        isScrolledRef.current = isPast;
        setScrolled(isPast);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const sections = ["hero", "about", "work", "skills", "journey", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
      }
    );

    const observeSections = () => {
      observer.disconnect();
      sections.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    };

    observeSections();
    window.addEventListener("kaiki:sections-mounted", observeSections);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("kaiki:sections-mounted", observeSections);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header className="fixed top-3 sm:top-5 inset-x-0 z-50 px-5 sm:px-10 lg:px-14 xl:px-20 flex items-center justify-between pointer-events-none transition-all duration-300">
        {/* Left: Magnetic RW Monogram */}
        <MagneticButton
          href="#hero"
          className={`pointer-events-auto flex items-center select-none transition-colors duration-300 px-4 py-2 border ${
            scrolled
              ? "bg-[#111112]/90 backdrop-blur-2xl border-white/15 !text-[#f4f4ed]"
              : "bg-white/70 backdrop-blur-2xl border-white/90 !text-[#111112]"
          }`}
        >
          <div className="flex items-baseline tracking-tighter leading-none">
            <span className="font-display text-xl sm:text-2xl font-black tracking-tight text-[#0055FF]">
              R
            </span>
            <span className="font-brier italic text-xl sm:text-2xl font-bold -ml-0.5">
              W
            </span>
          </div>
        </MagneticButton>

        {/* Right: Architectural Site Nav */}
        <div
          className={`pointer-events-auto flex items-center gap-1.5 p-1.5 transition-all duration-300 border ${
            scrolled
              ? "bg-[#111112]/90 backdrop-blur-2xl border-white/15 shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
              : "site-nav-glass"
          }`}
        >
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map(({ label, href }) => {
              const sectionId = href.replace("#", "");
              const isActive = activeSection === sectionId;
              return (
                <a
                  key={href}
                  href={href}
                  className={`group relative overflow-hidden site-nav-link ${
                    isActive
                      ? scrolled
                        ? "!bg-[#f4f4ed] !text-[#111112] !border-[#f4f4ed]"
                        : "site-nav-link--active"
                      : scrolled
                      ? "!bg-white/5 hover:!bg-white/15 !text-[#f4f4ed] !border-white/10"
                      : ""
                  }`}
                >
                  <span className="relative block overflow-hidden h-[14px] leading-[14px]">
                    <span className="block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
                      {label}
                    </span>
                    <span className="absolute inset-0 block translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 text-[#0055FF]">
                      {label}
                    </span>
                  </span>
                </a>
              );
            })}
          </nav>

          <MagneticButton
            href="#contact"
            className={`inline-flex items-center justify-center px-5 py-2 font-display text-xs font-black uppercase tracking-wider transition-colors duration-200 ${
              scrolled
                ? "bg-[#0055FF] hover:bg-[#f4f4ed] !text-white hover:!text-[#111112]"
                : "bg-[#111112] !text-[#f4f4ed] hover:bg-[#0055FF] hover:!text-white"
            }`}
          >
            Connect
          </MagneticButton>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className={`w-9 h-9 flex flex-col items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
              scrolled
                ? "border border-white/20 bg-white/10 text-white"
                : "border border-black/15 bg-white/60 text-[#111112]"
            }`}
            aria-label="Toggle Menu"
            aria-expanded={menuOpen}
          >
            <span
              className={`w-4 h-[2px] transition-all duration-300 ${
                menuOpen ? "rotate-45 translate-y-1 bg-[#0055FF]" : "bg-current"
              }`}
            />
            <span
              className={`w-4 h-[2px] transition-all duration-300 ${
                menuOpen ? "-rotate-45 -translate-y-1 bg-[#0055FF]" : "bg-current"
              }`}
            />
          </button>
        </div>
      </header>

      {/* Fullscreen Drawer (CSS transitions, zero framer-motion runtime) */}
      <div
        aria-hidden={!menuOpen}
        style={{
          clipPath: menuOpen ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)",
          visibility: menuOpen ? "visible" : "hidden",
          transition:
            "clip-path 550ms cubic-bezier(0.16, 1, 0.3, 1), visibility 550ms",
        }}
        className={`fixed inset-0 z-40 bg-[#111112] text-[#f4f4ed] flex flex-col justify-between px-6 sm:px-12 lg:px-20 py-24 overflow-y-auto ${
          menuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div className="w-full pt-8">
          <span className="font-display text-xs font-extrabold tracking-[0.2em] text-[#f4f4ed] uppercase mb-8 block">
            Navigation
          </span>
          <nav className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2">
            {NAV_LINKS.map(({ label, href }, i) => (
              <a
                key={href}
                href={href}
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => setMenuOpen(false)}
                style={{
                  opacity: menuOpen ? 1 : 0,
                  transform: menuOpen
                    ? "translate3d(0, 0, 0)"
                    : "translate3d(0, 24px, 0)",
                  transition:
                    "opacity 400ms ease, transform 400ms cubic-bezier(0.16, 1, 0.3, 1)",
                  transitionDelay: menuOpen ? `${100 + i * 50}ms` : "0ms",
                }}
                className="group flex items-baseline justify-between py-4 hover:border-[#0055FF] transition-colors"
              >
                <span className="font-display text-5xl sm:text-7xl font-black uppercase text-[#f4f4ed] group-hover:text-[#0055FF] group-hover:translate-x-4 transition-all duration-300">
                  {label}
                </span>
                <span className="font-brier italic text-2xl text-[#0055FF] group-hover:text-white transition-colors">
                  0{i + 1}
                </span>
              </a>
            ))}
          </nav>
        </div>

        <div className="w-full pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="font-sans text-sm text-[#f4f4ed]">
            Mohammad Rifky Wicaksana · Visual Front-End Creator
          </p>
          <a
            href="#contact"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
            className="px-6 py-3 bg-[#f4f4ed] !text-[#111112] font-display text-xs font-black uppercase tracking-wider hover:bg-[#0055FF] hover:!text-white transition-colors"
          >
            Start a Project
          </a>
        </div>
      </div>
    </>
  );
}
