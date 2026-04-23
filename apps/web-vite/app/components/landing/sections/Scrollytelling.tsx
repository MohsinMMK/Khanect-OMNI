"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const PHASES = [
  { title: "One platform", subtitle: "Everything connected." },
  { title: "Every role", subtitle: "Admin. Provider. Facilities. Fulfillment." },
  { title: "Every workflow", subtitle: "From admission to discharge." },
  { title: "Every decision", subtitle: "AI-powered insights at your fingertips." },
];

export function Scrollytelling() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const phases = section.querySelectorAll(".scrolly-phase");
      const texts = section.querySelectorAll(".scrolly-text");
      const mockups = section.querySelectorAll(".scrolly-mockup");

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=400%",
          pin: true,
          scrub: 1,
        },
      });

      phases.forEach((_, i) => {
        if (i === 0) {
          tl.fromTo(texts[i], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5 }, 0);
          tl.fromTo(mockups[i], { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5 }, 0);
        } else {
          tl.to(texts[i - 1], { opacity: 0, y: -30, duration: 0.3 }, i - 0.3);
          tl.to(mockups[i - 1], { opacity: 0, scale: 0.95, duration: 0.3 }, i - 0.3);
          tl.fromTo(texts[i], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4 }, i);
          tl.fromTo(mockups[i], { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.4 }, i);
        }
      });

      tl.to(texts[phases.length - 1], { opacity: 0, duration: 0.3 });
      tl.to(mockups[phases.length - 1], { opacity: 0, duration: 0.3 }, "<");
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="demo"
      ref={sectionRef}
      className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden"
      style={{ background: "oklch(0.06 0.01 230)" }}
    >
      {/* Background accents */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[800px] rounded-full blur-[150px] opacity-20"
        style={{ background: "oklch(0.42 0.18 165 / 30%)" }}
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-[clamp(1rem,4vw,3rem)] flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
        {/* Text side */}
        <div className="flex-1 text-center lg:text-left">
          {PHASES.map((phase, i) => (
            <div key={i} className="scrolly-phase">
              <div className="scrolly-text absolute inset-0 flex flex-col justify-center lg:static">
                <span
                  className="text-sm font-medium uppercase tracking-[0.15em] mb-4"
                  style={{ color: "oklch(0.72 0.18 165)" }}
                >
                  Phase {i + 1} / {PHASES.length}
                </span>
                <h2
                  className="font-bold tracking-tight mb-4"
                  style={{ fontSize: "clamp(2rem, 5vw, 4rem)", color: "oklch(0.97 0.005 90)" }}
                >
                  {phase.title}
                </h2>
                <p
                  className="text-lg leading-relaxed max-w-md mx-auto lg:mx-0"
                  style={{ color: "oklch(0.72 0.012 220)" }}
                >
                  {phase.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Mockup side */}
        <div className="flex-1 relative w-full max-w-lg aspect-[4/3]">
          {/* Mockup 1: Single dashboard */}
          <div
            className="scrolly-mockup absolute inset-0 rounded-2xl border p-6 flex flex-col gap-4"
            style={{
              background: "oklch(0.09 0.01 225 / 90%)",
              borderColor: "oklch(1 0 0 / 10%)",
              backdropFilter: "blur(12px)",
            }}
          >
            <div className="flex items-center gap-3">
              <div className="size-8 rounded-lg bg-[oklch(0.72_0.18_165)]" />
              <div className="h-3 w-32 rounded bg-[oklch(1_0_0_/8%)]" />
            </div>
            <div className="grid grid-cols-3 gap-3 flex-1">
              <div className="rounded-xl bg-[oklch(1_0_0_/5%)] p-3">
                <div className="h-2 w-12 rounded bg-[oklch(1_0_0_/8%)] mb-2" />
                <div className="h-6 w-16 rounded bg-[oklch(0.72_0.18_165_/20%)]" />
              </div>
              <div className="rounded-xl bg-[oklch(1_0_0_/5%)] p-3">
                <div className="h-2 w-12 rounded bg-[oklch(1_0_0_/8%)] mb-2" />
                <div className="h-6 w-16 rounded bg-[oklch(0.65_0.15_230_/20%)]" />
              </div>
              <div className="rounded-xl bg-[oklch(1_0_0_/5%)] p-3">
                <div className="h-2 w-12 rounded bg-[oklch(1_0_0_/8%)] mb-2" />
                <div className="h-6 w-16 rounded bg-[oklch(0.75_0.14_78_/20%)]" />
              </div>
            </div>
            <div className="h-24 rounded-xl bg-[oklch(1_0_0_/5%)]" />
          </div>

          {/* Mockup 2: Split personas */}
          <div
            className="scrolly-mockup absolute inset-0 rounded-2xl border p-6 grid grid-cols-2 gap-3"
            style={{
              background: "oklch(0.09 0.01 225 / 90%)",
              borderColor: "oklch(1 0 0 / 10%)",
              backdropFilter: "blur(12px)",
              opacity: 0,
            }}
          >
            {["Admin", "Provider", "Facilities", "Fulfillment"].map((role) => (
              <div key={role} className="rounded-xl bg-[oklch(1_0_0_/5%)] p-3 flex flex-col justify-between">
                <div className="h-2 w-16 rounded bg-[oklch(1_0_0_/8%)]" />
                <div className="h-2 w-full rounded bg-[oklch(1_0_0_/4%)]" />
                <div className="text-[10px] font-medium" style={{ color: "oklch(0.55 0.012 220)" }}>{role}</div>
              </div>
            ))}
          </div>

          {/* Mockup 3: Patient journey */}
          <div
            className="scrolly-mockup absolute inset-0 rounded-2xl border p-6 flex flex-col gap-3"
            style={{
              background: "oklch(0.09 0.01 225 / 90%)",
              borderColor: "oklch(1 0 0 / 10%)",
              backdropFilter: "blur(12px)",
              opacity: 0,
            }}
          >
            {["Registration", "Consultation", "Lab Tests", "Treatment", "Discharge"].map((step, i) => (
              <div key={step} className="flex items-center gap-3">
                <div
                  className="size-6 rounded-full flex items-center justify-center text-[10px] font-bold"
                  style={{
                    background: i < 3 ? "oklch(0.72 0.18 165 / 20%)" : "oklch(1 0 0 / 8%)",
                    color: i < 3 ? "oklch(0.72 0.18 165)" : "oklch(0.55 0.012 220)",
                  }}
                >
                  {i + 1}
                </div>
                <div className="h-2 flex-1 rounded bg-[oklch(1_0_0_/5%)]" />
                <div className="h-2 w-12 rounded bg-[oklch(1_0_0_/8%)]" />
              </div>
            ))}
          </div>

          {/* Mockup 4: AI insights */}
          <div
            className="scrolly-mockup absolute inset-0 rounded-2xl border p-6 flex flex-col gap-4"
            style={{
              background: "oklch(0.09 0.01 225 / 90%)",
              borderColor: "oklch(1 0 0 / 10%)",
              backdropFilter: "blur(12px)",
              opacity: 0,
            }}
          >
            <div className="flex items-center gap-2">
              <div className="size-6 rounded bg-[oklch(0.72_0.18_165_/20%)]" />
              <div className="h-3 w-24 rounded bg-[oklch(1_0_0_/8%)]" />
            </div>
            <div className="flex-1 rounded-xl bg-[oklch(1_0_0_/5%)] p-4">
              <div className="h-2 w-full rounded bg-[oklch(1_0_0_/4%)] mb-2" />
              <div className="h-2 w-3/4 rounded bg-[oklch(1_0_0_/4%)] mb-2" />
              <div className="h-2 w-1/2 rounded bg-[oklch(1_0_0_/4%)]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="h-12 rounded-lg bg-[oklch(0.72_0.18_165_/10%)]" />
              <div className="h-12 rounded-lg bg-[oklch(0.65_0.15_230_/10%)]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
