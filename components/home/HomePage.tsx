import { AtmosphericPreloader } from "@/components/AtmosphericPreloader";
import { Hero } from "./Hero";
import { TickerSection } from "./TickerSection";
import { AboutSection } from "./AboutSection";
import { PortaleSection } from "./PortaleSection";
import { SelectedWorkSection } from "./SelectedWorkSection";
import { PptAndVideoShowcase } from "./PptAndVideoShowcase";
import { KaikiMonumentSection } from "./KaikiMonumentSection";
import { CatWorkflowSection } from "./CatWorkflowSection";
import { ArsenalSection } from "./ArsenalSection";
import { JourneySection } from "./JourneySection";

/**
 * Every section mounts upfront, behind the preloader, so page height and scroll
 * positions are final before the first scroll. Each animation loop still sleeps
 * while its section is off-screen.
 */
export default function HomePage() {
  return (
    <div className="relative min-h-screen text-[#efefe5] overflow-x-hidden">
      {/* 00. INTRO: Atmospheric cloud + rain loading screen on every refresh */}
      <AtmosphericPreloader />

      {/* 01. EXPLORE: Rain Simulation, Interactive Portrait & Ghost Buddy */}
      <Hero />

      {/* Kinetic Dual-Tier Marquee Transition */}
      <TickerSection />

      {/* 02. ABOUT: Services & Candid Portrait (No Ghost Buddy) */}
      <AboutSection />

      {/* Portale 3D Glass Portal & Creator Card Transition */}
      <PortaleSection />

      {/* 03. WORK: Front-End Web Ribbon & 10 Graphic Designs (3D Cylinder) */}
      <SelectedWorkSection />

      {/* 04. STORYTELLING & REEL: 10 Slide Decks (3D Snake) & Featured Video */}
      <PptAndVideoShowcase />

      {/* 05. MONUMENT: 3D KAIKI Sculpt, Mega Mendung Stage & Fisheye Dome */}
      <KaikiMonumentSection />

      {/* Cat Workflow 10.5s Motion Explainer */}
      <CatWorkflowSection />

      {/* 06. ARSENAL: Built With & Platforms Marquee */}
      <ArsenalSection />

      {/* 07. JOURNEY: CV & Experience Timeline */}
      <JourneySection />

      {/* 08. CONTACT + FOOTER: Rendered by SiteShell via Footer.tsx (#contact) */}
    </div>
  );
}
