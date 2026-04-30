import type { IconProps } from "../icons/phosphor";
import type { ComponentType } from "react";

export type PersonaType = "admin" | "provider" | "facilities" | "fulfillment" | "platform";

export type SidebarIconComponent = ComponentType<IconProps>;

export type SidebarMatchMode = "prefix" | "exact" | "root-or-exact";

export function isRouteActive(
  to: string,
  currentPath: string,
  match: SidebarMatchMode
): boolean {
  if (match === "exact") return currentPath === to;
  if (match === "root-or-exact") return currentPath === to || currentPath === "/";
  return currentPath === to || currentPath.startsWith(to + "/");
}

export interface SidebarNavItem {
  to: string; // TanStack Router uses 'to' instead of 'href'
  label: string;
  icon: SidebarIconComponent;
  match?: SidebarMatchMode;
  shortcut?: string;
  badge?: number | string;
}

/** Sub-item inside a dropdown group (icon is optional) */
export interface SidebarSubNavItem {
  to: string;
  label: string;
  icon?: SidebarIconComponent;
  match?: SidebarMatchMode;
  badge?: number | string;
}

/** Collapsible dropdown group with nested sub-items */
export interface SidebarNavDropdown {
  type: "dropdown";
  label: string;
  icon: SidebarIconComponent;
  defaultOpen?: boolean;
  items: SidebarSubNavItem[];
}

export type SidebarNavGroupItem = SidebarNavItem | SidebarNavDropdown;

export function isDropdownItem(item: SidebarNavGroupItem): item is SidebarNavDropdown {
  return "type" in item && item.type === "dropdown";
}

export interface SidebarNavGroup {
  label: string;
  items: SidebarNavGroupItem[];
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
