import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Card } from "@khanect/ui";

export const Route = createFileRoute("/_auth")({
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div className="min-h-svh bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-sm rounded-3xl py-0 shadow-sm">
        <Outlet />
      </Card>
    </div>
  );
}
