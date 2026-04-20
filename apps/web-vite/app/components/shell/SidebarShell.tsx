import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "@khanect/ui";
import { Separator } from "@khanect/ui";
import { LogoutButton } from "./LogoutButton";
import type { SharedSidebarConfig, SidebarNavItem, SidebarMatchMode } from "./sidebar-config";

function isRouteActive(to: string, currentPath: string, match: SidebarMatchMode): boolean {
  if (match === "exact") return currentPath === to;
  if (match === "root-or-exact") return currentPath === to || currentPath === "/";
  return currentPath === to || currentPath.startsWith(to + "/");
}

function SidebarNavLink({ item, currentPath }: { item: SidebarNavItem; currentPath: string }) {
  const isActive = isRouteActive(item.to, currentPath, item.match ?? "prefix");
  const Icon = isActive ? item.activeIcon : item.icon;

  return (
    <Link
      to={item.to}
      className={cn(
        "flex items-center justify-center rounded-lg px-2 py-2 transition-colors",
        isActive
          ? "bg-primary/10 text-primary font-medium"
          : "text-sidebar-foreground/80 hover:text-sidebar-foreground",
      )}
    >
      <Icon weight={isActive ? "fill" : "regular"} className="shrink-0 size-5" />
    </Link>
  );
}

interface SidebarShellProps {
  config: SharedSidebarConfig;
  title: string;
  accountLabel: string;
}

export function SidebarShell({
  config,
  title: _title,
  accountLabel: _accountLabel,
}: SidebarShellProps) {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <aside className="flex w-16 shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex items-center justify-center py-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold">
          K
        </div>
      </div>
      <Separator />

      <nav className="flex-1 overflow-auto px-2 py-1">
        {config.groups.map((group) => (
          <div key={group.label} className="mb-3 flex flex-col gap-0.5">
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <SidebarNavLink item={item} currentPath={currentPath} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <Separator />
      <div className="p-2">
        <div className="flex items-center justify-center rounded-lg border border-sidebar-border bg-sidebar-accent/75 p-1.5">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent/30 text-xs font-medium">
            {config.account.initialsFallback}
          </span>
        </div>
        <LogoutButton />
      </div>
    </aside>
  );
}
