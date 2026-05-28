import { useState, useEffect, Fragment } from "react";
import { Link, useRouterState, useRouter } from "@tanstack/react-router";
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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarMenuBadge,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@khanect/ui";
import { cn } from "@khanect/ui";
import {
  MagnifyingGlass,
  User,
  Gear,
  Bell,
  SignOut,
  CaretUpDown,
  CaretDown,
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
import type { FileRouteTypes } from "../../routeTree.gen";
import type { SharedSidebarConfig, PersonaType } from "./sidebar-config";
import { isRouteActive, isDropdownItem } from "./sidebar-config";

interface AppSidebarProps {
  config: SharedSidebarConfig;
  persona: PersonaType;
}

const personas = [
  { label: "Admin", value: "admin", path: "/dashboard" },
  { label: "Provider", value: "provider", path: "/provider" },
  { label: "Facilities", value: "facilities", path: "/facilities" },
  { label: "Fulfillment", value: "fulfillment", path: "/fulfillment" },
  { label: "Platform", value: "platform", path: "/platform" },
] as const;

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

export function AppSidebar({ config, persona }: AppSidebarProps) {
  const currentPath = useRouterState().location.pathname;
  const router = useRouter();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [commandOpen, setCommandOpen] = useState(false);

  const handlePersonaChange = (value: string | null) => {
    if (!value) return;
    const selected = personas.find((p) => p.value === value);
    if (selected) {
      router.navigate({ to: selected.path });
    }
  };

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
    router.navigate({ to: to as FileRouteTypes["to"] });
  };

  return (
    <>
      <Sidebar collapsible="icon" variant="sidebar" data-testid="sidebar">
        <SidebarHeader className="group-data-[collapsible=icon]:p-1">
          <div
            className={cn(
              "flex items-center gap-2",
              isCollapsed ? "flex-col justify-center px-1 py-2" : "px-2 justify-between",
            )}
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold">
              K
            </div>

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

            <div className={cn("flex items-center", isCollapsed && "mt-1")}>
              <SidebarTrigger
                className={cn(
                  isCollapsed &&
                    "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90 hover:text-sidebar-primary-foreground",
                )}
              />
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent>
          {/* Search trigger - opens command palette */}
          <div className={cn("px-2 pb-2", isCollapsed && "px-1")}>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setCommandOpen(true)}
                  tooltip="Search"
                  className={cn(
                    "text-sidebar-foreground/60 hover:text-sidebar-foreground",
                    isCollapsed && "justify-center",
                  )}
                >
                  <MagnifyingGlass />
                  <span className="group-data-[collapsible=icon]:hidden flex-1 text-left">
                    Search
                  </span>
                  {!isCollapsed && (
                    <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-sidebar-border bg-sidebar/70 px-1.5 py-0.5 text-xs text-sidebar-foreground/40">
                      ⌘K
                    </kbd>
                  )}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </div>

          {config.groups.map((group, index) => (
            <Fragment key={group.label || `group-${index}`}>
              {index > 0 && <SidebarSeparator className="my-1" />}
              <SidebarGroup className="group-data-[collapsible=icon]:px-1">
                {group.label && (
                  <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">
                    {group.label}
                  </SidebarGroupLabel>
                )}
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => {
                      // ── Dropdown group ──
                      if (isDropdownItem(item)) {
                        const isAnyActive = item.items.some((sub) =>
                          isRouteActive(sub.to, currentPath, sub.match ?? "prefix"),
                        );
                        const Icon = item.icon;

                        return (
                          <SidebarMenuItem key={item.label}>
                            <Collapsible
                              className="group/collapsible"
                              defaultOpen={isAnyActive || item.defaultOpen}
                            >
                              <CollapsibleTrigger
                                render={
                                  <SidebarMenuButton
                                    isActive={isAnyActive}
                                    tooltip={item.label}
                                    size="default"
                                    className={cn(
                                      "transition-colors",
                                      !isAnyActive && "text-muted-foreground hover:text-foreground",
                                      isCollapsed && "justify-center",
                                    )}
                                  >
                                    <Icon weight={isAnyActive ? "fill" : "regular"} />
                                    <span className="group-data-[collapsible=icon]:hidden">
                                      {item.label}
                                    </span>
                                    <CaretDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180 group-data-[collapsible=icon]:hidden" />
                                  </SidebarMenuButton>
                                }
                              />

                              <CollapsibleContent>
                                <SidebarMenuSub>
                                  {item.items.map((sub) => {
                                    const isSubActive = isRouteActive(
                                      sub.to,
                                      currentPath,
                                      sub.match ?? "prefix",
                                    );
                                    const SubIcon = sub.icon;

                                    return (
                                      <SidebarMenuSubItem key={sub.to}>
                                        <SidebarMenuSubButton
                                          render={<Link to={sub.to} />}
                                          isActive={isSubActive}
                                          size="md"
                                        >
                                          {SubIcon && (
                                            <SubIcon weight={isSubActive ? "fill" : "regular"} />
                                          )}
                                          <span>{sub.label}</span>
                                        </SidebarMenuSubButton>
                                        {sub.badge != null && (
                                          <SidebarMenuBadge>{sub.badge}</SidebarMenuBadge>
                                        )}
                                      </SidebarMenuSubItem>
                                    );
                                  })}
                                </SidebarMenuSub>
                              </CollapsibleContent>
                            </Collapsible>
                          </SidebarMenuItem>
                        );
                      }

                      // ── Flat one-click item ──
                      const isActive = isRouteActive(item.to, currentPath, item.match ?? "prefix");
                      const Icon = item.icon;

                      return (
                        <SidebarMenuItem key={item.to}>
                          <SidebarMenuButton
                            render={<Link to={item.to} />}
                            isActive={isActive}
                            tooltip={item.label}
                            size="default"
                            className={cn(
                              "transition-colors",
                              !isActive && "text-muted-foreground hover:text-foreground",
                              isCollapsed && "justify-center",
                            )}
                          >
                            <Icon weight={isActive ? "fill" : "regular"} />
                            <span className="group-data-[collapsible=icon]:hidden">
                              {item.label}
                            </span>
                          </SidebarMenuButton>
                          {item.badge != null && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </Fragment>
          ))}
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  data-testid="user-menu"
                  render={
                    <SidebarMenuButton
                      size="default"
                      className={cn(
                        "w-full px-2 data-[state=open]:bg-sidebar-accent",
                        isCollapsed ? "justify-center" : "justify-start",
                      )}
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
                <DropdownMenuContent side="top" align="start" className="w-56">
                  {/* Header with avatar + name + email */}
                  <div className="flex items-center gap-2 p-2">
                    <Avatar className="size-8 shrink-0">
                      <AvatarFallback className="bg-accent/30 text-xs font-medium">
                        {config.account.initialsFallback}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{config.account.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {config.account.email}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      onClick={() => router.navigate({ to: config.account.profilePath })}
                    >
                      <User data-icon="inline-start" />
                      Account
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => router.navigate({ to: config.account.settingsPath })}
                    >
                      <Gear data-icon="inline-start" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.navigate({ to: "/settings" })}>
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
            {config.groups.map((group, index) => (
              <CommandGroup key={group.label || `cmd-${index}`} heading={group.label || undefined}>
                {group.items.map((item) => {
                  // Flatten dropdown sub-items into command palette
                  if (isDropdownItem(item)) {
                    return item.items.map((sub) => {
                      const SubIcon = sub.icon ?? item.icon;
                      return (
                        <CommandItem key={sub.to} onSelect={() => handleCommandSelect(sub.to)}>
                          {SubIcon && <SubIcon className="size-5" />}
                          <span>{sub.label}</span>
                        </CommandItem>
                      );
                    });
                  }

                  const Icon = item.icon;
                  return (
                    <CommandItem key={item.to} onSelect={() => handleCommandSelect(item.to)}>
                      <Icon className="size-5" />
                      <span>{item.label}</span>
                      {item.shortcut && <CommandShortcut>{item.shortcut}</CommandShortcut>}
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
                    router.navigate({ to: p.path });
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
