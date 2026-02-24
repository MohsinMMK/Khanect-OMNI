"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui-components/react"

import { cn } from "@/lib/utils"

const Menu = MenuPrimitive.Root

const MenuTrigger = React.forwardRef<
  React.ElementRef<typeof MenuPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof MenuPrimitive.Trigger>
>(({ ...props }, ref) => {
  return <MenuPrimitive.Trigger ref={ref} data-slot="menu-trigger" {...props} />
})
MenuTrigger.displayName = "MenuTrigger"

const MenuPopup = React.forwardRef<
  React.ElementRef<typeof MenuPrimitive.Positioner>,
  React.ComponentPropsWithoutRef<typeof MenuPrimitive.Positioner> & {
    children: React.ReactNode
    className?: string
  }
>(({ className, sideOffset = 8, children, ...props }, ref) => (
  <MenuPrimitive.Portal>
    <MenuPrimitive.Positioner
      ref={ref}
      data-slot="menu-positioner"
      sideOffset={sideOffset}
      className="z-50"
      {...props}
    >
      <MenuPrimitive.Popup
        data-slot="menu-popup"
        className={cn(
          "min-w-[180px] rounded-xl border border-sidebar-border bg-sidebar p-1 shadow-lg",
          "animate-in fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          className
        )}
      >
        {children}
      </MenuPrimitive.Popup>
    </MenuPrimitive.Positioner>
  </MenuPrimitive.Portal>
))
MenuPopup.displayName = "MenuPopup"

const MenuItem = React.forwardRef<
  React.ElementRef<typeof MenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof MenuPrimitive.Item> & {
    className?: string
  }
>(({ className, ...props }, ref) => (
  <MenuPrimitive.Item
    ref={ref}
    data-slot="menu-item"
    className={cn(
      "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-sidebar-foreground/70 outline-none transition-colors",
      "hover:bg-sidebar-accent hover:text-sidebar-foreground",
      "focus-visible:bg-sidebar-accent focus-visible:text-sidebar-foreground",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    )}
    {...props}
  />
))
MenuItem.displayName = "MenuItem"

const MenuSeparator = React.forwardRef<
  React.ElementRef<typeof MenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof MenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <MenuPrimitive.Separator
    ref={ref}
    data-slot="menu-separator"
    className={cn("my-1 h-px bg-sidebar-border", className)}
    {...props}
  />
))
MenuSeparator.displayName = "MenuSeparator"

export { Menu, MenuTrigger, MenuPopup, MenuItem, MenuSeparator }
