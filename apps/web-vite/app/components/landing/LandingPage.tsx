"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "./hooks/useLenis";

gsap.registerPlugin(ScrollTrigger);
import { LandingNav } from "./sections/LandingNav";
import { HeroSection } from "./sections/HeroSection";
import { LogoMarquee } from "./sections/LogoMarquee";
import { StatsSection } from "./sections/StatsSection";
import { BentoFeatures } from "./sections/BentoFeatures";
import { ComplianceSection } from "./sections/ComplianceSection";
import { Scrollytelling } from "./sections/Scrollytelling";
import { DashboardPreview } from "./sections/DashboardPreview";
import { Testimonials } from "./sections/Testimonials";
import { IntegrationsSection } from "./sections/IntegrationsSection";
import { PricingPreview } from "./sections/PricingPreview";
import { FAQSection } from "./sections/FAQSection";
import { CTABand } from "./sections/CTABand";
import { Footer } from "./sections/Footer";

export function LandingPage() {
  useLenis();

  return (
    <div className="landing-root dark">
      <LandingNav />
      <main>
        <HeroSection />
        <LogoMarquee />
        <StatsSection />
        <BentoFeatures />
        <ComplianceSection />
        <Scrollytelling />
        <DashboardPreview />
        <Testimonials />
        <IntegrationsSection />
        <PricingPreview />
        <FAQSection />
        <CTABand />
      </main>
      <Footer />
    </div>
  );
}
