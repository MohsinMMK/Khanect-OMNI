import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Buildings, CalendarDots, ShieldCheck } from "@/components/icons/phosphor";
import { ArrowRight, ArrowDown, Gear, Stethoscope, Package } from "@phosphor-icons/react";
import { PersonaCard } from "../components/persona-card";
import { cn } from "@khanect/ui/lib/utils";
import { getBrowserTenantSession } from "../lib/auth/browser-session";

export const Route = createFileRoute("/")({
  loader: async () => null,
  component: LandingPage,
});

/* ------------------------------------------------------------------ */
/*  Scoped CSS — keyframes + landing vars                             */
/* ------------------------------------------------------------------ */

const LANDING_STYLES = `
  .landing-root {
    --land-bg:      oklch(0.09 0.015 230);
    --land-surface: oklch(0.13 0.012 225);
    --land-border:  oklch(1 0 0 / 8%);
    --land-text:    oklch(0.95 0.008 90);
    --land-muted:   oklch(0.6 0.018 220);
    --land-primary: oklch(0.68 0.16 165);
    --land-glow:    oklch(0.55 0.18 165 / 18%);
  }
  @keyframes fadeSlideUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeSlideDown {
    from { opacity: 0; transform: translateY(-10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes auroraShift {
    0%,100% { transform: translate(0, 0)    scale(1);    }
    33%     { transform: translate(80px, -60px) scale(1.15); }
    66%     { transform: translate(-50px, 40px) scale(0.92); }
  }
  @keyframes auroraShift2 {
    0%,100% { transform: translate(0, 0)   scale(1);    }
    33%     { transform: translate(-70px, 50px) scale(1.1);  }
    66%     { transform: translate(60px, -40px) scale(0.95); }
  }
  @keyframes marquee {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
  }
  @keyframes scrollBounce {
    0%,100% { transform: translateY(0);   opacity: 0.5; }
    50%     { transform: translateY(7px); opacity: 1;   }
  }
  .landing-fade-up   { animation: fadeSlideUp   0.65s ease both; }
  .landing-fade-down { animation: fadeSlideDown 0.5s  ease both; }
  .landing-delay-1   { animation-delay: 0.1s;  }
  .landing-delay-2   { animation-delay: 0.25s; }
  .landing-delay-3   { animation-delay: 0.4s;  }
  .landing-delay-4   { animation-delay: 0.55s; }
  .landing-delay-5   { animation-delay: 0.7s;  }
  .aurora-1  { animation: auroraShift  13s ease-in-out infinite; }
  .aurora-2  { animation: auroraShift2 17s ease-in-out infinite; }
  .marquee-track { animation: marquee 30s linear infinite; }
  .scroll-hint   { animation: scrollBounce 1.9s ease-in-out infinite; }
`;

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function LandingPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking]           = useState(true);
  const [scrolled, setScrolled]               = useState(false);

  useEffect(() => {
    getBrowserTenantSession()
      .then((session) => {
        setIsAuthenticated(!!session?.userId && !!session?.tenantId);
      })
      .catch(() => setIsAuthenticated(false))
      .finally(() => setIsChecking(false));
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const primaryPath  = isAuthenticated ? "/dashboard" : "/login";
  const primaryLabel = isAuthenticated ? "Continue to Dashboard" : "Get started";
  const secondaryLabel = isAuthenticated ? "Go to Dashboard" : "Sign in";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: LANDING_STYLES }} />

      <div
        className="landing-root dark min-h-screen font-sans"
        style={{ background: "var(--land-bg)", color: "var(--land-text)" }}
      >

        {/* ── NAV ──────────────────────────────────────────── */}
        <header
          className={cn(
            "landing-fade-down sticky top-0 z-50 h-14 flex items-center px-4 sm:px-8 transition-all duration-300",
          )}
          style={{
            background: scrolled
              ? "color-mix(in srgb, var(--land-bg) 88%, transparent)"
              : "transparent",
            borderBottom: scrolled
              ? "1px solid var(--land-border)"
              : "1px solid transparent",
            backdropFilter: scrolled ? "blur(12px)" : "none",
            WebkitBackdropFilter: scrolled ? "blur(12px)" : "none",
          }}
        >
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <div
                className="flex size-8 items-center justify-center rounded-lg text-sm font-bold select-none"
                style={{ background: "var(--land-primary)", color: "var(--land-bg)" }}
              >
                K
              </div>
              <span
                className="text-[15px] font-semibold tracking-tight"
                style={{ color: "var(--land-text)" }}
              >
                Khanect
              </span>
            </Link>

            <Link
              to="/login"
              className="rounded-lg border px-4 py-1.5 text-sm font-medium transition-all duration-150 hover:bg-white/5"
              style={{ borderColor: "var(--land-border)", color: "var(--land-muted)" }}
            >
              Sign in
            </Link>
          </div>
        </header>

        {/* ── HERO ─────────────────────────────────────────── */}
        <section className="relative flex min-h-[calc(100svh-3.5rem)] flex-col items-center justify-center overflow-hidden px-4 py-24">

          {/* Aurora orbs */}
          <div
            className="aurora-1 pointer-events-none absolute -left-32 -top-32 size-[640px] rounded-full blur-[130px]"
            style={{ background: "oklch(0.42 0.18 165 / 24%)" }}
          />
          <div
            className="aurora-2 pointer-events-none absolute -bottom-24 -right-24 size-[520px] rounded-full blur-[110px]"
            style={{ background: "oklch(0.38 0.14 230 / 20%)" }}
          />

          {/* Dot grid */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle, oklch(1 0 0 / 6%) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />

          <div className="relative z-10 mx-auto max-w-4xl text-center">
            {/* Pill badge */}
            <div
              className="landing-fade-up landing-delay-1 mb-8 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-medium"
              style={{
                background: "color-mix(in srgb, var(--land-primary) 10%, transparent)",
                borderColor: "color-mix(in srgb, var(--land-primary) 28%, transparent)",
                color: "var(--land-primary)",
              }}
            >
              <span className="size-1.5 rounded-full bg-current" />
              Built for Indian Healthcare
            </div>

            {/* H1 */}
            <h1
              className="landing-fade-up landing-delay-2 mb-6 text-5xl font-bold leading-[1.04] tracking-[-0.03em] sm:text-6xl lg:text-7xl"
              style={{ color: "var(--land-text)" }}
            >
              Healthcare management
              <br />
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, var(--land-primary) 0%, oklch(0.78 0.1 175) 100%)",
                }}
              >
                reimagined.
              </span>
            </h1>

            {/* Subheadline */}
            <p
              className="landing-fade-up landing-delay-3 mx-auto mb-10 max-w-2xl text-lg leading-relaxed sm:text-xl"
              style={{ color: "var(--land-muted)" }}
            >
              One platform for every role — administration, clinical care, facilities,
              and fulfillment. ABDM-ready and DPDP-compliant.
            </p>

            {/* CTAs */}
            <div className="landing-fade-up landing-delay-4 mb-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to={primaryPath}
                className="flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-150 hover:scale-[1.02] hover:opacity-90"
                style={{ background: "var(--land-primary)", color: "var(--land-bg)" }}
              >
                {isChecking ? "Loading…" : primaryLabel}
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to={primaryPath}
                className="flex items-center gap-2 rounded-xl border px-6 py-3 text-sm font-semibold transition-all duration-150 hover:bg-white/5"
                style={{ borderColor: "var(--land-border)", color: "var(--land-text)" }}
              >
                {isChecking ? "Loading…" : secondaryLabel}
              </Link>
            </div>

            {/* Stat chips */}
            <div className="landing-fade-up landing-delay-5 flex flex-wrap items-center justify-center gap-3">
              {["5+ Hospitals", "10,000+ Patients", "ABDM Ready", "DPDP Compliant"].map(
                (chip) => (
                  <div
                    key={chip}
                    className="rounded-full border px-3.5 py-1 text-xs font-medium"
                    style={{
                      background:
                        "color-mix(in srgb, var(--land-surface) 70%, transparent)",
                      borderColor: "var(--land-border)",
                      color: "var(--land-muted)",
                    }}
                  >
                    {chip}
                  </div>
                )
              )}
            </div>
          </div>

          {/* Scroll hint */}
          <div
            className="scroll-hint absolute bottom-8 left-1/2 -translate-x-1/2"
            style={{ color: "var(--land-muted)" }}
          >
            <ArrowDown className="size-5" />
          </div>
        </section>

        {/* ── ROLE MARQUEE ─────────────────────────────────── */}
        <div
          className="overflow-hidden border-y py-4"
          style={{ borderColor: "var(--land-border)" }}
        >
          <div
            className="marquee-track flex whitespace-nowrap gap-12 text-sm font-medium"
            style={{ width: "max-content", color: "var(--land-muted)" }}
          >
            {[0, 1].map((i) => (
              <span key={i} className="flex items-center gap-12">
                {[
                  "Administrator",
                  "Clinical Provider",
                  "Facilities Manager",
                  "Fulfillment Staff",
                  "Platform Admin",
                  "Hospital CXO",
                ].map((role, j) => (
                  <span key={role} className="flex items-center gap-12">
                    {role}
                    {j < 5 && (
                      <span style={{ color: "var(--land-primary)" }}>·</span>
                    )}
                  </span>
                ))}
                <span style={{ color: "var(--land-primary)" }}>·</span>
              </span>
            ))}
          </div>
        </div>

        {/* ── PERSONA SECTION ──────────────────────────────── */}
        <section className="px-4 py-24">
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 text-center">
              <h2
                className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl"
                style={{ color: "var(--land-text)" }}
              >
                Built for every role
              </h2>
              <p
                className="mx-auto max-w-xl text-base"
                style={{ color: "var(--land-muted)" }}
              >
                Specialized interfaces designed for each persona in your healthcare
                ecosystem
              </p>
            </div>

            <div className="grid auto-rows-[15rem] grid-cols-1 gap-3 md:grid-cols-2">
              <PersonaCard
                name="Admin"
                description="Hospital administration, staff management, and full operational oversight from one command center."
                Icon={Gear}
                accentColor="oklch(0.75 0.15 78)"
                accentGlow="oklch(0.65 0.15 78 / 22%)"
              />
              <PersonaCard
                name="Provider"
                description="Clinical care workflows, patient management, and treatment planning built for physicians."
                Icon={Stethoscope}
                accentColor="oklch(0.68 0.16 165)"
                accentGlow="oklch(0.55 0.18 165 / 22%)"
              />
              <PersonaCard
                name="Facilities"
                description="Asset management, maintenance tracking, and resource allocation for your facility teams."
                Icon={Buildings}
                accentColor="oklch(0.68 0.14 230)"
                accentGlow="oklch(0.55 0.14 230 / 22%)"
              />
              <PersonaCard
                name="Fulfillment"
                description="Inventory control, pharmacy management, and supply chain visibility end-to-end."
                Icon={Package}
                accentColor="oklch(0.72 0.14 290)"
                accentGlow="oklch(0.58 0.14 290 / 22%)"
              />
            </div>
          </div>
        </section>

        {/* ── COMPLIANCE STRIP ─────────────────────────────── */}
        <section className="px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 text-center">
              <h2
                className="mb-3 text-2xl font-bold tracking-tight sm:text-3xl"
                style={{ color: "var(--land-text)" }}
              >
                India-first, compliance-ready
              </h2>
              <p className="text-sm" style={{ color: "var(--land-muted)" }}>
                Designed from the ground up for the Indian healthcare regulatory landscape
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <ComplianceCard
                icon={<ShieldCheck className="size-5" weight="duotone" />}
                title="DPDP Compliant"
                description="Built with India's Digital Personal Data Protection Act in mind. All patient data stays within Indian borders."
                accentColor="oklch(0.75 0.15 78)"
              />
              <ComplianceCard
                icon={<CalendarDots className="size-5" weight="duotone" />}
                title="ABDM Ready"
                description="Integrated with Ayushman Bharat Digital Mission for seamless ABHA-based health record connectivity."
                accentColor="oklch(0.68 0.16 165)"
              />
              <ComplianceCard
                icon={<Buildings className="size-5" weight="duotone" />}
                title="Multi-tenant"
                description="One platform, multiple hospitals. Complete data isolation between tenants with hospital-level RLS."
                accentColor="oklch(0.68 0.14 230)"
              />
            </div>
          </div>
        </section>

        {/* ── CTA BAND ─────────────────────────────────────── */}
        <section className="relative mx-4 mb-16 overflow-hidden rounded-2xl px-8 py-16 text-center">
          {/* Background gradient */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 30% 50%, oklch(0.42 0.18 165 / 65%) 0%, oklch(0.32 0.14 210 / 55%) 55%, var(--land-bg) 100%)",
            }}
          />
          {/* Dot grid overlay */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle, oklch(1 0 0 / 5%) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 rounded-2xl"
            style={{ border: "1px solid var(--land-border)" }}
          />

          <div className="relative z-10">
            <h2
              className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: "var(--land-text)" }}
            >
              Ready to transform your operations?
            </h2>
            <p
              className="mx-auto mb-8 max-w-lg text-base"
              style={{ color: "oklch(0.82 0.04 165)" }}
            >
              Join hospitals across Hyderabad already running on Khanect OMNI.
            </p>
            <Link
              to={primaryPath}
              className="inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold transition-all duration-150 hover:scale-[1.02] hover:opacity-90"
              style={{ background: "var(--land-text)", color: "var(--land-bg)" }}
            >
              {isChecking ? "Loading…" : primaryLabel}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        {/* ── FOOTER ───────────────────────────────────────── */}
        <footer
          className="border-t px-4 py-8"
          style={{ borderColor: "var(--land-border)" }}
        >
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <div
                className="flex size-7 items-center justify-center rounded-md text-xs font-bold select-none"
                style={{ background: "var(--land-primary)", color: "var(--land-bg)" }}
              >
                K
              </div>
              <span
                className="text-sm font-semibold"
                style={{ color: "var(--land-text)" }}
              >
                Khanect Health
              </span>
            </div>
            <p className="text-xs" style={{ color: "var(--land-muted)" }}>
              © 2025 Khanect Health. All rights reserved.
            </p>
          </div>
        </footer>

      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Compliance card                                                    */
/* ------------------------------------------------------------------ */

function ComplianceCard({
  icon,
  title,
  description,
  accentColor,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  accentColor: string;
}) {
  return (
    <div
      className="group rounded-xl p-5 transition-all duration-200 hover:-translate-y-0.5"
      style={{
        background: "var(--land-surface)",
        borderTopWidth: "1px",
        borderRightWidth: "1px",
        borderBottomWidth: "1px",
        borderLeftWidth: "3px",
        borderStyle: "solid",
        borderTopColor: "var(--land-border)",
        borderRightColor: "var(--land-border)",
        borderBottomColor: "var(--land-border)",
        borderLeftColor: accentColor,
      }}
    >
      <div
        className="mb-3 inline-flex size-9 items-center justify-center rounded-lg"
        style={{
          background: `color-mix(in srgb, ${accentColor} 14%, transparent)`,
          color: accentColor,
        }}
      >
        {icon}
      </div>
      <h3
        className="mb-1.5 text-base font-semibold"
        style={{ color: "var(--land-text)" }}
      >
        {title}
      </h3>
      <p className="text-sm leading-relaxed" style={{ color: "var(--land-muted)" }}>
        {description}
      </p>
    </div>
  );
}
