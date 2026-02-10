import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  return (
    <main className="min-h-screen bg-cream">
      {/* Header */}
      <header className="border-b border-border bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-text-primary">
            Khanect Omni Health
          </h1>
          <nav className="flex items-center gap-4">
            <Link href="/login" className="text-text-muted hover:text-text-primary transition-colors">
              Sign In
            </Link>
            <Button variant="default">Get Started</Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="max-w-3xl">
          <Badge className="mb-4 bg-accent-pink/20 text-accent-pink border-accent-pink/30">
            Multi-tenant Hospital Management
          </Badge>
          <h2 className="text-4xl md:text-5xl font-semibold text-text-primary mb-6 leading-tight">
            The future of hospital management is here
          </h2>
          <p className="text-lg text-text-muted mb-8 max-w-2xl">
            A modern, role-based hospital OS designed to reduce cognitive overload 
            and help healthcare professionals focus on what matters most.
          </p>
          <div className="flex gap-4">
            <Button size="lg" className="bg-sidebar text-cream hover:bg-sidebar/90">
              Book a Demo
            </Button>
            <Button size="lg" variant="outline">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="container mx-auto px-6 py-20">
        <h3 className="text-2xl font-semibold text-text-primary mb-8 text-center">
          Role-Based Personas
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Command Center */}
          <Card className="border-none shadow-md hover:shadow-lg transition-shadow bg-accent-yellow/20">
            <CardHeader>
              <CardTitle className="text-lg">Command Center</CardTitle>
              <CardDescription>Admin & Supervisors</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-text-muted">
                See business health in 3 seconds. Metrics, occupancy, financial triage.
              </p>
            </CardContent>
          </Card>

          {/* Provider */}
          <Card className="border-none shadow-md hover:shadow-lg transition-shadow bg-accent-pink/20">
            <CardHeader>
              <CardTitle className="text-lg">Provider</CardTitle>
              <CardDescription>Medical Staff</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-text-muted">
                Reduce clicks, get to patient context immediately. Swipeable cards.
              </p>
            </CardContent>
          </Card>

          {/* Fulfillment */}
          <Card className="border-none shadow-md hover:shadow-lg transition-shadow bg-accent-sage/20">
            <CardHeader>
              <CardTitle className="text-lg">Fulfillment</CardTitle>
              <CardDescription>Diagnostic & Pharmacy</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-text-muted">
                Process ticket, move to next. Kanban boards and batch actions.
              </p>
            </CardContent>
          </Card>

          {/* Taskmaster */}
          <Card className="border-none shadow-md hover:shadow-lg transition-shadow bg-accent-green/20">
            <CardHeader>
              <CardTitle className="text-lg">Taskmaster</CardTitle>
              <CardDescription>Facilities</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-text-muted">
                Job Open → Job Done. Binary simplicity with photo proof.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-sidebar text-cream">
        <div className="container mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <h4 className="text-lg font-semibold mb-2">Khanect Omni Health</h4>
              <p className="text-sm text-cream/70">
                Multi-tenant Hospital Management SaaS
              </p>
            </div>
            <p className="text-sm text-cream/50">
              © 2026 Khanect AI Automation Agency
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
