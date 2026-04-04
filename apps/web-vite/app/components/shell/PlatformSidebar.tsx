import { platformSidebarConfig } from "./platform-sidebar-config";
import { AppSidebar } from "./AppSidebar";

export function PlatformSidebar() {
  return <AppSidebar config={platformSidebarConfig} title="Platform" persona="admin" />;
}
