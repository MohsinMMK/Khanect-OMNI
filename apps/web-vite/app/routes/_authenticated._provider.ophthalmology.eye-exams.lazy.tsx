// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/eye-exams")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Eye Exams</h1>
      <p className="text-muted-foreground mt-2">Eye examination records and findings.</p>
    </div>
  ),
});
