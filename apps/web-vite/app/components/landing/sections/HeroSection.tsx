"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Play, CaretDown } from "@phosphor-icons/react";
import gsap from "gsap";
import { ParticleCanvas } from "../effects/ParticleCanvas";
import { MagneticButton } from "../effects/MagneticButton";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { getBrowserTenantSession } from "@/lib/auth/browser-session";

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    getBrowserTenantSession()
      .then((session) => setIsAuthenticated(!!session?.userId && !!session?.tenantId))
      .catch(() => setIsAuthenticated(false))
      .finally(() => setIsChecking(false));
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const content = contentRef.current;
    if (!content) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-badge", { y: 20, opacity: 0, duration: 0.7, ease: "power3.out", delay: 0.2 });
      gsap.from(".hero-title", { y: 30, opacity: 0, duration: 0.8, ease: "power3.out", delay: 0.4 });
      gsap.from(".hero-subtitle", { y: 20, opacity: 0, duration: 0.7, ease: "power3.out", delay: 0.6 });
      gsap.from(".hero-ctas", { y: 20, opacity: 0, duration: 0.7, ease: "power3.out", delay: 0.8 });
      gsap.from(".hero-chips", { y: 20, opacity: 0, duration: 0.7, ease: "power3.out", delay: 1.0 });
      gsap.from(".hero-scroll", { opacity: 0, duration: 1, delay: 1.4 });
      gsap.from(".hero-mockup", {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        delay: 0.9,
        stagger: 0.15,
      });
    }, content);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Mouse parallax for mockups
  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const mockups = section.querySelectorAll(".hero-mockup");

    const onMouseMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      mockups.forEach((el, i) => {
        const factor = (i + 1) * 12;
        gsap.to(el, {
          x: x * factor,
          y: y * factor,
          duration: 0.8,
          ease: "power2.out",
        });
      });
    };

    section.addEventListener("mousemove", onMouseMove);
    return () => section.removeEventListener("mousemove", onMouseMove);
  }, [reducedMotion]);

  const primaryPath = isAuthenticated ? "/dashboard" : "/login";
  const primaryLabel = isAuthenticated ? "Continue to Dashboard" : "Get started";

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[100dvh] flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "oklch(0.06 0.01 230)" }}
    >
      {/* Particle background */}
      <ParticleCanvas />

      {/* Gradient orbs for depth */}
      <div
        className="pointer-events-none absolute -left-40 -top-40 size-[700px] rounded-full blur-[140px] opacity-30"
        style={{ background: "oklch(0.42 0.18 165 / 30%)" }}
      />
      <div
        className="pointer-events-none absolute -bottom-32 -right-32 size-[600px] rounded-full blur-[120px] opacity-20"
        style={{ background: "oklch(0.38 0.14 230 / 25%)" }}
      />

      {/* Dot grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: "radial-gradient(circle, oklch(1 0 0) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div ref={contentRef} className="relative z-10 mx-auto max-w-5xl text-center px-[clamp(1rem,4vw,3rem)] pt-20">
        {/* Pill badge */}
        <div className="hero-badge mb-8 inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 text-xs font-medium"
          style={{
            background: "oklch(0.72 0.18 165 / 8%)",
            borderColor: "oklch(0.72 0.18 165 / 22%)",
            color: "oklch(0.72 0.18 165)",
          }}
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-40" />
            <span className="relative inline-flex size-2 rounded-full bg-current" />
          </span>
          Built for Indian Healthcare
        </div>

        {/* Title */}
        <h1 className="hero-title mb-6 font-bold leading-[1.05] tracking-[-0.03em]"
          style={{ fontSize: "clamp(2.75rem, 7vw, 6rem)", color: "oklch(0.97 0.005 90)" }}
        >
          Healthcare management
          <br />
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage: "linear-gradient(135deg, oklch(0.72 0.18 165) 0%, oklch(0.78 0.12 175) 50%, oklch(0.65 0.15 230) 100%)",
            }}
          >
            reimagined.
          </span>
        </h1>

        {/* Subtitle */}
        <p
          className="hero-subtitle mx-auto mb-10 max-w-xl leading-relaxed"
          style={{ fontSize: "clamp(1.0625rem, 1.5vw, 1.25rem)", color: "oklch(0.72 0.012 220)" }}
        >
          One platform for every role — administration, clinical care, facilities, and
          fulfillment. ABDM-ready and DPDP-compliant.
        </p>

        {/* CTAs */}
        <div className="hero-ctas mb-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <MagneticButton
            className="inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold bg-[oklch(0.72_0.18_165)] text-[oklch(0.06_0.01_230)] hover:opacity-90 transition-opacity duration-200"
            strength={0.2}
          >
            <Link to={primaryPath} className="flex items-center gap-2">
              {isChecking ? "Loading…" : primaryLabel}
              <ArrowRight className="size-4" />
            </Link>
          </MagneticButton>
          <MagneticButton
            className="inline-flex items-center gap-2 rounded-xl border px-7 py-3.5 text-sm font-semibold text-[oklch(0.97_0.005_90)] hover:bg-white/5 transition-colors duration-200"
            style={{ borderColor: "oklch(1 0 0 / 10%)" }}
            strength={0.15}
          >
            <Play className="size-4" weight="fill" />
            Watch demo
          </MagneticButton>
        </div>

        {/* Stat chips */}
        <div className="hero-chips flex flex-wrap items-center justify-center gap-3">
          {["5+ Hospitals", "10,000+ Patients", "ABDM Ready", "DPDP Compliant"].map((chip) => (
            <div
              key={chip}
              className="rounded-full border px-3.5 py-1.5 text-xs font-medium"
              style={{
                background: "oklch(0.11 0.008 225 / 60%)",
                borderColor: "oklch(1 0 0 / 8%)",
                color: "oklch(0.65 0.012 220)",
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>

      {/* Floating mockup cards */}
      <div className="pointer-events-none absolute inset-0 hidden lg:block">
        <div
          className="hero-mockup absolute top-[18%] left-[8%] w-56 rounded-xl border p-3 shadow-2xl"
          style={{
            background: "oklch(0.11 0.008 225 / 80%)",
            borderColor: "oklch(1 0 0 / 10%)",
            backdropFilter: "blur(12px)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="size-2.5 rounded-full bg-[oklch(0.72_0.18_165)]" />
            <div className="h-2 w-20 rounded bg-[oklch(1_0_0_/8%)]" />
          </div>
          <div className="space-y-1.5">
            <div className="h-2 w-full rounded bg-[oklch(1_0_0_/5%)]" />
            <div className="h-2 w-3/4 rounded bg-[oklch(1_0_0_/5%)]" />
          </div>
        </div>

        <div
          className="hero-mockup absolute top-[55%] right-[6%] w-52 rounded-xl border p-3 shadow-2xl"
          style={{
            background: "oklch(0.11 0.008 225 / 80%)",
            borderColor: "oklch(1 0 0 / 10%)",
            backdropFilter: "blur(12px)",
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="h-2 w-16 rounded bg-[oklch(1_0_0_/8%)]" />
            <div className="size-4 rounded bg-[oklch(0.72_0.18_165_/20%)]" />
          </div>
          <div className="flex gap-2">
            <div className="flex-1 h-12 rounded bg-[oklch(1_0_0_/5%)]" />
            <div className="flex-1 h-12 rounded bg-[oklch(1_0_0_/5%)]" />
          </div>
        </div>

        <div
          className="hero-mockup absolute bottom-[15%] left-[12%] w-48 rounded-xl border p-3 shadow-2xl"
          style={{
            background: "oklch(0.11 0.008 225 / 80%)",
            borderColor: "oklch(1 0 0 / 10%)",
            backdropFilter: "blur(12px)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-full bg-[oklch(0.72_0.18_165_/20%)]" />
            <div className="h-2 w-14 rounded bg-[oklch(1_0_0_/8%)]" />
          </div>
          <div className="h-2 w-full rounded bg-[oklch(1_0_0_/5%)]" />
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="hero-scroll absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[oklch(0.55_0.012_220)]">
        <span className="text-[10px] uppercase tracking-[0.2em] font-medium">Scroll</span>
        <CaretDown className="size-4 animate-bounce" />
      </div>
    </section>
  );
}
