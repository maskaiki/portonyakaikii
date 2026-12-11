"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { Spotlight } from "@/components/shared/Spotlight";
import { IMAGE_QUALITY, IMAGE_SIZES, WEB_PREVIEW_IMAGES } from "@/lib/assetPreloader";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FrontEndWebRibbon, type WebProjectItem } from "./FrontEndWebRibbon";
import { attachClosedByFallback, closeTopLayer } from "@/lib/topLayerDialog";

const WEB_PROJECTS: WebProjectItem[] = [
  {
    id: "web-agra",
    num: "01",
    title: "AGRA Center",
    description:
      "Platform belajar mandiri dan asesmen adaptif TKA jenjang SMP berbasis mastery learning.",
    previewImage: WEB_PREVIEW_IMAGES.agra,
    liveUrl: "https://agra.center",
  },
  {
    id: "web-utbex",
    num: "02",
    title: "UTBEX Indonesia",
    description:
      "Website social enterprise dan pusat pengembangan ekonomi kreatif desa di Malang Selatan.",
    previewImage: WEB_PREVIEW_IMAGES.utbex,
    liveUrl: "https://utbex.id",
  },
  {
    id: "web-ukaisya",
    num: "03",
    title: "Ukaisya",
    description:
      "Website katalog produk dan pemesanan produsen gula merah tebu murni asal Kediri untuk pasar retail & HORECA.",
    previewImage: WEB_PREVIEW_IMAGES.ukaisya,
    liveUrl: "https://ukaisya.id",
  },
  {
    id: "web-asc",
    num: "04",
    title: "UKM ASC UM",
    description:
      "Portal profil, program pembinaan, dan agenda resmi UKM Al-Qur'an Study Club Universitas Negeri Malang.",
    previewImage: WEB_PREVIEW_IMAGES.asc,
    liveUrl: "https://ormawa.um.ac.id/asc-ukm/",
  },
  {
    id: "web-synqra",
    num: "05",
    title: "SYNQRA",
    description:
      "Platform manajemen pengetahuan keandalan dan keselamatan proses berbasis bukti untuk Unit 11 CDU di kilang Pertamina RU VI Balongan.",
    previewImage: WEB_PREVIEW_IMAGES.synqra,
    liveUrl: "https://synqra-iota.vercel.app/",
  },
];

const GRAPHIC_DESIGNS = [
  { id: 1, title: "Mahasiswa Berprestasi Semester Ganjil", image: "/assets/designs/design-1.webp" },
  { id: 2, title: "Rekap Kabar Juara ASC 2026", image: "/assets/designs/design-2.webp" },
  { id: 3, title: "Mahasiswa Berprestasi Semester Genap", image: "/assets/designs/design-3.webp" },
  { id: 4, title: "AKSI Indosiar 2026 Support Poster", image: "/assets/designs/design-4.webp" },
  { id: 5, title: "Tahun Baru Islam 1 Muharram 1448 H", image: "/assets/designs/design-5.webp" },
  { id: 6, title: "Maulid Nabi 1448 H · ASC UM", image: "/assets/designs/design-6.webp" },
  { id: 7, title: "SYIAR UKM ASC 2026", image: "/assets/designs/design-7.webp" },
  { id: 8, title: "Halalbihalal Keluarga Besar ASC 2026", image: "/assets/designs/design-8.webp" },
  { id: 9, title: "Sema'an Akbar & Lailatul Qiro'ah", image: "/assets/designs/design-9.webp" },
  { id: 10, title: "Choose Your June Cat · ASC UM", image: "/assets/designs/design-10.webp" },
];

