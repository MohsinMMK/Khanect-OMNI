// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/orthopedics/joint-replacement")(
  {
    component: () => (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Joint Replacement</h1>
      </div>
    ),
  },
);
