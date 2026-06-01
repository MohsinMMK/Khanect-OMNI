"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import {
  Flask,
  Pill,
  CurrencyInr,
  ChatCircleText,
  Buildings,
  Cpu,
} from "@/components/icons/hugeicons";
import { ScrollReveal } from "../effects/ScrollReveal";
import { useReducedMotion } from "../hooks/useReducedMotion";

const INTEGRATIONS = [
  { icon: Flask, label: "Diagnostics", category: "Lab & Imaging" },
  { icon: Pill, label: "Pharmacy", category: "Inventory & Dispensing" },
  { icon: CurrencyInr, label: "Finance", category: "Insurance & Billing" },
  { icon: ChatCircleText, label: "Communication", category: "SMS & WhatsApp" },
  { icon: Buildings, label: "Government", category: "ABDM & Ayushman" },
  { icon: Cpu, label: "Hardware", category: "Biometrics & IoT" },
];

export function IntegrationsSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const lines = section.querySelectorAll(".integration-line");
    const nodes = section.querySelectorAll(".integration-node");

    const ctx = gsap.context(() => {
      // Draw connection lines
      lines.forEach((line) => {
        const length = (line as SVGPathElement).getTotalLength?.() || 100;
        gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(line, {
          strokeDashoffset: 0,
          duration: 1.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 70%",
            toggleActions: "play none none none",
          },
        });
      });

      // Stagger nodes from center
      nodes.forEach((node, i) => {
        gsap.from(node, {
          scale: 0,
          opacity: 0,
          duration: 0.6,
          delay: 0.3 + i * 0.1,
          ease: "back.out(1.7)",
          scrollTrigger: {
            trigger: section,
            start: "top 70%",
            toggleActions: "play none none none",
          },
        });
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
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
            Connects with your <span style={{ color: "var(--land-primary)" }}>existing stack.</span>
          </h2>
          <p className="mx-auto max-w-xl text-base" style={{ color: "var(--land-text-faint)" }}>
            No rip-and-replace needed. OMNI integrates with the tools you already use.
          </p>
        </ScrollReveal>

        {/* Constellation layout — desktop */}
        <div className="hidden md:block relative h-[400px]">
          {/* Center node */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
            style={{
              animation: reducedMotion ? "none" : "heartbeat 3s ease-in-out infinite",
            }}
          >
            <div
              className="flex items-center justify-center size-20 rounded-full border"
              style={{
                background: "var(--land-surface-elevated)",
                borderColor: "var(--land-primary)",
                boxShadow: "0 0 40px oklch(0.70 0.20 155 / 15%)",
              }}
            >
              <span className="text-sm font-bold" style={{ color: "var(--land-primary)" }}>
                OMNI
              </span>
            </div>
          </div>

          {/* Connection lines SVG */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {INTEGRATIONS.map((_, i) => {
              const angle = (i / INTEGRATIONS.length) * Math.PI * 2 - Math.PI / 2;
              const x2 = 50 + Math.cos(angle) * 35;
              const y2 = 50 + Math.sin(angle) * 35;
              return (
                <line
                  key={i}
                  className="integration-line"
                  x1="50%"
                  y1="50%"
                  x2={`${x2}%`}
                  y2={`${y2}%`}
                  stroke="var(--land-primary)"
                  strokeWidth="1"
                  opacity="0.2"
                />
              );
            })}
          </svg>

          {/* Integration nodes */}
          {INTEGRATIONS.map((item, i) => {
            const Icon = item.icon;
            const angle = (i / INTEGRATIONS.length) * Math.PI * 2 - Math.PI / 2;
            const x = 50 + Math.cos(angle) * 35;
            const y = 50 + Math.sin(angle) * 35;

            return (
              <div
                key={item.label}
                className="integration-node absolute flex flex-col items-center gap-2 group cursor-default"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <div
                  className="flex size-14 items-center justify-center rounded-xl border transition-all duration-300 group-hover:scale-110"
                  style={{
                    background: "var(--land-surface)",
                    borderColor: "var(--land-border)",
                  }}
                >
                  <Icon
                    className="size-6 transition-colors duration-300"
                    style={{ color: "var(--land-text-dim)" }}
                    weight="duotone"
                  />
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium" style={{ color: "var(--land-text)" }}>
                    {item.label}
                  </div>
                  <div className="text-[10px]" style={{ color: "var(--land-text-faint)" }}>
                    {item.category}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile grid */}
        <div className="grid grid-cols-2 gap-4 md:hidden">
          {INTEGRATIONS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex flex-col items-center gap-2 rounded-xl border p-4"
                style={{
                  background: "var(--land-surface)",
                  borderColor: "var(--land-border)",
                }}
              >
                <Icon
                  className="size-6"
                  style={{ color: "var(--land-text-dim)" }}
                  weight="duotone"
                />
                <div className="text-center">
                  <div className="text-sm font-medium" style={{ color: "var(--land-text)" }}>
                    {item.label}
                  </div>
                  <div className="text-[10px]" style={{ color: "var(--land-text-faint)" }}>
                    {item.category}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
