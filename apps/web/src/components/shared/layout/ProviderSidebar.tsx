"use client"

import { SharedSidebar } from "./SharedSidebar"
import { providerSidebarConfig } from "./sidebar-config"

export function ProviderSidebar() {
  return <SharedSidebar config={providerSidebarConfig} />
}
