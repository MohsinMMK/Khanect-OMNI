import { platformSidebarConfig } from "./platform-sidebar-config";
import { SidebarShell } from "./SidebarShell";

export function PlatformSidebar() {
  return (
    <SidebarShell config={platformSidebarConfig} title="Platform" accountLabel="Super Admin" />
  );
}