export function SelectedWorkSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const webGridRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cylinderStageRef = useRef<HTMLDivElement>(null);
  const activeTitleRef = useRef<HTMLParagraphElement>(null);

  const rotationRef = useRef({ y: 0 });
  const targetYRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const startXRef = useRef(0);
  const pauseUntilRef = useRef(0);
  const activeIdxRef = useRef(0);

  const [inspectedPoster, setInspectedPoster] = useState<(typeof GRAPHIC_DESIGNS)[0] | null>(null);
  const posterDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = posterDialogRef.current;
    if (!dialog) return;

    const onCancel = (e: Event) => {
      e.preventDefault();
      void closeTopLayer(dialog);
    };
    const onClose = () => {
      dialog.returnValue = "";
      setInspectedPoster(null);
    };
    const detachFallback = attachClosedByFallback(dialog, () => {
      void closeTopLayer(dialog);
    });

    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("close", onClose);
    return () => {
      detachFallback();
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("close", onClose);
    };
  }, []);

  useEffect(() => {
    const dialog = posterDialogRef.current;
    if (!dialog || !inspectedPoster) return;
    dialog.removeAttribute("data-closing");
    if (!dialog.open) dialog.showModal();
  }, [inspectedPoster]);

  const count = GRAPHIC_DESIGNS.length;
  const angleStep = 360 / count;
  const radius = 580;

  // Direct DOM highlight update with smooth GSAP flip to prevent full React tree re-renders
  const updateActiveCardVisuals = useCallback(
    (activeIdx: number) => {
      if (activeTitleRef.current) {
        activeTitleRef.current.textContent = GRAPHIC_DESIGNS[activeIdx]?.title || "";
        gsap.fromTo(
          activeTitleRef.current,
          { y: 6, opacity: 0.5 },
          { y: 0, opacity: 1, duration: 0.25, ease: "power2.out" }
        );
      }
      if (ringRef.current) {
        const cards = ringRef.current.children;
        for (let i = 0; i < cards.length; i++) {
          const card = cards[i] as HTMLElement;
          if (i === activeIdx) {
            card.classList.add(
              "border-white/80",
              "shadow-[inset_0_1px_2px_rgba(255,255,255,0.85),0_26px_60px_rgba(0,85,255,0.35)]"
            );
            card.classList.remove("border-white/20", "shadow-[0_20px_45px_rgba(0,0,0,0.8)]");
          } else {
            card.classList.remove(
              "border-white/80",
              "shadow-[inset_0_1px_2px_rgba(255,255,255,0.85),0_26px_60px_rgba(0,85,255,0.35)]"
            );
            card.classList.add("border-white/20", "shadow-[0_20px_45px_rgba(0,0,0,0.8)]");
          }
        }
      }
    },
    []
  );

  // Continuous Auto-Spin Loop (Pauses when off-screen, zero React state re-renders!)
  useEffect(() => {
    let rafId: number;
    let isVisible = false;

    const tick = (now: number) => {
      if (!isVisible) return;
      rafId = requestAnimationFrame(tick);
      if (!isDraggingRef.current && now > pauseUntilRef.current) {
        targetYRef.current -= 0.15;
      }
      rotationRef.current.y += (targetYRef.current - rotationRef.current.y) * 0.09;
      if (ringRef.current) {
        ringRef.current.style.transform = `rotateY(${rotationRef.current.y}deg)`;
      }
      const norm = Math.round(-rotationRef.current.y / angleStep);
      const wrapped = ((norm % count) + count) % count;
      if (activeIdxRef.current !== wrapped) {
        activeIdxRef.current = wrapped;
        updateActiveCardVisuals(wrapped);
      }
    };

    const targetEl = cylinderStageRef.current || sectionRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        if (visible && !isVisible) {
          isVisible = true;
          rafId = requestAnimationFrame(tick);
        } else if (!visible && isVisible) {
          isVisible = false;
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.05 }
    );

    if (targetEl) observer.observe(targetEl);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [angleStep, count, updateActiveCardVisuals]);

  const goToCardIndex = useCallback(
    (targetIdx: number) => {
      pauseUntilRef.current = performance.now() + 3000;
      const currentStep = Math.round(-targetYRef.current / angleStep);
      const currentWrapped = ((currentStep % count) + count) % count;
      let diff = targetIdx - currentWrapped;
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;
      targetYRef.current = (currentStep + diff) * -angleStep;
    },
    [angleStep, count]
  );

  // Reversible Scroll In/Out Animations for Section Elements
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { y: 50, opacity: 0.15 },
          {
            y: 0,
            opacity: 1,
            ease: "power2.out",
            immediateRender: false,
            scrollTrigger: {
              trigger: headerRef.current,
              start: "top 88%",
              end: "top 35%",
              scrub: 0.4,
            },
          }
        );
      }

      if (webGridRef.current) {
        gsap.fromTo(
          webGridRef.current,
          { y: 50, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            ease: "power2.out",
            immediateRender: false,
            scrollTrigger: {
              trigger: webGridRef.current,
              start: "top 88%",
              end: "top 40%",
              scrub: 0.45,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    pauseUntilRef.current = performance.now() + 3000;
    startXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - startXRef.current;
    if (Math.abs(dx) > 4) dragMovedRef.current = true;
    startXRef.current = e.clientX;
    targetYRef.current += dx * 0.3;
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    pauseUntilRef.current = performance.now() + 2500;
    targetYRef.current = Math.round(targetYRef.current / angleStep) * angleStep;
  };

  const spinByStep = (dir: number) => {
    pauseUntilRef.current = performance.now() + 3000;
    const snapped = Math.round(targetYRef.current / angleStep) * angleStep;
    targetYRef.current = snapped + dir * angleStep;
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      className="section-stage relative w-full py-28 lg:py-40 bg-[#0d1017] text-[#f4f4ed] overflow-hidden"
    >
      {/* Architectural Wall Split Background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(125deg, #0b0d13 0%, #101829 48%, #0d1017 48.1%, #090b10 100%)",
        }}
      />

      {/* Ambient Blue & Ice Gallery Spotlights */}
      <Spotlight rgb="0, 85, 255" alpha={0.12} size={520} blur={150} position={{ top: "12%", left: "18%" }} />
      <Spotlight rgb="56, 189, 248" alpha={0.1} size={480} blur={160} position={{ top: "48%", right: "12%" }} />

      {/* Top 3D Paper-Cut Layered Wave Relief Divider */}
      <div className="absolute top-0 inset-x-0 w-full overflow-hidden leading-none pointer-events-none z-20">
        <svg viewBox="0 0 1440 110" preserveAspectRatio="none" className="w-full h-12 sm:h-20">
          <path
            d="M0,0 L1440,0 L1440,45 C1180,105 920,10 640,65 C360,115 160,35 0,75 Z"
            fill="#dce6f7"
            opacity="0.35"
          />
          <path
            d="M0,0 L1440,0 L1440,28 C1120,82 860,0 560,48 C280,92 120,20 0,52 Z"
            fill="#f4f4ed"
          />
        </svg>
      </div>

      {/* Full-Width Architectural Grid Lines */}
      <div className="absolute inset-0 pointer-events-none grid grid-cols-4 lg:grid-cols-12 px-5 sm:px-10 lg:px-14 xl:px-20 opacity-[0.04]">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="border-r border-white h-full first:border-l" />
        ))}
      </div>

      <div className="w-full px-5 sm:px-10 lg:px-14 xl:px-20 relative z-10 space-y-28 pt-8">
        <div ref={headerRef} className="will-change-transform">
          <h2 className="font-display text-4xl sm:text-6xl lg:text-8xl font-black uppercase tracking-tight text-[#f4f4ed] leading-[0.92]">
            WEB, VISUALS &amp; <br />
            <span className="font-brier italic font-normal text-[#0055FF]">
              motion archive.
            </span>
          </h2>
        </div>

        {/* ── PART 1: 4 WEB PROJECTS (16:9 Curved WebGL Kinetic Ribbon) ─ */}
        <div id="work-web" ref={webGridRef} className="will-change-transform">
          <FrontEndWebRibbon projects={WEB_PROJECTS} />
        </div>

        {/* ── PART 2: 10 GRAPHIC DESIGNS (Exact 3:4 Liquid Glass Cylinder) ─ */}
        <div id="work-posters">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <h3 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#f4f4ed]">
              Graphic Design{" "}
              <span className="font-brier italic font-normal text-[#0055FF] lowercase ml-1">
                ({count})
              </span>
            </h3>

            <div className="flex items-center gap-3">
              <button
                onClick={() => spinByStep(1)}
                className="px-4 py-2 bg-white/5 backdrop-blur-md border border-white/20 hover:border-[#38bdf8] text-xs font-display font-extrabold uppercase tracking-wider text-[#f4f4ed] transition-colors cursor-pointer"
                aria-label="Spin 3D poster cylinder left"
              >
                ← Spin Left
              </button>
              <button
                onClick={() => spinByStep(-1)}
                className="px-4 py-2 bg-white/5 backdrop-blur-md border border-white/20 hover:border-[#38bdf8] text-xs font-display font-extrabold uppercase tracking-wider text-[#f4f4ed] transition-colors cursor-pointer"
                aria-label="Spin 3D poster cylinder right"
              >
                Spin Right →
              </button>
            </div>
          </div>

          {/* Exact 3:4 Unclipped Liquid Glass 3D Cylinder Stage */}
          <div
            ref={cylinderStageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="relative w-full h-[560px] sm:h-[640px] py-10 flex items-center justify-center overflow-x-clip overflow-y-visible select-none cursor-grab active:cursor-grabbing"
            style={{ perspective: "2600px" }}
          >
            {/* Outer Ring Locked to Exact 3:4 Proportions */}
            <div
              ref={ringRef}
              className="relative w-[255px] h-[340px] sm:w-[285px] sm:h-[380px]"
              style={{ transformStyle: "preserve-3d" }}
            >
              {GRAPHIC_DESIGNS.map((item, i) => {
                const angle = i * angleStep;
                const isInitial = i === 0;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (!dragMovedRef.current) {
                        goToCardIndex(i);
                        setInspectedPoster(item);
                      }
                    }}
                    style={{
                      transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                      transformStyle: "preserve-3d",
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                    }}
                    className={`graphic-cylinder-card absolute inset-0 w-full h-full rounded-[24px] p-2 bg-[#121622]/90 border transition-[border-color,box-shadow] duration-200 overflow-hidden group will-change-transform cursor-pointer ${
                      isInitial
                        ? "border-white/80 shadow-[inset_0_1px_2px_rgba(255,255,255,0.85),0_26px_60px_rgba(0,85,255,0.35)]"
                        : "border-white/20 shadow-[0_20px_45px_rgba(0,0,0,0.8)]"
                    }`}
                  >
                    {/* Liquid Glass Specular Sheen */}
                    <div
                      className="pointer-events-none absolute inset-0 z-20 rounded-[24px] opacity-40 group-hover:opacity-75 transition-opacity"
                      style={{
                        background:
                          "linear-gradient(135deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.05) 40%, transparent 65%, rgba(255,255,255,0.2) 100%)",
                      }}
                    />

                    {/* Full-Width & Full-Height 3:4 Poster Image */}
                    <div className="relative w-full h-full rounded-[18px] overflow-hidden bg-[#10131a]">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes={IMAGE_SIZES.poster}
                        quality={IMAGE_QUALITY}
                        className="object-cover pointer-events-none block group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Poster Title Readout with Inspect Button */}
          <div className="text-center mt-3 flex flex-col items-center">
            <p
              ref={activeTitleRef}
              className="font-display text-lg sm:text-xl font-black uppercase text-[#f4f4ed] mt-1"
            >
              {GRAPHIC_DESIGNS[0]?.title}
            </p>
            <button
              onClick={() => {
                const current = GRAPHIC_DESIGNS[activeIdxRef.current] || GRAPHIC_DESIGNS[0];
                setInspectedPoster(current);
              }}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/10 hover:bg-[#0055FF] text-[#f4f4ed] hover:text-white font-display text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <span>Inspect Poster</span>
              <span>↗</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── POSTER INSPECTION LIGHTBOX DIALOG (NATIVE TOP-LAYER) ─────── */}
      <dialog
        ref={posterDialogRef}
        aria-labelledby="poster-modal-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="work-modal w-full max-w-lg"
      >
        {inspectedPoster && (
          <div className="relative w-full bg-[#111112] border border-white/20 rounded-[28px] overflow-hidden shadow-2xl p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
              <h1
                id="poster-modal-title"
                className="font-display text-lg sm:text-xl font-black uppercase text-[#f4f4ed]"
              >
                {inspectedPoster.title}
              </h1>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  if (posterDialogRef.current) {
                    void closeTopLayer(posterDialogRef.current);
                  }
                }}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#0055FF] text-[#f4f4ed] hover:text-white flex items-center justify-center font-display font-bold transition-colors cursor-pointer shrink-0"
                aria-label="Close poster inspection"
              >
                ✕
              </button>
            </div>

            <div className="relative w-full aspect-[3/4] max-h-[calc(90dvh-7rem)] rounded-[18px] overflow-hidden bg-[#111112]">
              <Image
                src={inspectedPoster.image}
                alt={inspectedPoster.title}
                fill
                sizes="(max-width: 640px) 95vw, 500px"
                quality={IMAGE_QUALITY}
                className="object-contain"
              />
            </div>

          </div>
        )}
      </dialog>

    </section>
  );
}
