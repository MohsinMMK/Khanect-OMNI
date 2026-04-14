import { useState, useEffect } from "react";
import { Link, useRouterState, useNavigate, useRouter } from "@tanstack/react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@khanect/ui";
import { cn } from "@khanect/ui";
import {
  MagnifyingGlass,
  User,
  Gear,
  Bell,
  SignOut,
  CaretUpDown,
} from "@/components/icons/phosphor";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  Avatar,
  AvatarFallback,
} from "@khanect/ui";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { SharedSidebarConfig, SidebarMatchMode, PersonaType } from "./sidebar-config";

function isRouteActive(to: string, currentPath: string, match: SidebarMatchMode): boolean {
  if (match === "exact") return currentPath === to;
  if (match === "root-or-exact") return currentPath === to || currentPath === "/";
  return currentPath === to || currentPath.startsWith(to + "/");
}

interface AppSidebarProps {
  config: SharedSidebarConfig;
  title: string;
  persona: PersonaType;
}

const personas = [
  { label: "Admin", value: "admin" as const, path: "/dashboard" },
  { label: "Provider", value: "provider" as const, path: "/provider" },
  { label: "Facilities", value: "facilities" as const, path: "/facilities" },
  { label: "Fulfillment", value: "fulfillment" as const, path: "/fulfillment" },
];

function LogoutMenuItem() {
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
    <DropdownMenuItem variant="destructive" onClick={handleLogout}>
      <SignOut data-icon="inline-start" />
      Sign Out
    </DropdownMenuItem>
  );
}

export function AppSidebar({ config, title: _title, persona }: AppSidebarProps) {
  const routerState = useRouterState();
  const navigate = useNavigate();
  const currentPath = routerState.location.pathname;
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [commandOpen, setCommandOpen] = useState(false);

  const handlePersonaChange = (value: string | null) => {
    if (!value) return;
    const selected = personas.find((p) => p.value === value);
    if (selected) {
      navigate({ to: selected.path as any });
    }
  };

  // Keyboard shortcut: ⌘K to open command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);



  const handleCommandSelect = (to: string) => {
    setCommandOpen(false);
    navigate({ to: to as any });
  };

  return (
    <>
      <Sidebar collapsible="icon" variant="sidebar" className="group/sidebar">
        <SidebarHeader>
          <div
            className={cn(
              "flex items-center px-2 gap-2",
              isCollapsed ? "justify-center relative" : "justify-between"
            )}
          >
            {/* Logo */}
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold">
              K
            </div>

            {/* Persona Selector */}
            {!isCollapsed && (
              <Select value={persona} onValueChange={handlePersonaChange}>
                <SelectTrigger className="h-8 flex-1 bg-sidebar-accent/50 border-sidebar-border text-sidebar-foreground text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="start" className="min-w-[140px]">
                  <SelectGroup>
                    {personas.map((p) => (
                      <SelectItem key={p.value} value={p.value} className="text-xs">
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}

            {/* Toggle button - centered and solid when collapsed, hover-visible */}
            <div
              className={cn(
                "flex items-center transition-opacity duration-200",
                isCollapsed
                  ? "absolute inset-x-0 justify-center opacity-0 group-hover/sidebar:opacity-100"
                  : ""
              )}
            >
              <SidebarTrigger
                className={cn(
                  isCollapsed && "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90 hover:text-sidebar-primary-foreground"
                )}
              />
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent>
          {/* Search trigger - opens command palette */}
          <div className={cn("px-2 pb-2", isCollapsed && "px-1")}>
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className={cn(
                "flex items-center gap-2 text-sm text-sidebar-foreground/60 hover:text-sidebar-foreground bg-sidebar-accent/50 hover:bg-sidebar-accent rounded-lg px-3 py-2 transition-colors w-full",
                isCollapsed && "justify-center px-2"
              )}
            >
              <MagnifyingGlass className="h-4 w-4 shrink-0" />
              {!isCollapsed && (
                <>
                  <span className="flex-1 text-left">Search</span>
                  <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-sidebar-border bg-sidebar/70 px-1.5 py-0.5 text-[10px] text-sidebar-foreground/40">
                    ⌘K
                  </kbd>
                </>
              )}
            </button>
          </div>

          {config.groups.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel
                className={cn(
                  "transition-opacity duration-200",
                  isCollapsed && "opacity-0"
                )}
              >
                {group.label}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const isActive = isRouteActive(
                      item.to,
                      currentPath,
                      item.match ?? "prefix"
                    );
                    const Icon = isActive ? item.activeIcon : item.icon;

                    return (
                      <SidebarMenuItem key={item.to}>
                        <SidebarMenuButton
                          render={<Link to={item.to} />}
                          isActive={isActive}
                          tooltip={item.label}
                          size="default"
                          className={cn(
                            "transition-colors",
                            !isActive && "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          <Icon weight={isActive ? "fill" : "regular"} />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <SidebarMenuButton
                      size="default"
                      className="w-full justify-start px-2 data-[state=open]:bg-sidebar-accent"
                    >
                      <Avatar className="size-8 shrink-0">
                        <AvatarFallback className="bg-accent/30 text-xs font-medium">
                          {config.account.initialsFallback}
                        </AvatarFallback>
                      </Avatar>
                      {!isCollapsed && (
                        <>
                          <div className="flex-1 text-left min-w-0">
                            <span className="block text-sm font-medium truncate">
                              {config.account.name}
                            </span>
                            <span className="block text-xs text-muted-foreground truncate">
                              {config.account.email}
                            </span>
                          </div>
                          <CaretUpDown className="ml-auto text-muted-foreground shrink-0" />
                        </>
                      )}
                    </SidebarMenuButton>
                  }
                />
                <DropdownMenuContent
                  side="top"
                  align="start"
                  className="w-56"
                >
                  {/* Header with avatar + name + email */}
                  <div className="flex items-center gap-2 p-2">
                    <Avatar className="size-8 shrink-0">
                      <AvatarFallback className="bg-accent/30 text-xs font-medium">
                        {config.account.initialsFallback}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{config.account.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{config.account.email}</p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      onClick={() => navigate({ to: config.account.profilePath })}
                    >
                      <User data-icon="inline-start" />
                      Account
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate({ to: config.account.settingsPath })}
                    >
                      <Gear data-icon="inline-start" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate({ to: "/settings" })}
                    >
                      <Bell data-icon="inline-start" />
                      Notifications
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <LogoutMenuItem />
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      {/* Command Palette Dialog */}
      <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
        <Command>
          <CommandInput placeholder="Type a command or search..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            {config.groups.map((group) => (
              <CommandGroup key={group.label} heading={group.label}>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <CommandItem
                      key={item.to}
                      onSelect={() => handleCommandSelect(item.to)}
                    >
                      <Icon className="size-4" />
                      <span>{item.label}</span>
                      {item.shortcut && (
                        <CommandShortcut>{item.shortcut}</CommandShortcut>
                      )}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ))}
            <CommandSeparator />
            <CommandGroup heading="Personas">
              {personas.map((p) => (
                <CommandItem
                  key={p.value}
                  onSelect={() => {
                    setCommandOpen(false);
                    navigate({ to: p.path as any });
                  }}
                >
                  <span>Switch to {p.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
