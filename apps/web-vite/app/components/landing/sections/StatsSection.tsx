"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { ScrollReveal } from "../effects/ScrollReveal";

gsap.registerPlugin(ScrollTrigger);

const STATS = [
  { value: 5, suffix: "+", label: "Hospitals" },
  { value: 10000, suffix: "+", label: "Patients" },
  { value: 99.9, suffix: "%", label: "Uptime" },
  { value: 24, suffix: "/7", label: "Support" },
];

function AnimatedCounter({ target, suffix }: { target: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reducedMotion) {
      el.textContent = target.toLocaleString() + suffix;
      return;
    }

    const obj = { val: 0 };

    const ctx = gsap.context(() => {
      gsap.to(obj, {
        val: target,
        duration: 2,
        ease: "power2.out",
        snap: { val: target % 1 === 0 ? 1 : 0.1 },
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          toggleActions: "play none none none",
        },
        onUpdate: () => {
          el.textContent =
            (target % 1 === 0
              ? Math.round(obj.val).toLocaleString()
              : obj.val.toFixed(1)) + suffix;
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion, target, suffix]);

  return <span ref={ref} className="font-mono" />;
}

export function StatsSection() {
  return (
    <section
      className="relative py-24 px-[clamp(1rem,4vw,3rem)]"
      style={{ background: "var(--land-bg)" }}
    >
      {/* Meridian connector line */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-12">
        <div
          className="h-full w-full"
          style={{
            background: "linear-gradient(180deg, transparent 0%, var(--land-primary) 100%)",
            opacity: 0.3,
          }}
        />
      </div>

      <div className="mx-auto max-w-5xl">
        <ScrollReveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="relative text-center group"
              >
                {/* Watermark number */}
                <div
                  className="absolute inset-0 flex items-center justify-center text-6xl md:text-7xl font-bold pointer-events-none select-none transition-opacity duration-300 group-hover:opacity-[0.06]"
                  style={{
                    color: "var(--land-primary)",
                    opacity: 0.03,
                  }}
                >
                  {stat.value}
                </div>

                {/* Horizontal rule */}
                <div
                  className="mx-auto mb-4 h-px w-8 transition-all duration-300 group-hover:w-12"
                  style={{ background: "var(--land-primary)" }}
                />

                {/* Number */}
                <div
                  className="font-bold tracking-tight mb-1 transition-colors duration-300 group-hover:text-[var(--land-primary)]"
                  style={{
                    fontSize: "clamp(2rem, 4vw, 3.5rem)",
                    color: "var(--land-text)",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </div>

                {/* Label */}
                <div
                  className="text-sm font-medium"
                  style={{ color: "var(--land-text-faint)" }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
