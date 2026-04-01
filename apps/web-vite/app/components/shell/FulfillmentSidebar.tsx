import { fulfillmentSidebarConfig } from "./fulfillment-sidebar-config";
import { SidebarShell } from "./SidebarShell";

export function FulfillmentSidebar() {
  return (
    <SidebarShell config={fulfillmentSidebarConfig} title="Khanect" accountLabel="My Account" />
  );
}
