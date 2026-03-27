import { Search, Bell } from '@phosphor-icons/react'
import { cn } from '@khanect/ui/lib/utils'
import { AppBreadcrumb } from './AppBreadcrumb'

export type PersonaType = 'admin' | 'provider' | 'facilities' | 'fulfillment'

interface TopNavBarProps {
  persona: PersonaType
}

export function TopNavBar({ persona }: TopNavBarProps) {
  return (
    <header className="h-12 bg-sidebar/80 backdrop-blur-xl flex items-center px-4 shrink-0 sticky top-0 z-50 border-b border-sidebar-border">
      <div className="flex items-center gap-2 min-w-0">
        <AppBreadcrumb currentPersona={persona} />
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Command palette trigger */}
        <button
          type="button"
          className="flex items-center gap-2 text-sm text-sidebar-foreground/50 hover:text-sidebar-foreground bg-sidebar-accent/75 backdrop-blur-lg rounded-lg px-3 py-1.5 transition-colors"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-sidebar-border bg-sidebar/70 backdrop-blur-md px-1.5 py-0.5 text-[10px] text-sidebar-foreground/40">
            ⌘K
          </kbd>
        </button>

        {/* Notification bell */}
        <button
          type="button"
          className="relative p-1.5 rounded-lg hover:bg-sidebar-accent transition-colors"
        >
          <Bell className="h-4 w-4 text-sidebar-foreground/60" />
          <span className="absolute top-1 right-1 h-1.5 w-1.5 bg-destructive rounded-full" />
        </button>
      </div>
    </header>
  )
}
