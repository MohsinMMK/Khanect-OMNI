import { useRouter } from "@tanstack/react-router";
import { SignOut } from "@phosphor-icons/react";
import { createSupabaseBrowserClient } from "../../lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createSupabaseBrowserClient();
    try {
      await supabase.auth.signOut();
    } finally {
      router.navigate({ to: "/login" });
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="flex items-center gap-2 w-full rounded-lg px-3 py-2 text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
    >
      <SignOut className="h-4 w-4 shrink-0" />
      <span>Log out</span>
    </button>
  );
}
