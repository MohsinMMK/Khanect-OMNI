import { createLazyFileRoute, Outlet } from "@tanstack/react-router";
import { AuthProductPanel } from "@/components/landing/ProductMockups";
import { WebsiteNav } from "@/components/landing/WebsiteNav";

export const Route = createLazyFileRoute("/_auth")({
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div className="landing-root min-h-svh bg-white text-[#212121]">
      <WebsiteNav />
      <div className="mx-auto grid min-h-svh max-w-7xl gap-6 px-4 pb-8 pt-24 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <AuthProductPanel />
        <main className="flex min-h-[calc(100svh-6rem)] items-center justify-center">
          <div className="w-full max-w-md rounded-[22px] border border-[#d9d9dd] bg-white p-2 shadow-sm">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
