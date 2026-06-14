import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "@/components/icons/hugeicons";

export const Route = createFileRoute("/_auth/account-inactive")({
  component: AccountInactivePage,
});

function AccountInactivePage() {
  const search = Route.useSearch() as { reason?: string };

  const reasonText: Record<string, string> = {
    revoked: "Your account access has been revoked by an administrator.",
    suspended: "Your account has been suspended. Please contact support for assistance.",
    inactive: "Your account is inactive. Please contact your administrator to reactivate it.",
  };

  return (
    <div className="flex flex-col gap-6 p-6 text-center md:p-8">
      <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#75758a]">Account status</p>
      <h1 className="text-4xl leading-none tracking-[-0.035em] text-black">Account inactive</h1>
      <p className="text-sm leading-6 text-[#5f5f68]">
        {reasonText[search.reason ?? ""] ?? "Your account is currently inactive."}
      </p>
      <p className="text-sm leading-6 text-[#5f5f68]">
        If you believe this is an error, contact your hospital administrator or Khanect support.
      </p>
      <Link
        to="/login"
        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#17171c] px-5 py-3 text-sm font-medium text-white"
      >
        Return to login
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
