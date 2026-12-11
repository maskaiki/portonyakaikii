"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AtmosphericPreloader } from "@/components/AtmosphericPreloader";
import { Hero } from "./Hero";

const TickerSection = dynamic(
  () => import("./TickerSection").then((m) => m.TickerSection),
  {
    ssr: false,
    loading: () => (
      <section className="min-h-[260px] bg-[#111112]" aria-label="Kinetic Marquee" />
    ),
  }
);
const AboutSection = dynamic(
  () => import("./AboutSection").then((m) => m.AboutSection),
  {
    ssr: false,
    loading: () => (
      <section id="about" className="min-h-[1200px] bg-[#f4f4ed]" aria-label="About" />
    ),
  }
);
const PortaleSection = dynamic(
  () => import("./PortaleSection").then((m) => m.PortaleSection),
  {
    ssr: false,
    loading: () => (
      <section className="min-h-[100vh] bg-[#0a0d14]" aria-label="Portale Showcase" />
    ),
  }
);
const SelectedWorkSection = dynamic(
  () => import("./SelectedWorkSection").then((m) => m.SelectedWorkSection),
  {
    ssr: false,
    loading: () => (
      <section id="work" className="min-h-[1800px] bg-[#0a0d14]" aria-label="Selected Work" />
    ),
  }
);
const PptAndVideoShowcase = dynamic(
  () => import("./PptAndVideoShowcase").then((m) => m.PptAndVideoShowcase),
  {
    ssr: false,
    loading: () => (
      <section className="min-h-[1400px] bg-[#0a0d14]" aria-label="Storytelling and Video Reel" />
    ),
  }
);
const KaikiMonumentSection = dynamic(
  () => import("./KaikiMonumentSection").then((m) => m.KaikiMonumentSection),
  {
    ssr: false,
    loading: () => (
      <section className="min-h-[1200px] bg-[#0d1017]" aria-label="Monument Archive" />
    ),
  }
);
const CatWorkflowSection = dynamic(
  () => import("./CatWorkflowSection").then((m) => m.CatWorkflowSection),
  {
    ssr: false,
    loading: () => (
      <section className="min-h-[900px] bg-[#0a0d14]" aria-label="Workflow Explainer" />
    ),
  }
);
const ArsenalSection = dynamic(
  () => import("./ArsenalSection").then((m) => m.ArsenalSection),
  {
    ssr: false,
    loading: () => (
      <section id="skills" className="min-h-[900px] bg-[#0d1017]" aria-label="Arsenal" />
    ),
  }
);
const JourneySection = dynamic(
  () => import("./JourneySection").then((m) => m.JourneySection),
  {
    ssr: false,
    loading: () => (
      <section id="journey" className="min-h-[1100px] bg-[#f4f4ed]" aria-label="Journey" />
    ),
  }
);

interface LazySectionProps {
  anchorId?: string;
  label: string;
  placeholderClassName: string;
  rootMargin?: string;
  children: React.ReactNode;
}

/**
 * Mounts each below-the-fold section only when the user scrolls near it
 * (or jumps directly to its #hash anchor). Every dynamic import retains the
 * same min-height loading skeleton so unmounted sections below never collapse
 * upward into the IntersectionObserver rootMargin.
 */
function LazySection({
  anchorId,
  label,
  placeholderClassName,
  rootMargin = "450px 0px",
  children,
}: LazySectionProps) {
  const hostRef = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) {
      window.dispatchEvent(new Event("kaiki:sections-mounted"));
      return;
    }

    const mountNow = () => setMounted(true);

    const onHashChange = () => {
      if (anchorId && window.location.hash === `#${anchorId}`) {
        mountNow();
      }
    };

    if (anchorId && window.location.hash === `#${anchorId}`) {
      const id = requestAnimationFrame(mountNow);
      return () => cancelAnimationFrame(id);
    }

    const el = hostRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          mountNow();
        }
      },
      { rootMargin }
    );
    io.observe(el);
    window.addEventListener("hashchange", onHashChange);

    return () => {
      io.disconnect();
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [mounted, anchorId, rootMargin]);

  if (mounted) return <>{children}</>;

  return (
    <section
      ref={hostRef}
      id={anchorId}
      className={placeholderClassName}
      aria-label={label}
    />
  );
}

export default function HomePage() {
  return (
    <div className="relative min-h-screen text-[#efefe5] overflow-x-hidden">
      {/* 00. INTRO: Atmospheric cloud + rain loading screen on every refresh */}
      <AtmosphericPreloader />

      {/* 01. EXPLORE: Rain Simulation, Interactive Portrait & Ghost Buddy */}
      <Hero />

      {/* Kinetic Dual-Tier Marquee Transition */}
      <LazySection
        label="Kinetic Marquee"
        placeholderClassName="min-h-[260px] bg-[#111112]"
        rootMargin="150px 0px"
      >
        <TickerSection />
      </LazySection>

      {/* 02. ABOUT: Services & Candid Portrait (No Ghost Buddy) */}
      <LazySection
        anchorId="about"
        label="About"
        placeholderClassName="min-h-[1200px] bg-[#f4f4ed]"
        rootMargin="200px 0px"
      >
        <AboutSection />
      </LazySection>

      {/* Portale 3D Glass Portal & Creator Card Transition */}
      <LazySection
        label="Portale Showcase"
        placeholderClassName="min-h-[100vh] bg-[#0a0d14]"
      >
        <PortaleSection />
      </LazySection>

      {/* 03. WORK: Front-End Web Ribbon & 10 Graphic Designs (3D Cylinder) */}
      <LazySection
        anchorId="work"
        label="Selected Work"
        placeholderClassName="min-h-[1800px] bg-[#0a0d14]"
      >
        <SelectedWorkSection />
      </LazySection>

      {/* 04. STORYTELLING & REEL: 10 Slide Decks (3D Snake) & Featured Video */}
      <LazySection
        label="Storytelling and Video Reel"
        placeholderClassName="min-h-[1400px] bg-[#0a0d14]"
      >
        <PptAndVideoShowcase />
      </LazySection>

      {/* 05. MONUMENT: 3D KAIKI Sculpt, Mega Mendung Stage & Fisheye Dome */}
      <LazySection
        label="Monument Archive"
        placeholderClassName="min-h-[1200px] bg-[#0d1017]"
      >
        <KaikiMonumentSection />
      </LazySection>

      {/* Cat Workflow 10.5s Motion Explainer */}
      <LazySection
        label="Workflow Explainer"
        placeholderClassName="min-h-[900px] bg-[#0a0d14]"
      >
        <CatWorkflowSection />
      </LazySection>

      {/* 06. ARSENAL: Built With & Platforms Marquee */}
      <LazySection
        anchorId="skills"
        label="Arsenal"
        placeholderClassName="min-h-[900px] bg-[#0d1017]"
      >
        <ArsenalSection />
      </LazySection>

      {/* 07. JOURNEY: CV & Experience Timeline */}
      <LazySection
        anchorId="journey"
        label="Journey"
        placeholderClassName="min-h-[1100px] bg-[#f4f4ed]"
      >
        <JourneySection />
      </LazySection>

      {/* 08. CONTACT + FOOTER: Rendered by SiteShell via Footer.tsx (#contact) */}
    </div>
  );
}
