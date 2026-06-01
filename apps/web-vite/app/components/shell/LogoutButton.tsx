import { useRouter } from "@tanstack/react-router";
import { SignOut } from "@/components/icons/hugeicons";
import { Button } from "@khanect/ui";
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
    <Button
      type="button"
      onClick={handleLogout}
      variant="ghost"
      className="w-full justify-start text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
    >
      <SignOut data-icon="inline-start" />
      <span>Log out</span>
    </Button>
  );
}
