import { adminSidebarConfig } from "./admin-sidebar-config";
import { SidebarShell } from "./SidebarShell";

export function AdminSidebar() {
  return <SidebarShell config={adminSidebarConfig} title="Khanect" accountLabel="My Account" />;
}
