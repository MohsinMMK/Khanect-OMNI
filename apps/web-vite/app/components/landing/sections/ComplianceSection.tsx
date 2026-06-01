"use client";

import { ShieldCheck, Fingerprint, HardDrives, LockKey } from "@/components/icons/hugeicons";
import { ScrollReveal } from "../effects/ScrollReveal";
import { GlowCard } from "../effects/GlowCard";
import { oklchAlpha } from "../lib/color";

const COMPLIANCE_ITEMS = [
  {
    icon: ShieldCheck,
    title: "DPDP 2023 Compliant",
    description:
      "Consent management, data minimization, and right to erasure built into every workflow.",
    accent: "var(--land-primary)",
  },
  {
    icon: Fingerprint,
    title: "ABDM Integrated",
    description: "ABHA number support, health record exchange, and NDHM compliance out of the box.",
    accent: "var(--land-secondary)",
  },
  {
    icon: HardDrives,
    title: "Data Residency",
    description:
      "All patient data stays in India. Hosted on DigitalOcean's Bangalore region with encrypted storage.",
    accent: "var(--land-warm)",
  },
  {
    icon: LockKey,
    title: "Row-Level Security",
    description:
      "Complete tenant isolation. No cross-hospital data leakage. Every query is scoped to your organization.",
    accent: "var(--land-accent-rose)",
  },
];

export function ComplianceSection() {
  return (
    <section className="py-24 px-[clamp(1rem,4vw,3rem)]" style={{ background: "var(--land-bg)" }}>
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
            Built for trust.{" "}
            <span style={{ color: "var(--land-primary)" }}>Engineered for compliance.</span>
          </h2>
          <p className="mx-auto max-w-xl text-base" style={{ color: "var(--land-text-faint)" }}>
            Hospital decision-makers need confidence. Here is how we deliver it.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COMPLIANCE_ITEMS.map((item, i) => {
            const Icon = item.icon;
            return (
              <ScrollReveal key={item.title} delay={i * 0.1}>
                <GlowCard glowColor={item.accent} className="h-full p-6 hover:-translate-y-1">
                  <div className="relative z-10">
                    <div
                      className="flex size-11 items-center justify-center rounded-xl mb-4"
                      style={{
                        background: oklchAlpha(item.accent, "12%"),
                        color: item.accent,
                      }}
                    >
                      <Icon className="size-5" weight="bold" />
                    </div>
                    <h3
                      className="font-semibold mb-2 text-lg"
                      style={{ color: "var(--land-text)" }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: "var(--land-text-faint)" }}
                    >
                      {item.description}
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
