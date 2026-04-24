"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

interface MeridianLineProps {
  className?: string;
  variant?: "horizontal" | "vertical" | "wave";
  color?: string;
  strokeWidth?: number;
  duration?: number;
}

export function MeridianLine({
  className = "",
  variant = "horizontal",
  color = "var(--land-primary)",
  strokeWidth = 1,
  duration = 1.5,
}: MeridianLineProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const path = pathRef.current;
    if (!path) return;

    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;

    const ctx = gsap.context(() => {
      gsap.to(path, {
        strokeDashoffset: 0,
        duration,
        ease: "power2.out",
        scrollTrigger: {
          trigger: path,
          start: "top 90%",
          toggleActions: "play none none none",
        },
      });
    }, path);

    return () => ctx.revert();
  }, [reducedMotion, duration]);

  if (variant === "wave") {
    return (
      <svg
        className={`w-full h-10 overflow-visible ${className}`}
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
      >
        <path
          ref={pathRef}
          d="M0,20 Q25,0 50,20 T100,20"
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
          opacity={0.4}
        />
      </svg>
    );
  }

  return (
    <svg
      className={`overflow-visible ${className}`}
      style={{ width: variant === "horizontal" ? "100%" : "2px", height: variant === "vertical" ? "100%" : "2px" }}
      preserveAspectRatio="none"
    >
      <line
        ref={pathRef as React.RefObject<SVGLineElement>}
        x1={variant === "horizontal" ? "0" : "1"}
        y1={variant === "horizontal" ? "1" : "0"}
        x2={variant === "horizontal" ? "100%" : "1"}
        y2={variant === "horizontal" ? "1" : "100%"}
        stroke={color}
        strokeWidth={strokeWidth}
        vectorEffect="non-scaling-stroke"
        opacity={0.3}
      />
    </svg>
  );
}
