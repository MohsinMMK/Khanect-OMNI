"use client"

import { SharedSidebar } from "./SharedSidebar"
import { fulfillmentSidebarConfig } from "./sidebar-config"

export function FulfillmentSidebar() {
  return <SharedSidebar config={fulfillmentSidebarConfig} />
}
