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
} from "@/components/icons/hugeicons";
import {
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
import type { SharedSidebarConfig, PersonaType, SidebarNavGroup } from "./sidebar-config";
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

  const sidebarGroups = mergeUnlabeledGroups(config.groups);

  return (
    <>
      <Sidebar collapsible="icon" variant="sidebar" data-testid="sidebar">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <SidebarMenuButton
                      size="lg"
                      className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                      aria-label="Select persona"
                    />
                  }
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-2xl bg-sidebar-primary text-sidebar-primary-foreground font-semibold">
                    K
                  </span>
                  <span className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate font-semibold">Khanect OMNI</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {personas.find((p) => p.value === persona)?.label ?? "Persona"}
                    </span>
                  </span>
                  <CaretDown className="ml-auto text-muted-foreground group-data-[collapsible=icon]:hidden" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  side="bottom"
                  className="w-(--anchor-width) min-w-56"
                >
                  <DropdownMenuGroup>
                    {personas.map((p) => (
                      <DropdownMenuItem key={p.value} onClick={() => handlePersonaChange(p.value)}>
                        <span>{p.label}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          {/* Search trigger - opens command palette */}
          <SidebarGroup className="group-data-[collapsible=icon]:px-1">
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    onClick={() => setCommandOpen(true)}
                    tooltip="Search"
                    className="text-sidebar-foreground/60 hover:text-sidebar-foreground"
                  >
                    <MagnifyingGlass />
                    <span className="group-data-[collapsible=icon]:hidden flex-1 text-left">
                      Search
                    </span>
                    <kbd className="hidden items-center gap-0.5 rounded-2xl border border-sidebar-border bg-sidebar/70 px-1.5 py-0.5 text-xs text-sidebar-foreground/40 group-data-[collapsible=icon]:hidden sm:inline-flex">
                      ⌘K
                    </kbd>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {sidebarGroups.map((group, index) => (
            <Fragment key={group.label || `group-${index}`}>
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
                                    return (
                                      <SidebarMenuSubItem key={sub.to}>
                                        <SidebarMenuSubButton
                                          render={<Link to={sub.to} />}
                                          isActive={isSubActive}
                                          size="md"
                                        >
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
            {sidebarGroups.map((group, index) => (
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

function mergeUnlabeledGroups(groups: SidebarNavGroup[]): SidebarNavGroup[] {
  return groups.reduce<SidebarNavGroup[]>((merged, group) => {
    if (!group.label && merged.length > 0) {
      const previous = merged[merged.length - 1];
      merged[merged.length - 1] = {
        ...previous,
        items: [...previous.items, ...group.items],
      };
      return merged;
    }

    merged.push(group);
    return merged;
  }, []);
}
