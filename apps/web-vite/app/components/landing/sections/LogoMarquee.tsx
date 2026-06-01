"use client";

import { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Hospital } from "@/components/icons/hugeicons";
import { useReducedMotion } from "../hooks/useReducedMotion";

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
  const [isPaused, setIsPaused] = useState(false);
  const isPausedRef = useRef(isPaused);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    if (reducedMotion) return;
    const track = trackRef.current;
    if (!track) return;

    const ctx = gsap.context(() => {
      const tween = gsap.to(track, {
        xPercent: -50,
        duration: 30,
        ease: "none",
        repeat: -1,
      });
      tweenRef.current = tween;
      if (isPaused) gsap.set(tween, { timeScale: 0 });

      // Speed up on scroll + velocity skew
      ScrollTrigger.create({
        trigger: track,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          if (isPausedRef.current) return;
          const velocity = self.getVelocity();
          const timeScale = 1 + Math.abs(velocity / 5000);
          const skewX = Math.max(-3, Math.min(3, velocity / 3000));

          gsap.to(tween, {
            timeScale,
            duration: 0.3,
            overwrite: true,
          });
          gsap.to(track, {
            skewX,
            duration: 0.3,
            ease: "power2.out",
            overwrite: true,
          });
        },
      });
    }, track);

    return () => {
      tweenRef.current = null;
      ctx.revert();
    };
  }, [reducedMotion]);

  // Toggle pause without recreating the entire gsap context
  useEffect(() => {
    const tween = tweenRef.current;
    if (!tween) return;
    gsap.to(tween, { timeScale: isPaused ? 0 : 1, duration: 0.5 });
  }, [isPaused]);

  return (
    <section className="relative overflow-hidden py-6" style={{ background: "var(--land-bg)" }}>
      {/* Traveling light border */}
      <div className="absolute top-0 left-0 right-0 h-px overflow-hidden">
        <div
          className="h-full w-full"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, var(--land-primary) 50%, transparent 100%)",
            backgroundSize: "200% 100%",
            animation: "meridian-travel 4s linear infinite",
            opacity: 0.3,
          }}
        />
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-px overflow-hidden">
        <div
          className="h-full w-full"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, var(--land-primary) 50%, transparent 100%)",
            backgroundSize: "200% 100%",
            animation: "meridian-travel 4s linear infinite reverse",
            opacity: 0.3,
          }}
        />
      </div>

      {/* Fog gradient masks */}
      <div
        className="absolute inset-y-0 left-0 w-32 z-10 pointer-events-none"
        style={{
          background: "linear-gradient(90deg, var(--land-bg) 0%, transparent 100%)",
        }}
      />
      <div
        className="absolute inset-y-0 right-0 w-32 z-10 pointer-events-none"
        style={{
          background: "linear-gradient(270deg, var(--land-bg) 0%, transparent 100%)",
        }}
      />

      <div
        ref={trackRef}
        className="flex items-center gap-16 whitespace-nowrap"
        style={{ width: "max-content" }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {[...PARTNERS, ...PARTNERS].map((name, i) => (
          <div
            key={i}
            className="flex items-center gap-3 transition-all duration-300 group cursor-default"
            style={{ opacity: 0.4 }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "1";
              e.currentTarget.style.transform = "scale(1.05)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = "0.4";
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            <Hospital
              className="size-5 transition-colors duration-300"
              style={{ color: "var(--land-text-faint)" }}
              weight="duotone"
            />
            <span
              className="text-sm font-medium tracking-wide uppercase transition-colors duration-300 group-hover:text-[var(--land-primary)]"
              style={{ color: "var(--land-text-faint)" }}
            >
              {name}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
