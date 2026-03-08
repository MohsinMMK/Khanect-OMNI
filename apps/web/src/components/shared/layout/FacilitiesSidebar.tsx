"use client"

import { SharedSidebar } from "./SharedSidebar"
import { facilitiesSidebarConfig } from "./sidebar-config"

export function FacilitiesSidebar() {
  return <SharedSidebar config={facilitiesSidebarConfig} />
}
