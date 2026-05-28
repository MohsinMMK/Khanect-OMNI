"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { oklchAlpha } from "../lib/color";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  pulsePhase: number;
  pulseSpeed: number;
  isDataPacket?: boolean;
}

const COLORS = [
  "oklch(0.70 0.20 155)", // vibrant teal primary
  "oklch(0.62 0.14 250)", // clinical blue secondary
  "oklch(0.78 0.16 75)", // warm amber
  "oklch(0.72 0.14 15)", // rose accent
];

const DATA_PACKET_COLOR = "oklch(0.85 0.10 155)";

export function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let particles: Particle[] = [];
    let mouse = { x: -9999, y: -9999 };
    let isVisible = true;
    let canvasW = 0;
    let canvasH = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0 },
    );
    observer.observe(canvas);

    function resize() {
      const c = canvas;
      const context = ctx;
      if (!c || !context) return;
      const dpr = Math.min(window.devicePixelRatio, 2);
      const rect = c.getBoundingClientRect();
      canvasW = rect.width;
      canvasH = rect.height;
      c.width = rect.width * dpr;
      c.height = rect.height * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles(rect.width, rect.height);
    }

    function initParticles(w: number, h: number) {
      const count = Math.min(80, Math.floor((w * h) / 15000));
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          radius: Math.random() * 2 + 1,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          pulsePhase: Math.random() * Math.PI * 2,
          pulseSpeed: 0.02 + Math.random() * 0.03,
          isDataPacket: false,
        });
      }
      // Add 3-5 data packets
      const packetCount = Math.min(5, Math.floor(count / 15));
      for (let i = 0; i < packetCount; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.6,
          radius: 2.5,
          color: DATA_PACKET_COLOR,
          pulsePhase: Math.random() * Math.PI * 2,
          pulseSpeed: 0.04 + Math.random() * 0.04,
          isDataPacket: true,
        });
      }
    }

    function draw() {
      if (!ctx) return;

      if (isVisible && canvasW > 0 && canvasH > 0) {
        const w = canvasW;
        const h = canvasH;

        ctx.clearRect(0, 0, w, h);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          if (!reducedMotion) {
            p.x += p.vx;
            p.y += p.vy;
            p.pulsePhase += p.pulseSpeed;

            if (p.x < 0 || p.x > w) p.vx *= -1;
            if (p.y < 0 || p.y > h) p.vy *= -1;

            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 120 && dist > 0) {
              const force = (120 - dist) / 120;
              p.vx += (dx / dist) * force * 0.5;
              p.vy += (dy / dist) * force * 0.5;
            }

            p.vx *= 0.99;
            p.vy *= 0.99;
          }

          // Draw connections
          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const cdx = p.x - p2.x;
            const cdy = p.y - p2.y;
            const cdistSq = cdx * cdx + cdy * cdy;

            if (cdistSq < 19600) {
              // 140^2
              const cdist = Math.sqrt(cdistSq);
              const alpha = (1 - cdist / 140) * 0.12;
              ctx.beginPath();
              ctx.strokeStyle = `oklch(0.70 0.20 155 / ${alpha})`;
              ctx.lineWidth = p.isDataPacket || p2.isDataPacket ? 0.8 : 0.5;
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }

          // Draw particle
          const pulse = Math.sin(p.pulsePhase) * 0.3 + 0.7;
          const baseRadius = p.isDataPacket ? p.radius * 1.2 : p.radius;
          const r = baseRadius * pulse;

          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.isDataPacket ? 0.9 * pulse : 0.6 * pulse;
          ctx.fill();
          ctx.globalAlpha = 1;

          // Glow
          const glowRadius = baseRadius * pulse * (p.isDataPacket ? 5 : 3);
          ctx.beginPath();
          ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
          const glowAlpha = p.isDataPacket ? "0.25" : "0.15";
          grad.addColorStop(0, oklchAlpha(p.color, glowAlpha));
          grad.addColorStop(1, "transparent");
          ctx.fillStyle = grad;
          ctx.fill();

          // Data packet trail
          if (p.isDataPacket && !reducedMotion) {
            const trailLength = 8;
            const trailGrad = ctx.createRadialGradient(
              p.x - p.vx * trailLength,
              p.y - p.vy * trailLength,
              0,
              p.x,
              p.y,
              trailLength,
            );
            trailGrad.addColorStop(0, "transparent");
            trailGrad.addColorStop(1, oklchAlpha(p.color, "0.1"));
            ctx.beginPath();
            ctx.arc(
              p.x - (p.vx * trailLength) / 2,
              p.y - (p.vy * trailLength) / 2,
              trailLength,
              0,
              Math.PI * 2,
            );
            ctx.fillStyle = trailGrad;
            ctx.fill();
          }
        }
      }

      animId = requestAnimationFrame(draw);
    }

    let mouseRaf = 0;
    function onMouseMove(e: MouseEvent) {
      if (mouseRaf) return;
      mouseRaf = requestAnimationFrame(() => {
        const c = canvas;
        if (!c) {
          mouseRaf = 0;
          return;
        }
        const rect = c.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouseRaf = 0;
      });
    }

    function onMouseLeave() {
      if (mouseRaf) {
        cancelAnimationFrame(mouseRaf);
        mouseRaf = 0;
      }
      mouse.x = -9999;
      mouse.y = -9999;
    }

    resize();
    draw();

    window.addEventListener("resize", resize);
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("mouseleave", onMouseLeave);

    return () => {
      cancelAnimationFrame(animId);
      if (mouseRaf) cancelAnimationFrame(mouseRaf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ pointerEvents: "auto" }}
    />
  );
}
