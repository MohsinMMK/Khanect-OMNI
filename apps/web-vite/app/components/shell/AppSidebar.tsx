import { Fragment } from "react";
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
  CollapsiblePanel,
} from "@khanect/ui";
import { cn } from "@khanect/ui";
import {
  BellIcon,
  CalendarPlusIcon,
  ChevronDownIcon,
  ChevronsUpDownIcon,
  LogOutIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon,
  UserPlusIcon,
} from "lucide-react";
import {
  Menu,
  MenuTrigger,
  MenuPopup,
  MenuGroup,
  MenuItem,
  MenuSeparator,
  Avatar,
  AvatarFallback,
} from "@khanect/ui";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  CommandPalette,
  type CommandMenuGroup,
  type CommandMenuItem,
} from "../command-palette/CommandPalette";
import { useCommandPalette } from "../command-palette/CommandPaletteProvider";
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

interface CommandAction {
  value: string;
  label: string;
  to: string;
  icon: CommandMenuItem["icon"];
  keywords?: readonly string[];
}

/**
 * Persona commands that are not sidebar routes (shown as an "Actions" group
 * before "Personas"). Admin keeps the actions its former hard-coded palette had.
 */
const personaCommandActions: Partial<Record<PersonaType, readonly CommandAction[]>> = {
  admin: [
    { value: "act-new-patient", label: "New Patient", to: "/patients/new", icon: UserPlusIcon },
    {
      value: "act-new-appointment",
      label: "New Appointment",
      to: "/schedule",
      icon: CalendarPlusIcon,
      keywords: ["book", "booking"],
    },
    { value: "act-settings", label: "Settings", to: "/settings", icon: SettingsIcon },
  ],
};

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
    <MenuItem variant="destructive" onClick={handleLogout}>
      <LogOutIcon data-icon="inline-start" />
      Sign Out
    </MenuItem>
  );
}

