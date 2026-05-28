// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/ophthalmology/optical-dispensing",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Optical Dispensing</h1>
      <p className="text-muted-foreground mt-2">Glasses and optical dispensing records.</p>
    </div>
  ),
});
