# Layout Components

## Project: Khanect Omni Health

---

## AppShell (`src/components/layout/AppShell.tsx`)

Main application shell with sidebar, top header, and right sidebar.

```tsx
'use client'

import { ReactNode, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Sidebar } from './Sidebar'
import { CommandPalette } from '@/components/dashboard/CommandPalette'
import { TopHeader } from '@/components/dashboard/TopHeader'
import { RightSidebar } from '@/components/dashboard/RightSidebar'
import { cn } from '@/lib/utils'

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const pathname = usePathname()
  
  const shouldShowRightSidebar = !pathname?.startsWith('/patients/') && !pathname?.startsWith('/schedule') && !pathname?.startsWith('/settings') && !pathname?.startsWith('/documents') && !pathname?.startsWith('/billing')

  return (
    <div className="h-screen bg-cream overflow-hidden">
      <Sidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />
      <div 
        className={cn(
          "h-screen flex flex-col transition-all duration-300 ease-in-out",
          sidebarCollapsed ? "ml-24" : "ml-[272px]"
        )}
      >
        <div className="pl-8 pr-6 pt-6 shrink-0">
          <TopHeader />
        </div>

        <div className="flex flex-1 min-h-0">
          <main className="flex-1 min-w-0 overflow-y-auto">
            <div className={cn("p-8 pt-0", shouldShowRightSidebar ? "pr-6" : "pr-8")}>
              {children}
            </div>
          </main>
          {shouldShowRightSidebar && <RightSidebar />}
        </div>
      </div>
      <CommandPalette />
    </div>
  )
}
```

---

## Sidebar (`src/components/layout/Sidebar.tsx`)

Collapsible dark sidebar with GSAP animations.

```tsx
'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useRef, useLayoutEffect } from 'react'
import gsap from 'gsap'
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  BarChart3,
  GraduationCap,
  FileText,
  MessageSquare,
  CreditCard,
  FolderOpen,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const generalItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/schedule', label: 'Schedule', icon: CalendarDays },
  { href: '/patients', label: 'Patients', icon: Users },
  { href: '/statistics', label: 'Statistics & reports', icon: BarChart3 },
  { href: '/education', label: 'Education', icon: GraduationCap },
  { href: '/articles', label: 'My articles', icon: FileText },
]

const toolsItems = [
  { href: '/chats', label: 'Chats & calls', icon: MessageSquare },
  { href: '/billing', label: 'Billing', icon: CreditCard },
  { href: '/documents', label: 'Documents base', icon: FolderOpen },
  { href: '/settings', label: 'Settings', icon: Settings },
]

interface SidebarProps {
  collapsed?: boolean
  onToggle?: () => void
}

export function Sidebar({ collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const sidebarRef = useRef<HTMLElement>(null)
  const logoRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    if (!sidebarRef.current) return

    const ctx = gsap.context(() => {
      gsap.to(sidebarRef.current, {
        width: collapsed ? 64 : 240,
        duration: 0.8,
        ease: 'circ.out',
        overwrite: 'auto'
      })

      if (logoRef.current) {
        gsap.to(logoRef.current, {
          scale: collapsed ? 0.95 : 1,
          duration: 0.7,
          ease: 'circ.out',
          overwrite: 'auto'
        })
      }
    })

    return () => ctx.revert()
  }, [collapsed])

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard' || pathname === '/'
    }
    return pathname === href || pathname.startsWith(href + '/')
  }

  const NavItem = ({ href, label, icon: Icon }: { href: string; label: string; icon: typeof LayoutDashboard }) => (
    <li>
      <Link
        href={href}
        className={cn(
          'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
          isActive(href)
            ? 'bg-sidebar-accent text-accent-pink'
            : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground',
          collapsed && 'justify-center px-2'
        )}
        title={collapsed ? label : undefined}
      >
        <Icon className="h-5 w-5 shrink-0" />
        {!collapsed && label}
      </Link>
    </li>
  )

  return (
    <aside 
      ref={sidebarRef}
      className={cn(
        "fixed left-4 top-4 h-[calc(100vh-32px)] bg-sidebar flex flex-col z-40 rounded-2xl",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {onToggle && (
        <button
          onClick={onToggle}
          className="absolute -right-2 top-[38px] h-6 w-6 rounded-full bg-accent-pink text-sidebar flex items-center justify-center hover:bg-accent-pink/90 transition-colors z-50 focus:outline-none border-2 border-[#2A2A2A]"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="h-3 w-3 ml-0.5" />
          ) : (
            <ChevronLeft className="h-3 w-3 mr-0.5" />
          )}
        </button>
      )}

      <div className={cn("pt-8 pb-6 text-center transition-all duration-300", collapsed ? "px-3" : "px-6")}>
        <span ref={logoRef} className="text-2xl font-bold text-white tracking-tight">
          {collapsed ? 'O' : 'Omni'}
        </span>
      </div>

      <nav className="flex-1 px-3 overflow-y-auto scrollbar-thin">
        <div className="mb-6">
          {!collapsed && (
            <p className="px-3 mb-2 text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider">
              General
            </p>
          )}
          <ul className="space-y-1">
            {generalItems.map((item) => (
              <NavItem key={item.href} {...item} />
            ))}
          </ul>
        </div>

        <div className="mb-6">
          {!collapsed && (
            <p className="px-3 mb-2 text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider">
              Tools
            </p>
          )}
          <ul className="space-y-1">
            {toolsItems.map((item) => (
              <NavItem key={item.href} {...item} />
            ))}
          </ul>
        </div>
      </nav>

      <div className="p-3 border-t border-sidebar-border">
        <button
          onClick={handleSignOut}
          className={cn(
            "flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors",
            collapsed && "justify-center px-2"
          )}
          title={collapsed ? "Log out" : undefined}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && 'Log out'}
        </button>
      </div>
    </aside>
  )
}
```

