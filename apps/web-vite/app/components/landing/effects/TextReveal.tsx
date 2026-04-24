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
  wordStagger?: number;
  duration?: number;
  start?: string;
  blur?: boolean;
}

export function TextReveal({
  text,
  className = "",
  as: Tag = "span",
  stagger = 0.02,
  wordStagger = 0,
  duration = 0.6,
  start = "top 80%",
  blur = false,
}: TextRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const el = containerRef.current;
    if (!el) return;

    const chars = el.querySelectorAll(".tr-char");
    const words = el.querySelectorAll(".tr-word");

    const ctx = gsap.context(() => {
      const fromVars: gsap.TweenVars = {
        y: 20,
        opacity: 0,
        duration,
        stagger: wordStagger > 0 ? undefined : stagger,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start,
          toggleActions: "play none none none",
        },
      };

      if (blur) {
        fromVars.filter = "blur(4px)";
        (fromVars as Record<string, unknown>).clearProps = "filter";
      }

      if (wordStagger > 0) {
        // Animate words with stagger, revealing chars within each word
        words.forEach((word, wi) => {
          const wordChars = word.querySelectorAll(".tr-char");
          gsap.from(wordChars, {
            ...fromVars,
            delay: wi * wordStagger,
            stagger,
          });
        });
      } else {
        gsap.from(chars, fromVars);
      }
    }, el);

    return () => ctx.revert();
  }, [reducedMotion, stagger, wordStagger, duration, start, blur]);

  const words = text.split(" ");

  return (
    <div ref={containerRef} className="inline">
      {words.map((word, wi) => (
        <span key={wi} className="tr-word inline-block whitespace-nowrap mr-[0.25em]">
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
