import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "@khanect/ui";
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
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
        isActive
          ? "bg-primary/10 text-primary font-medium"
          : "text-sidebar-foreground/80 hover:text-sidebar-foreground",
      )}
    >
      <Icon weight={isActive ? "fill" : "regular"} className="h-4 w-4 shrink-0" />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

interface SidebarShellProps {
  config: SharedSidebarConfig;
  title: string;
  accountLabel: string;
}

export function SidebarShell({ config, title, accountLabel }: SidebarShellProps) {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <aside className="w-[200px] shrink-0 bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="flex items-center gap-2 p-4 border-b border-sidebar-border">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold">
          K
        </div>
        <span className="font-semibold text-sidebar-foreground">{title}</span>
      </div>

      <nav className="flex-1 overflow-auto p-2">
        {config.groups.map((group) => (
          <div key={group.label} className="mb-4">
            <h3 className="mb-2 px-3 text-xs font-medium text-sidebar-foreground/60">
              {group.label}
            </h3>
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.to}>
                  <SidebarNavLink item={item} currentPath={currentPath} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-2 border-t border-sidebar-border">
        <div className="flex items-center gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent/75 p-2">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/30 text-xs font-medium">
            {config.account.initialsFallback}
          </span>
          <span className="text-sm font-medium truncate">{accountLabel}</span>
        </div>
        <LogoutButton />
      </div>
    </aside>
  );
}
