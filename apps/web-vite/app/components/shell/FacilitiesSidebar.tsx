import { facilitiesSidebarConfig } from "./facilities-sidebar-config";
import { SidebarShell } from "./SidebarShell";

export function FacilitiesSidebar() {
  return (
    <SidebarShell config={facilitiesSidebarConfig} title="Khanect" accountLabel="My Account" />
  );
}
