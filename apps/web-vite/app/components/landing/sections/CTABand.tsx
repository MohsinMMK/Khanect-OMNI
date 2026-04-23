"use client";

import { Link } from "@tanstack/react-router";
import { ArrowRight } from "@phosphor-icons/react";
import { ScrollReveal } from "../effects/ScrollReveal";
import { MagneticButton } from "../effects/MagneticButton";

export function CTABand() {
  return (
    <section className="py-24 px-[clamp(1rem,4vw,3rem)]">
      <ScrollReveal>
        <div
          className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl px-8 py-20 text-center"
          style={{
            background: "oklch(0.08 0.008 225)",
            border: "1px solid oklch(1 0 0 / 8%)",
          }}
        >
          {/* Animated gradient orbs */}
          <div
            className="pointer-events-none absolute -left-40 top-1/2 -translate-y-1/2 size-[500px] rounded-full blur-[120px] animate-pulse"
            style={{ background: "oklch(0.42 0.18 165 / 35%)", animationDuration: "4s" }}
          />
          <div
            className="pointer-events-none absolute -right-40 top-1/2 -translate-y-1/2 size-[400px] rounded-full blur-[100px] animate-pulse"
            style={{ background: "oklch(0.38 0.14 230 / 25%)", animationDuration: "5s", animationDelay: "1s" }}
          />

          {/* Dot grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: "radial-gradient(circle, oklch(1 0 0) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />

          <div className="relative z-10">
            <h2
              className="font-bold tracking-tight mb-5"
              style={{ fontSize: "clamp(1.75rem, 4vw, 3rem)", color: "oklch(0.97 0.005 90)" }}
            >
              Ready to transform your operations?
            </h2>
            <p
              className="mx-auto mb-10 max-w-lg text-base"
              style={{ color: "oklch(0.72 0.012 220)" }}
            >
              Join hospitals across Hyderabad already running on Khanect OMNI.
              Start your free trial today — no credit card required.
            </p>
            <MagneticButton
              className="inline-flex items-center gap-2 rounded-xl px-8 py-4 text-sm font-semibold bg-[oklch(0.97_0.005_90)] text-[oklch(0.06_0.01_230)] hover:opacity-90 transition-opacity duration-200"
              strength={0.2}
            >
              <Link to="/login" className="flex items-center gap-2">
                Get started free
                <ArrowRight className="size-4" />
              </Link>
            </MagneticButton>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
