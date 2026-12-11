"use client";

import { useEffect, useRef, useState } from "react";

const EMAIL = "mwrifky@gmail.com";

const NAV_LINKS = [
  { label: "Explore", href: "#hero" },
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Arsenal", href: "#skills" },
  { label: "Journey", href: "#journey" },
];

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://instagram.com/mrifkywicaksana" },
  { label: "GitHub", href: "https://github.com/maskaiki" },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/search/results/all/?keywords=Mohammad%20Rifky%20Wicaksana",
  },
];

export function Footer() {
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef<number>(0);

  useEffect(() => () => window.clearTimeout(resetTimerRef.current), []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
      return;
    }
    setCopied(true);
    window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <footer
      id="contact"
      className="relative w-full bg-[#f4f4ed] px-4 sm:px-8 lg:px-12 pt-10 pb-8 scroll-mt-10"
    >
      <div className="relative rounded-[2rem] bg-[#111112] text-[#f4f4ed] overflow-hidden">
        {/* Topographic Lines Inside Footer */}
        <div
          className="absolute inset-0 pointer-events-none opacity-15"
          style={{
            backgroundImage:
              "url('/assets/shared/67dbeba158707fa1cd5e5e45_blobs_footer_1.svg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          aria-hidden="true"
        />

        <div className="relative px-6 sm:px-12 lg:px-16 xl:px-24 pt-24 sm:pt-32 pb-10 sm:pb-14">
          <h2 className="font-display text-5xl sm:text-7xl md:text-8xl xl:text-9xl font-black uppercase tracking-tight leading-[0.92] text-center text-[#f4f4ed] max-w-6xl mx-auto text-balance">
            LET&rsquo;S BUILD YOUR{" "}
            <span className="font-brier italic font-normal text-[#0055FF]">
              portfolio
            </span>{" "}
            WEB.
          </h2>

          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center justify-center min-w-[17rem] px-8 py-4 bg-[#f4f4ed] hover:bg-[#0055FF] hover:text-white text-[#111112] transition-colors cursor-pointer"
              aria-label={`Copy email address ${EMAIL}`}
            >
              <span aria-live="polite" className="font-display text-xs font-extrabold uppercase tracking-wider">
                {copied ? "Email Copied" : EMAIL}
              </span>
            </button>

            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex items-center px-7 py-4 bg-[#0055FF] hover:bg-[#f4f4ed] !text-white hover:!text-[#111112] transition-colors"
            >
              <span className="font-display text-xs font-extrabold uppercase tracking-wider">
                Send Email <span aria-hidden="true">↗</span>
              </span>
            </a>
          </div>

          <div className="mt-24 sm:mt-32 flex flex-col lg:flex-row items-center justify-between gap-8">
            <nav
              aria-label="Footer"
              className="flex flex-wrap justify-center gap-x-8 gap-y-3"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="!text-[#f4f4ed] hover:!text-[#38bdf8] transition-colors"
                >
                  <span className="font-display text-sm font-extrabold uppercase tracking-[0.14em]">
                    {item.label}
                  </span>
                </a>
              ))}
            </nav>

            <div className="flex flex-wrap justify-center gap-x-8 gap-y-3">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="!text-[#f4f4ed] hover:!text-[#38bdf8] transition-colors"
                >
                  <span className="font-display text-xl sm:text-2xl font-black uppercase tracking-tight">
                    {item.label} <span aria-hidden="true">↗</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Copyright & Back to Top */}
      <div className="px-2 sm:px-4 mt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[#111112] font-display text-[11px] font-extrabold uppercase tracking-wider">
        <span>© 2026 KAIKI</span>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="hover:text-[#0055FF] transition-colors cursor-pointer"
        >
          <span className="font-display text-[11px] font-extrabold uppercase tracking-wider">
            Back to Top <span aria-hidden="true">↑</span>
          </span>
        </button>
      </div>
    </footer>
  );
}