export function AppSidebar({ config, persona }: AppSidebarProps) {
  const currentPath = useRouterState().location.pathname;
  const router = useRouter();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  // One palette per shell: CommandPaletteProvider owns the open state and the
  // single Cmd/Ctrl+K binding, so this button and the ⌘K it advertises open the
  // same palette (the patient workspace's palette while it is mounted).
  const { setOpen: setCommandOpen } = useCommandPalette();

  const handlePersonaChange = (value: string | null) => {
    if (!value) return;
    const selected = personas.find((p) => p.value === value);
    if (selected) {
      router.navigate({ to: selected.path });
    }
  };

  const handleCommandSelect = (to: string) => {
    setCommandOpen(false);
    router.navigate({ to: to as FileRouteTypes["to"] });
  };

  const sidebarGroups = mergeUnlabeledGroups(config.groups);
  const commandGroups = buildCommandGroups(
    sidebarGroups,
    personaCommandActions[persona] ?? [],
    handleCommandSelect,
  );

  return (
    <>
      <Sidebar
        collapsible="icon"
        variant="inset"
        data-testid="sidebar"
      >
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <Menu>
                <MenuTrigger
                  render={
                    <SidebarMenuButton
                      size="lg"
                      className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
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
                  <ChevronDownIcon className="ml-auto text-muted-foreground group-data-[collapsible=icon]:hidden" />
                </MenuTrigger>
                <MenuPopup
                  align="start"
                  side="bottom"
                  className="w-(--anchor-width) min-w-56"
                >
                  <MenuGroup>
                    {personas.map((p) => (
                      <MenuItem key={p.value} onClick={() => handlePersonaChange(p.value)}>
                        <span>{p.label}</span>
                      </MenuItem>
                    ))}
                  </MenuGroup>
                </MenuPopup>
              </Menu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          {/* Search trigger - opens command palette */}
          <SidebarGroup className="group-data-[collapsible=icon]:px-2">
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    onClick={() => setCommandOpen(true)}
                    tooltip="Search"
                    className="text-sidebar-foreground/60 hover:text-sidebar-foreground"
                  >
                    <SearchIcon />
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
              <SidebarGroup className="group-data-[collapsible=icon]:px-2">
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
                                    )}
                                  >
                                    <Icon />
                                    <span className="group-data-[collapsible=icon]:hidden">
                                      {item.label}
                                    </span>
                                    <ChevronDownIcon className="ml-auto transition-transform group-data-open/collapsible:rotate-180 group-data-[collapsible=icon]:hidden" />
                                  </SidebarMenuButton>
                                }
                              />

                              <CollapsiblePanel>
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
                              </CollapsiblePanel>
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
                            )}
                          >
                            <Icon />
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
              <Menu>
                <MenuTrigger
                  data-testid="user-menu"
                  render={
                    <SidebarMenuButton
                      size="default"
                      className={cn(
                        "w-full justify-start px-2 data-popup-open:bg-sidebar-accent",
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
                          <ChevronsUpDownIcon className="ml-auto text-muted-foreground shrink-0" />
                        </>
                      )}
                    </SidebarMenuButton>
                  }
                />
                <MenuPopup side="top" align="start" className="w-56">
                  {/* Header with avatar + name + email */}
                  <div className="flex items-center gap-2 p-2">
                    <Avatar className="size-8 shrink-0">
                      <AvatarFallback className="bg-accent/30 text-xs font-medium">
                        {config.account.initialsFallback}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-muted-foreground">{config.account.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {config.account.email}
                      </p>
                    </div>
                  </div>
                  <MenuSeparator />
                  <MenuGroup>
                    <MenuItem
                      onClick={() => router.navigate({ to: config.account.profilePath })}
                    >
                      <UserIcon data-icon="inline-start" />
                      Account
                    </MenuItem>
                    <MenuItem
                      onClick={() => router.navigate({ to: config.account.settingsPath })}
                    >
                      <SettingsIcon data-icon="inline-start" />
                      Settings
                    </MenuItem>
                    <MenuItem onClick={() => router.navigate({ to: "/settings" })}>
                      <BellIcon data-icon="inline-start" />
                      Notifications
                    </MenuItem>
                  </MenuGroup>
                  <MenuSeparator />
                  <LogoutMenuItem />
                </MenuPopup>
              </Menu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail className="after:bg-transparent hover:after:bg-transparent" />
      </Sidebar>

      <CommandPalette groups={commandGroups} />
    </>
  );
}

/**
 * Command palette groups mirror the sidebar: dropdown sub-items are flattened
 * into their group (sub-items without an icon inherit the dropdown's icon),
 * followed by the persona's extra "Actions" (if any) and a "Personas" group for
 * switching persona.
 */
function buildCommandGroups(
  sidebarGroups: SidebarNavGroup[],
  actions: readonly CommandAction[],
  onNavigate: (to: string) => void,
): CommandMenuGroup[] {
  const navGroups = sidebarGroups.map<CommandMenuGroup>((group, index) => ({
    value: group.label || `cmd-${index}`,
    label: group.label || undefined,
    items: group.items.flatMap((item) =>
      isDropdownItem(item)
        ? item.items.map((sub) => ({
            value: sub.to,
            label: sub.label,
            icon: sub.icon ?? item.icon,
            onSelect: () => onNavigate(sub.to),
          }))
        : [
            {
              value: item.to,
              label: item.label,
              icon: item.icon,
              shortcut: item.shortcut,
              onSelect: () => onNavigate(item.to),
            },
          ],
    ),
  }));

  const actionGroups: CommandMenuGroup[] =
    actions.length > 0
      ? [
          {
            value: "actions",
            label: "Actions",
            items: actions.map(({ to, ...action }) => ({ ...action, onSelect: () => onNavigate(to) })),
          },
        ]
      : [];

  return [
    ...navGroups,
    ...actionGroups,
    {
      value: "personas",
      label: "Personas",
      items: personas.map((p) => ({
        value: p.value,
        label: `Switch to ${p.label}`,
        onSelect: () => onNavigate(p.path),
      })),
    },
  ];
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
