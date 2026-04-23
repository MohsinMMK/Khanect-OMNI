"use client";

import { Gear, Stethoscope, Buildings, Brain, ShieldCheck, Scroll } from "@phosphor-icons/react";
import { ScrollReveal } from "../effects/ScrollReveal";

const FEATURES = [
  {
    title: "Unified Command Center",
    description: "Administration, staff management, and operational oversight from one powerful dashboard.",
    icon: Gear,
    accent: "oklch(0.75 0.15 78)",
    size: "large",
  },
  {
    title: "Clinical Workflows",
    description: "Patient management, treatment planning, and care coordination built for physicians.",
    icon: Stethoscope,
    accent: "oklch(0.72 0.18 165)",
    size: "medium",
  },
  {
    title: "Facility Intelligence",
    description: "Asset tracking, maintenance alerts, and resource allocation for facility teams.",
    icon: Buildings,
    accent: "oklch(0.65 0.15 230)",
    size: "medium",
  },
  {
    title: "ABDM Ready",
    description: "Seamless ABHA-based health record connectivity.",
    icon: ShieldCheck,
    accent: "oklch(0.72 0.18 165)",
    size: "small",
  },
  {
    title: "DPDP Compliant",
    description: "Patient data protection aligned with Indian law.",
    icon: Scroll,
    accent: "oklch(0.75 0.14 78)",
    size: "small",
  },
  {
    title: "AI-Powered Insights",
    description: "Predictive analytics for better outcomes.",
    icon: Brain,
    accent: "oklch(0.68 0.14 290)",
    size: "small",
  },
];

export function BentoFeatures() {
  return (
    <section id="features" className="py-24 px-[clamp(1rem,4vw,3rem)]" style={{ background: "oklch(0.06 0.01 230)" }}>
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="text-center mb-16">
          <h2
            className="font-bold tracking-tight mb-4"
            style={{ fontSize: "clamp(1.75rem, 4vw, 3rem)", color: "oklch(0.97 0.005 90)" }}
          >
            Everything you need,{" "}
            <span style={{ color: "oklch(0.72 0.18 165)" }}>nothing you don&apos;t.</span>
          </h2>
          <p className="mx-auto max-w-xl text-base" style={{ color: "oklch(0.55 0.012 220)" }}>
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
                  isLarge ? "md:col-span-2 md:row-span-2" : isMedium ? "md:col-span-1 md:row-span-2" : ""
                }
              >
                <div
                  className="group relative h-full rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 overflow-hidden"
                  style={{
                    background: "oklch(0.09 0.01 225 / 80%)",
                    borderColor: "oklch(1 0 0 / 8%)",
                  }}
                >
                  {/* Glow on hover */}
                  <div
                    className="absolute -top-20 left-1/2 -translate-x-1/2 size-40 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ background: feature.accent.replace(")", " / 20%)") }}
                  />

                  {/* Border glow on hover */}
                  <div
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{ boxShadow: `inset 0 0 0 1px ${feature.accent.replace(")", " / 25%)")}` }}
                  />

                  <div className="relative z-10 flex flex-col h-full">
                    <div
                      className="flex size-11 items-center justify-center rounded-xl mb-4"
                      style={{
                        background: feature.accent.replace(")", " / 12%)"),
                        color: feature.accent,
                      }}
                    >
                      <Icon className="size-5" weight="duotone" />
                    </div>
                    <h3
                      className="font-semibold mb-2"
                      style={{
                        fontSize: isLarge ? "1.5rem" : "1.125rem",
                        color: "oklch(0.97 0.005 90)",
                      }}
                    >
                      {feature.title}
                    </h3>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: "oklch(0.55 0.012 220)" }}
                    >
                      {feature.description}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
