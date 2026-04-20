import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { CaretDown } from "@/components/icons/phosphor";
import { cn } from "@khanect/ui";
import { PERSONA_CONFIG, getPageLabel } from "./route-labels";
import type { PersonaType } from "./sidebar-config";

interface AppBreadcrumbProps {
  currentPersona: PersonaType;
}

export function AppBreadcrumb({ currentPersona }: AppBreadcrumbProps) {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentRoute = routerState.matches[routerState.matches.length - 1];
  const routeId = currentRoute?.routeId || "";
  const pageLabel = getPageLabel(routeId);

  return (
    <nav aria-label="breadcrumb" className="text-muted-foreground">
      <ol className="flex items-center gap-1.5 text-xs">
        {/* Home crumb */}
        <li>
          <Link
            to={"/" as any}
            search={{} as any}
            className="hover:text-sidebar-foreground transition-colors"
          >
            Home
          </Link>
        </li>

        {/* Separator */}
        <li aria-hidden="true">
          <span className="block h-1.5 w-1.5 rounded-full bg-sidebar-foreground/35" />
        </li>

        {/* Persona dropdown */}
        <li>
          <div className="relative group">
            <button
              type="button"
              className="flex items-center gap-1 text-sidebar-foreground/90 transition-colors hover:text-sidebar-foreground"
            >
              {PERSONA_CONFIG[currentPersona]?.label || "Admin"}
              <CaretDown className="h-3.5 w-3.5" />
            </button>

            {/* Dropdown menu */}
            <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 min-w-[160px] rounded-md border bg-popover p-1 shadow-lg">
              {Object.entries(PERSONA_CONFIG).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => navigate({ to: cfg.defaultPath as any, search: {} as any } as any)}
                  className={cn(
                    "w-full text-left px-2 py-1.5 text-sm rounded-sm transition-colors",
                    key === currentPersona
                      ? "text-foreground bg-accent"
                      : "text-foreground hover:bg-accent",
                  )}
                >
                  {cfg.label}
                </button>
              ))}
            </div>
          </div>
        </li>

        {/* Separator */}
        <li aria-hidden="true">
          <span className="block h-1.5 w-1.5 rounded-full bg-sidebar-foreground/35" />
        </li>

        {/* Current page */}
        <li>
          <span className="text-foreground font-medium">{pageLabel}</span>
        </li>
      </ol>
    </nav>
  );
}
