"use client";

import { useState, useRef } from "react";
import { CaretLeft, CaretRight, Quotes } from "@phosphor-icons/react";
import { ScrollReveal } from "../effects/ScrollReveal";

const TESTIMONIALS = [
  {
    quote: "Khanect OMNI transformed how we manage our hospital operations. The unified platform eliminated data silos we didn't even know existed.",
    name: "Dr. Priya Sharma",
    role: "Medical Director",
    hospital: "Apollo Hyderabad",
  },
  {
    quote: "The ABDM integration saved us months of development time. Patient records flow seamlessly across departments now.",
    name: "Rajesh Kumar",
    role: "Head of IT",
    hospital: "Fortis Healthcare",
  },
  {
    quote: "Our facility management team finally has real-time visibility into asset status. Maintenance delays dropped by 60%.",
    name: "Anita Reddy",
    role: "Facilities Manager",
    hospital: "Max Healthcare",
  },
  {
    quote: "The AI insights panel caught a pattern in patient readmissions that our manual reviews had missed for years.",
    name: "Dr. Vikram Mehta",
    role: "Chief of Medicine",
    hospital: "Narayana Health",
  },
];

export function Testimonials() {
  const [active, setActive] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const next = () => setActive((a) => (a + 1) % TESTIMONIALS.length);
  const prev = () => setActive((a) => (a - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);

  return (
    <section className="py-24 px-[clamp(1rem,4vw,3rem)] overflow-hidden" style={{ background: "oklch(0.06 0.01 230)" }}>
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="text-center mb-16">
          <h2
            className="font-bold tracking-tight mb-4"
            style={{ fontSize: "clamp(1.75rem, 4vw, 3rem)", color: "oklch(0.97 0.005 90)" }}
          >
            Trusted by healthcare{" "}
            <span style={{ color: "oklch(0.72 0.18 165)" }}>leaders.</span>
          </h2>
        </ScrollReveal>

        <ScrollReveal>
          <div ref={containerRef} className="relative">
            {/* Cards */}
            <div className="flex items-center justify-center gap-6 perspective-[1200px]">
              {TESTIMONIALS.map((t, i) => {
                const offset = i - active;
                const isActive = i === active;
                const absOffset = Math.abs(offset);

                return (
                  <div
                    key={i}
                    className="absolute w-full max-w-xl transition-all duration-500 ease-out"
                    style={{
                      transform: `
                        translateX(${offset * 60}%)
                        translateZ(${-absOffset * 120}px)
                        rotateY(${offset * -8}deg)
                        scale(${1 - absOffset * 0.08})
                      `,
                      opacity: absOffset > 1 ? 0 : 1 - absOffset * 0.4,
                      zIndex: TESTIMONIALS.length - absOffset,
                      pointerEvents: isActive ? "auto" : "none",
                    }}
                  >
                    <div
                      className="rounded-2xl border p-8"
                      style={{
                        background: isActive ? "oklch(0.09 0.01 225 / 95%)" : "oklch(0.08 0.008 225 / 80%)",
                        borderColor: isActive ? "oklch(0.72 0.18 165 / 25%)" : "oklch(1 0 0 / 6%)",
                        borderLeftWidth: "3px",
                        borderLeftColor: "oklch(0.72 0.18 165)",
                      }}
                    >
                      <Quotes className="size-8 mb-4" style={{ color: "oklch(0.72 0.18 165 / 40%)" }} weight="fill" />
                      <p
                        className="text-base leading-relaxed mb-6"
                        style={{ color: "oklch(0.85 0.01 220)" }}
                      >
                        {t.quote}
                      </p>
                      <div className="flex items-center gap-3">
                        <div
                          className="size-10 rounded-full flex items-center justify-center text-sm font-bold"
                          style={{ background: "oklch(0.72 0.18 165 / 15%)", color: "oklch(0.72 0.18 165)" }}
                        >
                          {t.name.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <div>
                          <div className="text-sm font-semibold" style={{ color: "oklch(0.97 0.005 90)" }}>
                            {t.name}
                          </div>
                          <div className="text-xs" style={{ color: "oklch(0.55 0.012 220)" }}>
                            {t.role}, {t.hospital}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Spacer for card height */}
            <div className="h-[320px]" />

            {/* Controls */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                onClick={prev}
                className="flex size-10 items-center justify-center rounded-full border transition-colors duration-200 hover:bg-white/5"
                style={{ borderColor: "oklch(1 0 0 / 10%)", color: "oklch(0.72 0.012 220)" }}
                aria-label="Previous testimonial"
              >
                <CaretLeft className="size-4" />
              </button>

              <div className="flex gap-2">
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActive(i)}
                    className="size-2 rounded-full transition-all duration-300"
                    style={{
                      background: i === active ? "oklch(0.72 0.18 165)" : "oklch(1 0 0 / 15%)",
                      width: i === active ? "1.5rem" : "0.5rem",
                    }}
                    aria-label={`Go to testimonial ${i + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={next}
                className="flex size-10 items-center justify-center rounded-full border transition-colors duration-200 hover:bg-white/5"
                style={{ borderColor: "oklch(1 0 0 / 10%)", color: "oklch(0.72 0.012 220)" }}
                aria-label="Next testimonial"
              >
                <CaretRight className="size-4" />
              </button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
