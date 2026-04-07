import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Buildings, CalendarDots, ShieldCheck } from "@/components/icons/phosphor";
import {
  ArrowRight,
  Gear,
  Stethoscope,
  Package,
} from "@phosphor-icons/react";
import { PersonaCard } from "../components/persona-card";
import { buttonVariants } from "@khanect/ui";
import { Card, CardContent, CardTitle, CardDescription } from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import { getBrowserTenantSession } from "../lib/auth/browser-session";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    console.log("[auth] Landing page checking auth state...");
    getBrowserTenantSession()
      .then((session) => {
        const hasAuth = !!session?.userId && !!session?.tenantId;
        console.log("[auth] Landing page auth check:", { hasAuth, userId: session?.userId });
        setIsAuthenticated(hasAuth);
      })
      .catch((error) => {
        console.error("[auth] Landing page auth check failed:", error);
        setIsAuthenticated(false);
      })
      .finally(() => {
        setIsChecking(false);
      });
  }, []);

  // Dynamic CTA based on auth state
  const primaryPath = isAuthenticated ? "/dashboard" : "/login";
  const primaryLabel = isAuthenticated ? "Continue to Dashboard" : "Get started";
  const secondaryPath = isAuthenticated ? "/dashboard" : "/login";
  const secondaryLabel = isAuthenticated ? "Go to Dashboard" : "Sign in";

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold">
              K
            </div>
            <span className="text-lg font-semibold">Khanect</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link
              to="/login"
              className={cn(buttonVariants({ size: "sm" }))}
            >
              Login
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
              Healthcare management
              <br />
              <span className="text-primary">simplified</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              Khanect OMNI is a comprehensive hospital management platform designed 
              for multi-tenant healthcare operations in India.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link
                to={primaryPath}
                className={cn(buttonVariants({ size: "lg" }))}
              >
                {isChecking ? "Loading..." : primaryLabel}
                <ArrowRight className="ml-2 size-4" />
              </Link>
              <Link
                to={secondaryPath}
                className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
              >
                {secondaryLabel}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Persona Grid */}
      <section className="border-t bg-muted/30 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Built for every role
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Specialized interfaces designed for each persona in your healthcare ecosystem
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 auto-rows-[12rem]">
            <PersonaCard 
              name="Admin" 
              description="Hospital administration, staff management, and operational oversight" 
              Icon={Gear} 
            />
            <PersonaCard 
              name="Provider" 
              description="Clinical care workflows, patient management, and treatment planning" 
              Icon={Stethoscope} 
            />
            <PersonaCard 
              name="Facilities" 
              description="Asset management, maintenance tracking, and resource allocation" 
              Icon={Buildings} 
            />
            <PersonaCard 
              name="Fulfillment" 
              description="Inventory control, pharmacy management, and supply chain" 
              Icon={Package} 
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <FeatureCard
              icon={<ShieldCheck className="size-6" />}
              title="DPDP Compliant"
              description="Built with Indian data protection regulations in mind. All patient data stays in India."
            />
            <FeatureCard
              icon={<CalendarDots className="size-6" />}
              title="ABDM Ready"
              description="Integrated with Ayushman Bharat Digital Mission for seamless healthcare connectivity."
            />
            <FeatureCard
              icon={<Buildings className="size-6" />}
              title="Multi-tenant"
              description="Single platform serving multiple hospitals with complete data isolation."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold">
                K
              </div>
              <span className="font-semibold">Khanect</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 Khanect Health. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return (
    <Card className="border-none shadow-none">
      <CardContent className="pt-6">
        <div className="mb-4 inline-flex items-center justify-center rounded-lg bg-primary/10 p-3 text-primary">
          {icon}
        </div>
        <CardTitle className="mb-2">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardContent>
    </Card>
  );
}
