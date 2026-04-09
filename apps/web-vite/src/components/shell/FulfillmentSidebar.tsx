import { fulfillmentSidebarConfig } from "./fulfillment-sidebar-config";
import { AppSidebar } from "./AppSidebar";

export function FulfillmentSidebar() {
  return <AppSidebar config={fulfillmentSidebarConfig} title="Khanect" persona="fulfillment" />;
}
