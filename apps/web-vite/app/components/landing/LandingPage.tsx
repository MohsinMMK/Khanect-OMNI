"use client";

import { useLenis } from "./hooks/useLenis";
import { LandingNav } from "./sections/LandingNav";
import { HeroSection } from "./sections/HeroSection";
import { LogoMarquee } from "./sections/LogoMarquee";
import { StatsSection } from "./sections/StatsSection";
import { BentoFeatures } from "./sections/BentoFeatures";
import { Scrollytelling } from "./sections/Scrollytelling";
import { Testimonials } from "./sections/Testimonials";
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
        <Scrollytelling />
        <Testimonials />
        <PricingPreview />
        <FAQSection />
        <CTABand />
      </main>
      <Footer />
    </div>
  );
}
