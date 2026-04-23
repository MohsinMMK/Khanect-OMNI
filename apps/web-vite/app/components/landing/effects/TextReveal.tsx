"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

interface TextRevealProps {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  stagger?: number;
  duration?: number;
  start?: string;
}

export function TextReveal({
  text,
  className = "",
  as: Tag = "span",
  stagger = 0.02,
  duration = 0.6,
  start = "top 80%",
}: TextRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const el = containerRef.current;
    if (!el) return;

    const chars = el.querySelectorAll(".tr-char");

    const ctx = gsap.context(() => {
      gsap.from(chars, {
        y: 20,
        opacity: 0,
        duration,
        stagger,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start,
          toggleActions: "play none none none",
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion, stagger, duration, start]);

  // Split text into words, then characters
  const words = text.split(" ");

  return (
    <div ref={containerRef} className="inline">
      {words.map((word, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap mr-[0.25em]">
          {word.split("").map((char, ci) => (
            <Tag
              key={ci}
              className={`tr-char inline-block ${className}`}
              style={{ willChange: "transform, opacity" }}
            >
              {char}
            </Tag>
          ))}
        </span>
      ))}
    </div>
  );
}
