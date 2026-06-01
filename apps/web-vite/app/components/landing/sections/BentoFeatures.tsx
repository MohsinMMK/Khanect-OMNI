"use client";

import {
  Gear,
  Stethoscope,
  Buildings,
  Brain,
  ShieldCheck,
  ScrollText as Scroll,
} from "@/components/icons/hugeicons";
import { ScrollReveal } from "../effects/ScrollReveal";
import { GlowCard } from "../effects/GlowCard";
import { cn } from "@khanect/ui/lib/utils";
import { oklchAlpha } from "../lib/color";

const FEATURES = [
  {
    title: "Unified Command Center",
    description:
      "Eliminate data silos across every department. One dashboard for administration, staff, and operations.",
    icon: Gear,
    accent: "var(--land-warm)",
    size: "large",
  },
  {
    title: "Clinical Workflows",
    description:
      "Patient management, treatment planning, and care coordination built for physicians and nurses.",
    icon: Stethoscope,
    accent: "var(--land-primary)",
    size: "medium",
  },
  {
    title: "Facility Intelligence",
    description: "Asset tracking, maintenance alerts, and resource allocation for facility teams.",
    icon: Buildings,
    accent: "var(--land-secondary)",
    size: "medium",
  },
  {
    title: "ABDM Ready",
    description: "Seamless ABHA-based health record connectivity. NDHM compliant out of the box.",
    icon: ShieldCheck,
    accent: "var(--land-primary)",
    size: "small",
  },
  {
    title: "DPDP Compliant",
    description:
      "Patient data protection aligned with Indian law. Consent management and right to erasure.",
    icon: Scroll,
    accent: "var(--land-warm)",
    size: "small",
  },
  {
    title: "AI-Powered Insights",
    description: "Predictive analytics for better outcomes. Catch patterns manual reviews miss.",
    icon: Brain,
    accent: "oklch(0.68 0.14 290)",
    size: "small",
  },
];

export function BentoFeatures() {
  return (
    <section
      id="features"
      className="py-24 px-[clamp(1rem,4vw,3rem)]"
      style={{ background: "var(--land-bg)" }}
    >
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="text-center mb-16">
          <h2
            className="font-bold tracking-tight mb-4"
            style={{
              fontSize: "clamp(1.75rem, 4vw, 3rem)",
              color: "var(--land-text)",
              letterSpacing: "-0.02em",
            }}
          >
            Everything you need,{" "}
            <span style={{ color: "var(--land-primary)" }}>nothing you don&apos;t.</span>
          </h2>
          <p className="mx-auto max-w-xl text-base" style={{ color: "var(--land-text-faint)" }}>
            A complete healthcare operating system designed for the Indian ecosystem.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 auto-rows-[minmax(180px,auto)]">
          {FEATURES.map((feature, i) => {
            const Icon = feature.icon;
            const isLarge = feature.size === "large";
            const isMedium = feature.size === "medium";

            return (
              <ScrollReveal
                key={feature.title}
                delay={i * 0.1}
                className={
                  isLarge
                    ? "md:col-span-2 md:row-span-2"
                    : isMedium
                      ? "md:col-span-1 md:row-span-2"
                      : ""
                }
              >
                <GlowCard
                  glowColor={feature.accent}
                  className={cn("h-full p-6", isLarge ? "md:col-span-2" : "")}
                >
                  <div className="relative z-10 flex flex-col h-full">
                    <div
                      className="flex size-11 items-center justify-center rounded-xl mb-4 transition-transform duration-300 group-hover:rotate-[5deg]"
                      style={{
                        background: oklchAlpha(feature.accent, "12%"),
                        color: feature.accent,
                      }}
                    >
                      <Icon className="size-5" weight="bold" />
                    </div>
                    <h3
                      className="font-semibold mb-2"
                      style={{
                        fontSize: isLarge ? "1.5rem" : "1.125rem",
                        color: "var(--land-text)",
                      }}
                    >
                      {feature.title}
                    </h3>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: "var(--land-text-faint)" }}
                    >
                      {feature.description}
                    </p>
                  </div>
                </GlowCard>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
