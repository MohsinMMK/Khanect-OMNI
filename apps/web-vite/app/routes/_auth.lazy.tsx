import { createLazyFileRoute, Outlet } from "@tanstack/react-router";
import { Card, CardContent } from "@khanect/ui";
import { AuthProductPanel } from "@/components/landing/ProductMockups";
import { WebsiteNav } from "@/components/landing/WebsiteNav";

export const Route = createLazyFileRoute("/_auth")({
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <WebsiteNav />
      <div className="mx-auto grid min-h-svh max-w-7xl gap-6 px-4 pb-8 pt-24 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <AuthProductPanel />
        <main className="flex min-h-[calc(100svh-6rem)] items-center justify-center">
          <Card className="w-full max-w-md shadow-xs">
            <CardContent className="p-0">
              <Outlet />
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
