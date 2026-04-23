"use client";

import { useRef, useEffect, useState } from "react";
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
  const [display, setDisplay] = useState(reducedMotion ? target.toLocaleString() : "0");

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(target.toLocaleString());
      return;
    }

    const el = ref.current;
    if (!el) return;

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
          setDisplay(
            target % 1 === 0
              ? Math.round(obj.val).toLocaleString()
              : obj.val.toFixed(1)
          );
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion, target]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

export function StatsSection() {
  return (
    <section className="py-24 px-[clamp(1rem,4vw,3rem)]" style={{ background: "oklch(0.06 0.01 230)" }}>
      <div className="mx-auto max-w-5xl">
        <ScrollReveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <div
                  className="font-bold tracking-tight mb-1"
                  style={{ fontSize: "clamp(2rem, 4vw, 3.5rem)", color: "oklch(0.97 0.005 90)" }}
                >
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-sm font-medium" style={{ color: "oklch(0.55 0.012 220)" }}>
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
