"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Play, CaretDown } from "@/components/icons/hugeicons";
import gsap from "gsap";
import { ParticleCanvas } from "../effects/ParticleCanvas";
import { MagneticButton } from "../effects/MagneticButton";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { getBrowserTenantSession } from "@/lib/auth/browser-session";

function MockupCard({
  className,
  children,
  reducedMotion,
  animation,
}: {
  className: string;
  children: React.ReactNode;
  reducedMotion: boolean;
  animation: string;
}) {
  return (
    <div
      className={`hero-mockup absolute rounded-xl border p-3 shadow-2xl ${className}`}
      style={{
        background: "var(--land-surface)",
        borderColor: "var(--land-border)",
        backdropFilter: "blur(12px)",
        animation: reducedMotion ? "none" : animation,
      }}
    >
      {children}
    </div>
  );
}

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
      gsap.from(".hero-badge", {
        y: 20,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        delay: 0.2,
      });
      gsap.from(".hero-title", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        delay: 0.4,
      });
      gsap.from(".hero-subtitle", {
        y: 20,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        delay: 0.6,
      });
      gsap.from(".hero-ctas", { y: 20, opacity: 0, duration: 0.7, ease: "power3.out", delay: 0.8 });
      gsap.from(".hero-chips", {
        y: 20,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        delay: 1.0,
      });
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
        const factor = (i + 1) * 8;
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
      style={{ background: "var(--land-bg)" }}
    >
      {/* Particle background */}
      <ParticleCanvas />

      {/* Gradient orbs for depth — 3 layers */}
      <div
        className="pointer-events-none absolute -left-40 -top-40 size-[700px] rounded-full blur-[140px]"
        style={{
          background: "var(--land-primary)",
          opacity: 0.08,
        }}
      />
      <div
        className="pointer-events-none absolute -bottom-32 -right-32 size-[600px] rounded-full blur-[120px]"
        style={{
          background: "var(--land-secondary)",
          opacity: 0.06,
        }}
      />
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[900px] rounded-full blur-[180px]"
        style={{
          background: "var(--land-primary)",
          opacity: 0.04,
        }}
      />

      {/* Dot grid overlay */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(circle, oklch(1 0 0) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          opacity: 0.03,
        }}
      />

      {/* Meridian grid lines */}
      <svg className="pointer-events-none absolute inset-0 w-full h-full" style={{ opacity: 0.04 }}>
        <defs>
          <pattern id="meridian-grid" width="100" height="100" patternUnits="userSpaceOnUse">
            <path
              d="M0,50 Q25,30 50,50 T100,50"
              fill="none"
              stroke="var(--land-primary)"
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#meridian-grid)" />
      </svg>

      <div
        ref={contentRef}
        className="relative z-10 mx-auto max-w-5xl text-center px-[clamp(1rem,4vw,3rem)] pt-20"
      >
        {/* Pill badge with live pulse */}
        <div
          className="hero-badge mb-8 inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 text-xs font-medium"
          style={{
            background: "oklch(0.70 0.20 155 / 8%)",
            borderColor: "oklch(0.70 0.20 155 / 22%)",
            color: "var(--land-primary)",
          }}
        >
          <span className="relative flex size-2">
            <span
              className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-40"
              style={{ background: "var(--land-primary)" }}
            />
            <span
              className="relative inline-flex size-2 rounded-full"
              style={{ background: "var(--land-primary)" }}
            />
          </span>
          Trusted by 5+ Hospitals in Hyderabad
        </div>

        {/* Title with gradient shimmer */}
        <h1
          className="hero-title mb-6 font-bold leading-[1.05]"
          style={{
            fontSize: "clamp(2.75rem, 7vw, 6rem)",
            color: "var(--land-text)",
            letterSpacing: "-0.02em",
          }}
        >
          Healthcare management
          <br />
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(135deg, var(--land-primary) 0%, oklch(0.78 0.16 160) 50%, var(--land-secondary) 100%)",
              backgroundSize: "200% 200%",
              animation: reducedMotion ? "none" : "meridian-travel 8s ease infinite",
            }}
          >
            reimagined.
          </span>
        </h1>

        {/* Subtitle with blur-to-sharp */}
        <p
          className="hero-subtitle mx-auto mb-10 max-w-xl leading-relaxed"
          style={{
            fontSize: "clamp(1.0625rem, 1.5vw, 1.25rem)",
            color: "var(--land-text-dim)",
          }}
        >
          One platform for every role — administration, clinical care, facilities, and fulfillment.
          ABDM-ready and DPDP-compliant.
        </p>

        {/* CTAs */}
        <div className="hero-ctas mb-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <MagneticButton
            className="inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold transition-opacity duration-200"
            style={{
              background: "var(--land-primary)",
              color: "var(--land-bg)",
            }}
            strength={0.2}
            glowRing
          >
            <Link to={primaryPath} className="flex items-center gap-2">
              {isChecking ? "Loading…" : primaryLabel}
              <ArrowRight className="size-4" />
            </Link>
          </MagneticButton>
          <MagneticButton
            className="inline-flex items-center gap-2 rounded-xl border px-7 py-3.5 text-sm font-semibold transition-colors duration-200 hover:bg-white/5"
            style={{
              borderColor: "var(--land-border)",
              color: "var(--land-text)",
            }}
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
                background: "var(--land-surface-elevated)",
                borderColor: "var(--land-border)",
                color: "var(--land-text-faint)",
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>

      {/* Floating mockup cards — 5 detailed dashboard cards */}
      <div className="pointer-events-none absolute inset-0 hidden lg:block">
        {/* Card 1: Patient List */}
        <MockupCard
          className="top-[16%] left-[6%] w-56"
          reducedMotion={reducedMotion}
          animation="float-ambient 7s ease-in-out infinite"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="size-2.5 rounded-full" style={{ background: "var(--land-primary)" }} />
            <div className="h-2 w-20 rounded skeleton-bg-light" />
          </div>
          <div className="flex flex-col gap-1.5">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="size-6 rounded-full skeleton-bg-lighter" />
                <div className="flex-1 flex flex-col gap-1">
                  <div className="h-2 w-full rounded skeleton-bg" />
                  <div className="h-1.5 w-2/3 rounded skeleton-bg-subtle" />
                </div>
              </div>
            ))}
          </div>
        </MockupCard>

        {/* Card 2: Analytics Chart */}
        <MockupCard
          className="top-[12%] right-[8%] w-52"
          reducedMotion={reducedMotion}
          animation="float-ambient 8s ease-in-out infinite 1s"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="h-2 w-16 rounded skeleton-bg-light" />
            <div className="text-[10px] font-medium" style={{ color: "var(--land-primary)" }}>
              +24%
            </div>
          </div>
          <div className="flex items-end gap-1 h-16">
            {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t"
                style={{
                  height: `${h}%`,
                  background: i === 5 ? "var(--land-primary)" : "var(--land-border)",
                }}
              />
            ))}
          </div>
        </MockupCard>

        {/* Card 3: Appointment Calendar */}
        <MockupCard
          className="top-[52%] right-[5%] w-52"
          reducedMotion={reducedMotion}
          animation="float-ambient 6s ease-in-out infinite 2s"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="h-2 w-20 rounded skeleton-bg-light" />
            <div className="size-4 rounded skeleton-bg-lighter" />
          </div>
          <div className="grid grid-cols-7 gap-1">
            {[...Array(14)].map((_, i) => (
              <div
                key={i}
                className="aspect-square rounded"
                style={{
                  background: i === 8 ? "var(--land-primary)" : "var(--land-border)",
                  opacity: i > 10 ? 0.5 : 1,
                }}
              />
            ))}
          </div>
        </MockupCard>

        {/* Card 4: Notification / Alert */}
        <MockupCard
          className="bottom-[18%] left-[10%] w-48"
          reducedMotion={reducedMotion}
          animation="float-ambient 9s ease-in-out infinite 0.5s"
        >
          <div className="flex items-center gap-2 mb-2">
            <div
              className="size-6 rounded-full flex items-center justify-center"
              style={{ background: "oklch(0.72 0.14 15 / 20%)" }}
            >
              <div
                className="size-2 rounded-full"
                style={{ background: "var(--land-accent-rose)" }}
              />
            </div>
            <div className="h-2 w-14 rounded skeleton-bg-light" />
          </div>
          <div className="h-2 w-full rounded mb-1 skeleton-bg" />
          <div className="h-2 w-3/4 rounded skeleton-bg-faint" />
        </MockupCard>

        {/* Card 5: Vitals / Stats */}
        <MockupCard
          className="bottom-[12%] right-[15%] w-44"
          reducedMotion={reducedMotion}
          animation="float-ambient 7s ease-in-out infinite 3s"
        >
          <div className="flex items-center gap-2 mb-2">
            <div
              className="size-6 rounded-full flex items-center justify-center"
              style={{ background: "oklch(0.70 0.20 155 / 15%)" }}
            >
              <div className="size-2 rounded-full" style={{ background: "var(--land-primary)" }} />
            </div>
            <div className="h-2 w-12 rounded skeleton-bg-light" />
          </div>
          <div className="flex items-end gap-2">
            <div className="text-lg font-bold" style={{ color: "var(--land-text)" }}>
              98.6
            </div>
            <div className="text-[10px] mb-1" style={{ color: "var(--land-text-faint)" }}>
              °F
            </div>
          </div>
          <div className="h-1.5 w-full rounded-full mt-1 skeleton-bg">
            <div
              className="h-full w-4/5 rounded-full"
              style={{ background: "var(--land-primary)" }}
            />
          </div>
        </MockupCard>
      </div>

      {/* Scroll indicator — vertical drawing line */}
      <div
        className="hero-scroll absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{ color: "var(--land-text-faint)" }}
      >
        <span className="text-[10px] uppercase tracking-[0.2em] font-medium">Explore</span>
        <div className="relative w-px h-8 overflow-hidden skeleton-bg-strong">
          <div
            className="absolute top-0 left-0 w-full animate-bounce"
            style={{
              height: "50%",
              background: "linear-gradient(180deg, var(--land-primary), transparent)",
            }}
          />
        </div>
        <CaretDown className="size-4 animate-bounce" />
      </div>
    </section>
  );
}
