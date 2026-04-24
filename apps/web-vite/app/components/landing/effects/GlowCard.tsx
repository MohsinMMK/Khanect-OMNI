"use client";

import { useRef, type ReactNode, type MouseEvent } from "react";
import { cn } from "@khanect/ui/lib/utils";
import { oklchAlpha } from "../lib/color";

interface GlowCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  tilt?: boolean;
  gradientBorder?: boolean;
}

export function GlowCard({
  children,
  className = "",
  glowColor = "var(--land-primary)",
  tilt = true,
  gradientBorder = true,
}: GlowCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!tilt || !cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 20;
    const rotateY = (centerX - x) / 20;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
    card.style.setProperty("--glow-x", `${x}px`);
    card.style.setProperty("--glow-y", `${y}px`);
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)";
  };

  return (
    <div
      ref={cardRef}
      className={cn(
        "group relative rounded-2xl border overflow-hidden",
        className
      )}
      style={{
        background: "var(--land-surface)",
        borderColor: "var(--land-border)",
        transformStyle: "preserve-3d",
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Ambient glow pulse */}
      <div
        className="absolute -top-20 left-1/2 -translate-x-1/2 size-40 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: oklchAlpha(glowColor, "20%") }}
      />

      {/* Hover glow from cursor */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: `radial-gradient(400px circle at var(--glow-x, 50%) var(--glow-y, 50%), ${oklchAlpha(glowColor, "8%")}, transparent 60%)`,
        }}
      />

      {/* Border glow */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ boxShadow: `inset 0 0 0 1px ${oklchAlpha(glowColor, "25%")}` }}
      />

      {/* Gradient border */}
      {gradientBorder && (
        <div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            padding: "1px",
            background: `conic-gradient(from var(--angle, 0deg), ${glowColor}, var(--land-secondary), var(--land-warm), ${glowColor})`,
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        />
      )}

      <div className="relative z-10">{children}</div>
    </div>
  );
}
