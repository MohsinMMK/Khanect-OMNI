"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { useReducedMotion } from "../hooks/useReducedMotion";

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
      const dots = section.querySelectorAll(".scrolly-dot");
      const line = section.querySelector(".scrolly-line-fill");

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
          tl.fromTo(
            mockups[i],
            { opacity: 0, scale: 0.9 },
            { opacity: 1, scale: 1, duration: 0.5 },
            0,
          );
        } else {
          tl.to(texts[i - 1], { opacity: 0, y: -30, duration: 0.3 }, i - 0.3);
          tl.to(mockups[i - 1], { opacity: 0, scale: 0.95, duration: 0.3 }, i - 0.3);
          tl.fromTo(texts[i], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4 }, i);
          tl.fromTo(
            mockups[i],
            { opacity: 0, scale: 0.95 },
            { opacity: 1, scale: 1, duration: 0.4 },
            i,
          );
        }

        // Animate progress dots
        if (dots[i]) {
          tl.to(
            dots[i],
            {
              backgroundColor: "var(--land-primary)",
              scale: 1.2,
              duration: 0.1,
            },
            i,
          );
        }
      });

      // Progress line
      if (line) {
        tl.fromTo(line, { scaleY: 0 }, { scaleY: 1, duration: 3.5, ease: "none" }, 0);
      }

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
      style={{ background: "var(--land-bg)" }}
    >
      {/* Background accents */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[800px] rounded-full blur-[150px]"
        style={{
          background: "var(--land-primary)",
          opacity: 0.05,
        }}
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-[clamp(1rem,4vw,3rem)] flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
        {/* Text side */}
        <div className="flex-1 text-center lg:text-left">
          {/* Progress indicator */}
          <div className="hidden lg:flex flex-col items-center gap-3 mb-8 absolute left-0 top-1/2 -translate-y-1/2 -translate-x-8">
            <div className="relative h-32 w-0.5" style={{ background: "var(--land-border)" }}>
              <div
                className="scrolly-line-fill absolute top-0 left-0 w-full origin-top"
                style={{ background: "var(--land-primary)", height: "100%" }}
              />
            </div>
            <div className="flex flex-col gap-2">
              {PHASES.map((_, i) => (
                <div
                  key={i}
                  className="scrolly-dot size-2 rounded-full transition-all duration-300"
                  style={{
                    background: i === 0 ? "var(--land-primary)" : "var(--land-border)",
                  }}
                />
              ))}
            </div>
          </div>

          {PHASES.map((phase, i) => (
            <div key={i} className="scrolly-phase">
              <div className="scrolly-text absolute inset-0 flex flex-col justify-center lg:static">
                <span
                  className="text-sm font-medium uppercase tracking-[0.15em] mb-4"
                  style={{ color: "var(--land-primary)" }}
                >
                  Phase {i + 1} / {PHASES.length}
                </span>
                <h2
                  className="font-bold tracking-tight mb-4"
                  style={{
                    fontSize: "clamp(2rem, 5vw, 4rem)",
                    color: "var(--land-text)",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {phase.title}
                </h2>
                <p
                  className="text-lg leading-relaxed max-w-md mx-auto lg:mx-0"
                  style={{ color: "var(--land-text-dim)" }}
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
              background: "var(--land-surface-elevated)",
              borderColor: "var(--land-border)",
              backdropFilter: "blur(12px)",
            }}
          >
            <div className="flex items-center gap-3">
              <div className="size-8 rounded-lg" style={{ background: "var(--land-primary)" }} />
              <div className="h-3 w-32 rounded skeleton-bg-light" />
            </div>
            <div className="grid grid-cols-3 gap-3 flex-1">
              <div className="rounded-xl p-3 skeleton-bg">
                <div className="h-2 w-12 rounded mb-2 skeleton-bg-light" />
                <div
                  className="h-6 w-16 rounded"
                  style={{ background: "var(--land-primary)", opacity: 0.2 }}
                />
              </div>
              <div className="rounded-xl p-3 skeleton-bg">
                <div className="h-2 w-12 rounded mb-2 skeleton-bg-light" />
                <div
                  className="h-6 w-16 rounded"
                  style={{ background: "var(--land-secondary)", opacity: 0.2 }}
                />
              </div>
              <div className="rounded-xl p-3 skeleton-bg">
                <div className="h-2 w-12 rounded mb-2 skeleton-bg-light" />
                <div
                  className="h-6 w-16 rounded"
                  style={{ background: "var(--land-warm)", opacity: 0.2 }}
                />
              </div>
            </div>
            <div className="h-24 rounded-xl skeleton-bg" />
          </div>

          {/* Mockup 2: Split personas */}
          <div
            className="scrolly-mockup absolute inset-0 rounded-2xl border p-6 grid grid-cols-2 gap-3"
            style={{
              background: "var(--land-surface-elevated)",
              borderColor: "var(--land-border)",
              backdropFilter: "blur(12px)",
              opacity: 0,
            }}
          >
            {["Admin", "Provider", "Facilities", "Fulfillment"].map((role) => (
              <div key={role} className="rounded-xl p-3 flex flex-col justify-between skeleton-bg">
                <div className="h-2 w-16 rounded skeleton-bg-light" />
                <div className="h-2 w-full rounded skeleton-bg-faint" />
                <div
                  className="text-[10px] font-medium"
                  style={{ color: "var(--land-text-faint)" }}
                >
                  {role}
                </div>
              </div>
            ))}
          </div>

          {/* Mockup 3: Patient journey */}
          <div
            className="scrolly-mockup absolute inset-0 rounded-2xl border p-6 flex flex-col gap-3"
            style={{
              background: "var(--land-surface-elevated)",
              borderColor: "var(--land-border)",
              backdropFilter: "blur(12px)",
              opacity: 0,
            }}
          >
            {["Registration", "Consultation", "Lab Tests", "Treatment", "Discharge"].map(
              (step, i) => (
                <div key={step} className="flex items-center gap-3">
                  <div
                    className="size-6 rounded-full flex items-center justify-center text-[10px] font-bold"
                    style={{
                      background: i < 3 ? "var(--land-primary)" : "var(--land-border)",
                      color: i < 3 ? "var(--land-primary)" : "var(--land-text-faint)",
                    }}
                  >
                    {i + 1}
                  </div>
                  <div className="h-2 flex-1 rounded skeleton-bg" />
                  <div className="h-2 w-12 rounded skeleton-bg-light" />
                </div>
              ),
            )}
          </div>

          {/* Mockup 4: AI insights */}
          <div
            className="scrolly-mockup absolute inset-0 rounded-2xl border p-6 flex flex-col gap-4"
            style={{
              background: "var(--land-surface-elevated)",
              borderColor: "var(--land-border)",
              backdropFilter: "blur(12px)",
              opacity: 0,
            }}
          >
            <div className="flex items-center gap-2">
              <div
                className="size-6 rounded"
                style={{ background: "var(--land-primary)", opacity: 0.2 }}
              />
              <div className="h-3 w-24 rounded skeleton-bg-light" />
            </div>
            <div className="flex-1 rounded-xl p-4 skeleton-bg">
              <div className="h-2 w-full rounded mb-2 skeleton-bg-faint" />
              <div className="h-2 w-3/4 rounded mb-2 skeleton-bg-faint" />
              <div className="h-2 w-1/2 rounded skeleton-bg-faint" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div
                className="h-12 rounded-lg"
                style={{ background: "var(--land-primary)", opacity: 0.1 }}
              />
              <div
                className="h-12 rounded-lg"
                style={{ background: "var(--land-secondary)", opacity: 0.1 }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
