"use client";

import { useRef, useEffect, type ReactNode } from "react";
import gsap from "gsap";
import { useReducedMotion } from "../hooks/useReducedMotion";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  strength?: number;
  onClick?: () => void;
  glowRing?: boolean;
}

export function MagneticButton({
  children,
  className = "",
  style,
  strength = 0.3,
  onClick,
  glowRing = true,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const btn = ref.current;
    if (!btn) return;

    // Disable magnetic effect on touch devices
    const isTouchDevice = navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    const onMove = (e: MouseEvent) => {
      const rect = btn.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distX = e.clientX - centerX;
      const distY = e.clientY - centerY;
      const dist = Math.sqrt(distX * distX + distY * distY);

      if (dist < 100) {
        gsap.to(btn, {
          x: distX * strength,
          y: distY * strength,
          duration: 0.3,
          ease: "power2.out",
        });
      }
    };

    const onLeave = () => {
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: "elastic.out(1, 0.3)",
      });
    };

    btn.addEventListener("mousemove", onMove);
    btn.addEventListener("mouseleave", onLeave);

    return () => {
      btn.removeEventListener("mousemove", onMove);
      btn.removeEventListener("mouseleave", onLeave);
    };
  }, [reducedMotion, strength]);

  return (
    <button
      ref={ref}
      className={`relative ${className}`}
      style={style}
      onClick={onClick}
      type="button"
    >
      {glowRing && (
        <span
          className="absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 pointer-events-none"
          style={{
            boxShadow: "0 0 20px oklch(0.70 0.20 155 / 20%), 0 0 40px oklch(0.70 0.20 155 / 10%)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.opacity = "1";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.opacity = "0";
          }}
        />
      )}
      <span className="relative z-10">{children}</span>
    </button>
  );
}
