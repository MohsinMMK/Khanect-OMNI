import { providerSidebarConfig } from "./provider-sidebar-config";
import { AppSidebar } from "./AppSidebar";

export function ProviderSidebar() {
  return <AppSidebar config={providerSidebarConfig} title="Khanect" persona="provider" />;
}
