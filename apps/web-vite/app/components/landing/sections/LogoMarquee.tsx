"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const PARTNERS = [
  "Apollo Hospitals",
  "Fortis Healthcare",
  "Max Healthcare",
  "Narayana Health",
  "Manipal Hospitals",
  "Aster DM Healthcare",
  "Medanta",
  "Rainbow Hospitals",
];

export function LogoMarquee() {
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const track = trackRef.current;
    if (!track) return;

    const ctx = gsap.context(() => {
      // Base infinite scroll
      gsap.to(track, {
        xPercent: -50,
        duration: 30,
        ease: "none",
        repeat: -1,
      });

      // Speed up on scroll
      ScrollTrigger.create({
        trigger: track,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          gsap.to(track, {
            timeScale: 1 + Math.abs(self.getVelocity() / 5000),
            duration: 0.3,
            overwrite: true,
          });
        },
      });
    }, track);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section className="relative overflow-hidden border-y py-6" style={{ borderColor: "oklch(1 0 0 / 6%)" }}>
      <div ref={trackRef} className="flex items-center gap-16 whitespace-nowrap" style={{ width: "max-content" }}>
        {[...PARTNERS, ...PARTNERS].map((name, i) => (
          <span
            key={i}
            className="text-sm font-medium tracking-wide uppercase transition-opacity duration-300 hover:opacity-100"
            style={{ color: "oklch(0.55 0.012 220)", opacity: 0.4 }}
          >
            {name}
          </span>
        ))}
      </div>
    </section>
  );
}
