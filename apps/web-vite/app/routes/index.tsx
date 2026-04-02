import type { ReactNode } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Buildings, CalendarDots, ShieldCheck } from "@phosphor-icons/react";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-primary/12 via-primary/5 to-transparent" />
      <div className="absolute inset-y-0 right-0 hidden w-1/3 bg-[radial-gradient(circle_at_top,theme(colors.primary/.12),transparent_60%)] lg:block" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <span className="text-lg font-semibold">K</span>
            </div>
            <div>
              <p className="text-lg font-semibold">Khanect</p>
              <p className="text-sm text-muted-foreground">OMNI Health</p>
            </div>
          </div>

          <Link
            to={"/login" as any}
            search={{} as any}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Sign In
          </Link>
        </header>

        <section className="flex flex-1 items-center py-12 sm:py-16 lg:py-20">
          <div className="grid w-full gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)] lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                Multi-tenant operations for hospitals in Hyderabad
              </div>

              <h1 className="mt-6 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">
                Khanect OMNI Health
              </h1>

              <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                A unified operations workspace for staffing, scheduling, patient flow, billing,
                and compliance. Start from the public landing page, then sign in to continue to
                your hospital dashboard.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to={"/login" as any}
                  search={{} as any}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Sign In
                  <ArrowRight size={16} weight="bold" />
                </Link>

                <Link
                  to={"/signup" as any}
                  search={{} as any}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Create Account
                </Link>
              </div>
            </div>

            <section className="rounded-[28px] border border-border/70 bg-card/95 p-6 shadow-sm backdrop-blur">
              <div className="grid gap-4">
                <FeatureCard
                  icon={<Buildings size={20} weight="duotone" />}
                  title="Tenant-safe by design"
                  description="Hospital-level isolation, role-aware access, and deployment aligned to India data residency requirements."
                />
                <FeatureCard
                  icon={<CalendarDots size={20} weight="duotone" />}
                  title="Operational command center"
                  description="Move from sign-in to schedule, staffing, and patient coordination without a separate marketing shell."
                />
                <FeatureCard
                  icon={<ShieldCheck size={20} weight="duotone" />}
                  title="Compliance-ready workflows"
                  description="Billing, audit, and clinical operations stay inside a single surface for staff and platform admins."
                />
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}

interface FeatureCardProps {
  icon: ReactNode;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <article className="rounded-3xl border border-border bg-background/80 p-5">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          {icon}
        </div>
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
      </div>
    </article>
  );
}
