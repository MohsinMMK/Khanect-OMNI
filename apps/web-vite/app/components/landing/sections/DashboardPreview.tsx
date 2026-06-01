"use client";

import { ScrollReveal } from "../effects/ScrollReveal";
import { Pulse } from "@/components/icons/hugeicons";

export function DashboardPreview() {
  return (
    <section className="py-24 px-[clamp(1rem,4vw,3rem)]" style={{ background: "var(--land-bg)" }}>
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="text-center mb-16">
          <h2
            className="font-bold tracking-tight mb-4"
            style={{
              fontSize: "clamp(1.75rem, 4vw, 3rem)",
              color: "var(--land-text)",
              letterSpacing: "-0.02em",
            }}
          >
            See your hospital, <span style={{ color: "var(--land-primary)" }}>in real time.</span>
          </h2>
          <p className="mx-auto max-w-xl text-base" style={{ color: "var(--land-text-faint)" }}>
            A unified view of every department, every patient, every decision.
          </p>
        </ScrollReveal>

        <ScrollReveal>
          {/* Browser frame */}
          <div
            className="relative mx-auto max-w-4xl rounded-xl border overflow-hidden shadow-2xl"
            style={{
              background: "var(--land-surface-elevated)",
              borderColor: "var(--land-border)",
            }}
          >
            {/* Browser chrome */}
            <div
              className="flex items-center gap-2 px-4 py-3 border-b skeleton-bg-subtle"
              style={{ borderColor: "var(--land-border)" }}
            >
              <div className="flex gap-1.5">
                <div
                  className="size-3 rounded-full"
                  style={{ background: "oklch(0.70 0.15 30)" }}
                />
                <div
                  className="size-3 rounded-full"
                  style={{ background: "oklch(0.75 0.15 90)" }}
                />
                <div
                  className="size-3 rounded-full"
                  style={{ background: "oklch(0.65 0.15 145)" }}
                />
              </div>
              <div
                className="flex-1 mx-4 rounded-md px-3 py-1 text-xs text-center skeleton-bg"
                style={{ color: "var(--land-text-faint)" }}
              >
                omni.khanect.com/dashboard
              </div>
              <div className="flex items-center gap-1.5">
                <Pulse className="size-3" style={{ color: "var(--land-primary)" }} weight="fill" />
                <span className="text-[10px] font-medium" style={{ color: "var(--land-primary)" }}>
                  Live
                </span>
              </div>
            </div>

            {/* Dashboard mockup */}
            <div className="p-4 flex gap-4">
              {/* Sidebar */}
              <div className="w-14 flex flex-col gap-3">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square rounded-lg"
                    style={{
                      background: i === 0 ? "var(--land-primary)" : "var(--land-border)",
                      opacity: i === 0 ? 0.3 : 1,
                    }}
                  />
                ))}
              </div>

              {/* Main content */}
              <div className="flex-1 flex flex-col gap-3">
                {/* Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="h-3 w-32 rounded skeleton-bg-light" />
                  <div className="flex gap-2">
                    <div className="h-3 w-8 rounded skeleton-bg" />
                    <div className="h-3 w-8 rounded skeleton-bg" />
                  </div>
                </div>

                {/* Stat cards */}
                <div className="grid grid-cols-3 gap-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="rounded-xl p-3 skeleton-bg">
                      <div className="h-2 w-12 rounded mb-2 skeleton-bg-light" />
                      <div
                        className="h-6 w-16 rounded"
                        style={{
                          background: [
                            "var(--land-primary)",
                            "var(--land-secondary)",
                            "var(--land-warm)",
                          ][i],
                          opacity: 0.2,
                        }}
                      />
                    </div>
                  ))}
                </div>

                {/* Chart area */}
                <div className="rounded-xl p-4 h-24 skeleton-bg">
                  <div className="flex items-end gap-1 h-full">
                    {[30, 50, 40, 70, 55, 80, 60, 75, 50, 65].map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t"
                        style={{
                          height: `${h}%`,
                          background: i === 7 ? "var(--land-primary)" : "var(--land-border)",
                          opacity: i === 7 ? 0.5 : 1,
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Patient list */}
                <div className="flex flex-col gap-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="size-6 rounded-full skeleton-bg-lighter" />
                      <div className="flex-1 h-2 rounded skeleton-bg" />
                      <div className="h-2 w-16 rounded skeleton-bg-faint" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Scan line effect */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(180deg, transparent 50%, oklch(0.70 0.20 155 / 3%) 50%)",
                backgroundSize: "100% 8px",
                opacity: 0.3,
              }}
            />
          </div>
        </ScrollReveal>

        {/* Feature callouts */}
        <ScrollReveal delay={0.2}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-3xl mx-auto">
            {[
              { label: "Real-time sync", desc: "Data updates instantly across all departments" },
              { label: "Role-based views", desc: "Each staff member sees what matters to them" },
              {
                label: "Offline capable",
                desc: "Critical features work even without connectivity",
              },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <div className="text-sm font-semibold mb-1" style={{ color: "var(--land-text)" }}>
                  {item.label}
                </div>
                <div className="text-xs" style={{ color: "var(--land-text-faint)" }}>
                  {item.desc}
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
