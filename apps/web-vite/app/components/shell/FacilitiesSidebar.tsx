import { facilitiesSidebarConfig } from "./facilities-sidebar-config";
import { AppSidebar } from "./AppSidebar";

export function FacilitiesSidebar() {
  return <AppSidebar config={facilitiesSidebarConfig} title="Khanect" persona="facilities" />;
}
