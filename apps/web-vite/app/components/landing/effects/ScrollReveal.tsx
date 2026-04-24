"use client";

import { useRef, useEffect, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  y?: number;
  duration?: number;
  delay?: number;
  stagger?: number;
  start?: string;
  once?: boolean;
  blur?: boolean;
}

export function ScrollReveal({
  children,
  className = "",
  y = 40,
  duration = 0.8,
  delay = 0,
  stagger = 0,
  start = "top 85%",
  once = true,
  blur = false,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const el = ref.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const fromVars: gsap.TweenVars = {
        y,
        opacity: 0,
        duration,
        delay,
        stagger,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start,
          toggleActions: once ? "play none none none" : "play reverse play reverse",
        },
      };

      if (blur) {
        fromVars.filter = "blur(8px)";
        (fromVars as Record<string, unknown>).clearProps = "filter";
      }

      gsap.from(el, fromVars);
    }, el);

    return () => ctx.revert();
  }, [reducedMotion, y, duration, delay, stagger, start, once, blur]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
