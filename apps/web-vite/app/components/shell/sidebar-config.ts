import type { IconProps } from "../icons/phosphor";
import type { ComponentType } from "react";

export type PersonaType = "admin" | "provider" | "facilities" | "fulfillment";

export type SidebarIconComponent = ComponentType<IconProps>;

export type SidebarMatchMode = "prefix" | "exact" | "root-or-exact";

export interface SidebarNavItem {
  to: string; // TanStack Router uses 'to' instead of 'href'
  label: string;
  icon: SidebarIconComponent;
  activeIcon: SidebarIconComponent;
  match?: SidebarMatchMode;
  shortcut?: string;
}

export interface SidebarNavGroup {
  label: string;
  items: SidebarNavItem[];
}

export interface SidebarAccountConfig {
  profilePath: string;
  settingsPath: string;
  initialsFallback: string;
  name: string;
  email: string;
}

export interface SharedSidebarConfig {
  groups: SidebarNavGroup[];
  account: SidebarAccountConfig;
}
