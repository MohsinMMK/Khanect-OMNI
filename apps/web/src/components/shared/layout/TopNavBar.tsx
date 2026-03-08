'use client'

import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Search, Bell } from '@/components/icons/phosphor'
import { SidebarTrigger, useOptionalSidebar } from '@/components/ui/sidebar'
import { useCommandPalette } from '@/contexts/CommandPaletteContext'
import { getPersonaForPath, type AppPersona } from '@/features/auth/lib/rbac'
import { useIsClient } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ChevronDownIcon, DotIcon } from 'lucide-react'

const PERSONA_CONFIG: Record<AppPersona, { label: string; defaultPath: string }> = {
  admin: { label: 'Admin', defaultPath: '/dashboard' },
  provider: { label: 'Provider', defaultPath: '/provider' },
  fulfillment: { label: 'Fulfillment', defaultPath: '/fulfillment' },
  facilities: { label: 'Facilities', defaultPath: '/facilities' },
}

const PAGE_LABELS: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/schedule': 'Schedule',
  '/patients': 'Patients',
  '/statistics': 'Statistics',
  '/education': 'Education',
  '/articles': 'Articles',
  '/chats': 'Chats',
  '/billing': 'Billing',
  '/documents': 'Documents',
  '/settings': 'Settings',
  '/provider': 'Dashboard',
  '/provider/schedule': 'Schedule',
  '/fulfillment': 'Board',
  '/queue': 'Queue',
  '/inventory': 'Inventory',
  '/alerts': 'Alerts',
  '/facilities': 'Jobs',
  '/facilities/schedule': 'Schedule',
  '/facilities/map': 'Map',
  '/facilities/history': 'History',
  '/facilities/alerts': 'Alerts',
  '/facilities/settings': 'Settings',
  '/fulfillment/schedule': 'Schedule',
  '/fulfillment/settings': 'Settings',
}

function getPageLabel(pathname: string): string {
  if (PAGE_LABELS[pathname]) return PAGE_LABELS[pathname]
  const segments = pathname.split('/')
  while (segments.length > 1) {
    segments.pop()
    const parent = segments.join('/') || '/'
    if (PAGE_LABELS[parent]) return PAGE_LABELS[parent]
  }
  return 'Dashboard'
}

function AppBreadcrumb({
  currentPersona,
  pageLabel,
  onPersonaSelect,
}: {
  currentPersona: AppPersona
  pageLabel: string
  onPersonaSelect: (value: string) => void
}) {
  const mounted = useIsClient()
  const personaItems = Object.entries(PERSONA_CONFIG).map(([key, cfg]) => ({
    label: cfg.label,
    value: key,
  }))

  return (
    <Breadcrumb className="text-sidebar-foreground/80">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/">Home</Link>} />
        </BreadcrumbItem>

        <BreadcrumbSeparator>
          <DotIcon className="h-3 w-3 text-sidebar-foreground/50" />
        </BreadcrumbSeparator>

        <BreadcrumbItem>
          {mounted ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={(
                  <button
                    type="button"
                    className="flex items-center gap-1 text-sm text-sidebar-foreground/90 transition-colors hover:text-sidebar-foreground"
                  >
                    {PERSONA_CONFIG[currentPersona].label}
                    <ChevronDownIcon className="h-3.5 w-3.5" />
                  </button>
                )}
              />
              <DropdownMenuContent align="start">
                <DropdownMenuGroup>
                  {personaItems.map((item) => (
                    <DropdownMenuItem
                      key={item.value}
                      onClick={() => onPersonaSelect(item.value)}
                      className={cn(
                        item.label === PERSONA_CONFIG[currentPersona].label && "text-foreground bg-accent/20"
                      )}
                    >
                      {item.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <span className="flex items-center gap-1 text-sm text-sidebar-foreground/90">
              {PERSONA_CONFIG[currentPersona].label}
              <ChevronDownIcon className="h-3.5 w-3.5 opacity-60" />
            </span>
          )}
        </BreadcrumbItem>

        <BreadcrumbSeparator>
          <DotIcon className="h-3 w-3 text-sidebar-foreground/50" />
        </BreadcrumbSeparator>

        <BreadcrumbItem>
          <BreadcrumbPage>{pageLabel}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export function TopNavBar() {
  const pathname = usePathname()
  const router = useRouter()
  const { setOpen } = useCommandPalette()
  const sidebar = useOptionalSidebar()
  const currentPersona = getPersonaForPath(pathname) ?? 'admin'
  const pageLabel = getPageLabel(pathname)

  return (
    <header className="h-12 bg-sidebar/80 backdrop-blur-xl flex items-center px-4 shrink-0 sticky top-0 z-50 border-b border-sidebar-border">
      <div className="flex items-center gap-2 min-w-0">
        {sidebar ? <SidebarTrigger className="md:hidden h-8 w-8 shrink-0" /> : null}
        <AppBreadcrumb
          currentPersona={currentPersona}
          pageLabel={pageLabel}
          onPersonaSelect={(value) => {
            const cfg = PERSONA_CONFIG[value as AppPersona]
            if (cfg) router.push(cfg.defaultPath)
          }}
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 text-sm text-sidebar-foreground/50 hover:text-sidebar-foreground bg-sidebar-accent/75 backdrop-blur-lg rounded-lg px-3 py-1.5 transition-colors"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-sidebar-border bg-sidebar/70 backdrop-blur-md px-1.5 py-0.5 text-[10px] text-sidebar-foreground/40">
            {'\u2318K'}
          </kbd>
        </button>

        <button type="button" className="relative p-1.5 rounded-lg hover:bg-sidebar-accent transition-colors">
          <Bell className="h-4 w-4 text-sidebar-foreground/60" />
          <span className="absolute top-1 right-1 h-1.5 w-1.5 bg-destructive rounded-full" />
        </button>
      </div>
    </header>
  )
}