---

## TopHeader (`src/components/dashboard/TopHeader.tsx`)

Search bar with filter tabs and action icons.

```tsx
'use client'

import { useState } from 'react'
import { Search, User, Bell, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

const filterTabs = [
  { id: 'patients', label: 'Patients' },
  { id: 'education', label: 'Education' },
  { id: 'prescriptions', label: 'Prescriptions' },
  { id: 'results', label: 'Test results' },
]

export function TopHeader() {
  const [activeTab, setActiveTab] = useState('patients')
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="flex items-center justify-between gap-6">
      <div className="flex items-center gap-4 flex-1">
        <div className="flex items-center gap-2 bg-white rounded-lg px-4 py-2.5 shadow-sm border border-border min-w-[280px]">
          <Search className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">In:</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60"
          />
        </div>

        <div className="flex items-center gap-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                activeTab === tab.id
                  ? 'bg-accent-pink text-foreground'
                  : 'text-muted-foreground hover:bg-cream-dark hover:text-foreground'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button className="p-2.5 rounded-lg hover:bg-cream-dark transition-colors">
          <User className="h-5 w-5 text-muted-foreground" />
        </button>
        <button className="p-2.5 rounded-lg hover:bg-cream-dark transition-colors relative">
          <Bell className="h-5 w-5 text-muted-foreground" />
          <span className="absolute top-2 right-2 h-2 w-2 bg-accent-pink rounded-full" />
        </button>
        <button className="p-2.5 rounded-lg hover:bg-cream-dark transition-colors">
          <Settings className="h-5 w-5 text-muted-foreground" />
        </button>
      </div>
    </div>
  )
}
```

---

## RightSidebar (`src/components/dashboard/RightSidebar.tsx`)

Calendar widget with week numbers and Timeline.

```tsx
'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, RefreshCw, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Timeline } from './Timeline'

const DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']

function getWeekNumber(date: Date): number {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1)
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7)
}

export function RightSidebar() {
  const [currentDate, setCurrentDate] = useState(new Date())

  const today = new Date()
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)

  let firstDayIndex = firstDayOfMonth.getDay() - 1
  if (firstDayIndex < 0) firstDayIndex = 6

  const daysInMonth = lastDayOfMonth.getDate()

  const shortMonthName = currentDate.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric'
  })

  const goToPrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const isToday = (day: number) => {
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    )
  }

  const calendarWeeks: { weekNumber: number; days: (number | null)[] }[] = []
  let currentWeek: (number | null)[] = []

  for (let i = 0; i < firstDayIndex; i++) {
    currentWeek.push(null)
  }

  for (let day = 1; day <= daysInMonth; day++) {
    currentWeek.push(day)

    if (currentWeek.length === 7) {
      const weekDate = new Date(year, month, day)
      calendarWeeks.push({
        weekNumber: getWeekNumber(weekDate),
        days: currentWeek
      })
      currentWeek = []
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null)
    }
    const lastDay = currentWeek.filter(d => d !== null).pop() || daysInMonth
    const weekDate = new Date(year, month, lastDay as number)
    calendarWeeks.push({
      weekNumber: getWeekNumber(weekDate),
      days: currentWeek
    })
  }

  return (
    <aside className="w-96 shrink-0 bg-cream flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
        <div>
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={goToPrevMonth}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="px-4 py-1 bg-accent-pink rounded-full text-sm font-medium">
            {shortMonthName}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={goToNextMonth}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-[repeat(7,1fr)_auto] gap-1 mb-2">
          {DAYS.map(day => (
            <div
              key={day}
              className="text-center text-[10px] font-medium text-muted-foreground py-1"
            >
              {day}
            </div>
          ))}
          <div className="w-8" />
        </div>

        <div className="space-y-2">
          {calendarWeeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-[repeat(7,1fr)_auto] gap-1">
              {week.days.map((day, dayIndex) => (
                <div key={dayIndex} className="aspect-square flex items-center justify-center">
                  {day !== null && (
                    <button
                      className={cn(
                        'h-8 w-8 rounded-full text-sm font-medium transition-colors',
                        'hover:bg-cream-dark',
                        isToday(day) && 'bg-accent-pink text-foreground font-semibold',
                        !isToday(day) && 'text-foreground'
                      )}
                    >
                      {day}
                    </button>
                  )}
                </div>
              ))}

              <div className="w-8 text-[10px] text-muted-foreground/60 flex items-center justify-center">
                W{week.weekNumber}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mt-6">
          <Button
            size="sm"
            className="flex-1 gap-2 bg-foreground text-background hover:bg-foreground/90 rounded-full"
          >
            <Plus className="h-4 w-4" />
            Add event
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
          >
            <Calendar className="h-4 w-4" />
          </Button>
        </div>
      </div>

        <div className="h-px bg-border" />
        <Timeline />
      </div>

      <div className="p-6 pt-0">
        <Button className="w-full bg-foreground text-background hover:bg-foreground/90 rounded-full">
          View all details
        </Button>
      </div>
    </aside>
  )
}
```

---

## Root Layout (`src/app/layout.tsx`)

```tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Khanect Omni Health",
  description: "Multi-tenant Hospital Management SaaS Platform",
  keywords: ["hospital management", "healthcare", "SaaS", "multi-tenant"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
```
