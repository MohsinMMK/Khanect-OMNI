"use client";

import { Check } from "@phosphor-icons/react";
import { ScrollReveal } from "../effects/ScrollReveal";
import { MagneticButton } from "../effects/MagneticButton";

const TIERS = [
  {
    name: "Starter",
    description: "For small clinics getting started",
    price: "₹2,999",
    period: "/month",
    features: [
      "Up to 50 staff members",
      "Basic patient management",
      "Appointment scheduling",
      "Email support",
      "Standard reports",
    ],
    cta: "Start free trial",
    highlighted: false,
  },
  {
    name: "Professional",
    description: "For growing hospitals",
    price: "₹9,999",
    period: "/month",
    features: [
      "Unlimited staff",
      "Advanced patient workflows",
      "ABDM integration",
      "AI insights panel",
      "Priority support",
      "Custom reports",
      "Multi-department",
    ],
    cta: "Start free trial",
    highlighted: true,
  },
  {
    name: "Enterprise",
    description: "For hospital networks",
    price: "Custom",
    period: "",
    features: [
      "Everything in Professional",
      "Dedicated account manager",
      "Custom integrations",
      "SLA guarantee",
      "On-premise option",
      "Advanced analytics",
      "White-label available",
    ],
    cta: "Contact sales",
    highlighted: false,
  },
];

export function PricingPreview() {
  return (
    <section id="pricing" className="py-24 px-[clamp(1rem,4vw,3rem)]" style={{ background: "oklch(0.06 0.01 230)" }}>
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="text-center mb-16">
          <h2
            className="font-bold tracking-tight mb-4"
            style={{ fontSize: "clamp(1.75rem, 4vw, 3rem)", color: "oklch(0.97 0.005 90)" }}
          >
            Simple, transparent{" "}
            <span style={{ color: "oklch(0.72 0.18 165)" }}>pricing.</span>
          </h2>
          <p className="mx-auto max-w-xl text-base" style={{ color: "oklch(0.55 0.012 220)" }}>
            No hidden fees. No long-term contracts. Scale as you grow.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TIERS.map((tier, i) => (
            <ScrollReveal key={tier.name} delay={i * 0.15}>
              <div
                className="relative rounded-2xl border p-6 flex flex-col h-full transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: tier.highlighted
                    ? "oklch(0.09 0.01 225 / 95%)"
                    : "oklch(0.08 0.008 225 / 70%)",
                  borderColor: tier.highlighted
                    ? "oklch(0.72 0.18 165 / 30%)"
                    : "oklch(1 0 0 / 8%)",
                  boxShadow: tier.highlighted
                    ? "0 0 40px oklch(0.72 0.18 165 / 10%), inset 0 0 0 1px oklch(0.72 0.18 165 / 15%)"
                    : "none",
                }}
              >
                {tier.highlighted && (
                  <div
                    className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                    style={{ background: "oklch(0.72 0.18 165)", color: "oklch(0.06 0.01 230)" }}
                  >
                    Most Popular
                  </div>
                )}

                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-1" style={{ color: "oklch(0.97 0.005 90)" }}>
                    {tier.name}
                  </h3>
                  <p className="text-sm" style={{ color: "oklch(0.55 0.012 220)" }}>
                    {tier.description}
                  </p>
                </div>

                <div className="mb-6">
                  <span className="text-4xl font-bold" style={{ color: "oklch(0.97 0.005 90)" }}>
                    {tier.price}
                  </span>
                  <span className="text-sm" style={{ color: "oklch(0.55 0.012 220)" }}>
                    {tier.period}
                  </span>
                </div>

                <ul className="flex-1 space-y-3 mb-6">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check
                        className="size-4 mt-0.5 shrink-0"
                        style={{ color: "oklch(0.72 0.18 165)" }}
                        weight="bold"
                      />
                      <span className="text-sm" style={{ color: "oklch(0.75 0.01 220)" }}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <MagneticButton
                  className={`w-full rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                    tier.highlighted
                      ? "bg-[oklch(0.72_0.18_165)] text-[oklch(0.06_0.01_230)] hover:opacity-90"
                      : "border text-[oklch(0.97_0.005_90)] hover:bg-white/5"
                  }`}
                  style={tier.highlighted ? {} : { borderColor: "oklch(1 0 0 / 10%)" }}
                  strength={0.15}
                >
                  {tier.cta}
                </MagneticButton>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
