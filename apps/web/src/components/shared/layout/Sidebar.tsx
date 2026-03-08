"use client"

import { SharedSidebar } from "./SharedSidebar"
import { adminSidebarConfig } from "./sidebar-config"

export function Sidebar() {
  return <SharedSidebar config={adminSidebarConfig} />
}
