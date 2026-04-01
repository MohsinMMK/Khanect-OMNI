import { providerSidebarConfig } from "./provider-sidebar-config";
import { SidebarShell } from "./SidebarShell";

export function ProviderSidebar() {
  return <SidebarShell config={providerSidebarConfig} title="Khanect" accountLabel="My Account" />;
}
