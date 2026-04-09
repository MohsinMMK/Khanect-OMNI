import { adminSidebarConfig } from "./admin-sidebar-config";
import { AppSidebar } from "./AppSidebar";

export function AdminSidebar() {
  return <AppSidebar config={adminSidebarConfig} title="Khanect" persona="admin" />;
}
