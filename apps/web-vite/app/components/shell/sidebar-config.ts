import type { IconProps } from "@phosphor-icons/react";
import type { ComponentType } from "react";

// Icons are imported from @phosphor-icons/react in the sidebar components
// We use the icon names here for type safety
export type SidebarIconComponent = ComponentType<IconProps>;

export type SidebarMatchMode = "prefix" | "exact" | "root-or-exact";

export interface SidebarNavItem {
  to: string; // TanStack Router uses 'to' instead of 'href'
  label: string;
  icon: SidebarIconComponent;
  activeIcon: SidebarIconComponent;
  match?: SidebarMatchMode;
}

export interface SidebarNavGroup {
  label: string;
  items: SidebarNavItem[];
}

export interface SidebarAccountConfig {
  profilePath: string;
  settingsPath: string;
  initialsFallback: string;
}

export interface SharedSidebarConfig {
  groups: SidebarNavGroup[];
  account: SidebarAccountConfig;
}
