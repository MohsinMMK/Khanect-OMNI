// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/icu-sessions")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Tele-ICU Sessions</h1>
      <p className="text-muted-foreground mt-2">Remote ICU monitoring and consultations.</p>
    </div>
  ),
});
