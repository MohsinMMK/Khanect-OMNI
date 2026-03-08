'use client'

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@/components/ui/menu"

const DropdownMenu = Menu

const DropdownMenuTrigger = React.forwardRef<
  React.ElementRef<typeof MenuTrigger>,
  React.ComponentPropsWithoutRef<typeof MenuTrigger> & {
    render?: React.ReactNode
  }
>(({ render, children, ...props }, ref) => (
  <MenuTrigger
    ref={ref}
    render={render}
    {...props}
  >
    {children}
  </MenuTrigger>
))
DropdownMenuTrigger.displayName = "DropdownMenuTrigger"

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof MenuPopup>,
  React.ComponentPropsWithoutRef<typeof MenuPopup>
>(({ className, ...props }, ref) => (
  <MenuPopup
    ref={ref}
    className={cn(
      "bg-sidebar border border-sidebar-border text-sidebar-foreground",
      className
    )}
    {...props}
  />
))
DropdownMenuContent.displayName = "DropdownMenuContent"

const DropdownMenuGroup = React.forwardRef<
  React.ElementRef<"div">,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col gap-1 p-1", className)}
    {...props}
  />
))
DropdownMenuGroup.displayName = "DropdownMenuGroup"

const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof MenuItem>,
  React.ComponentPropsWithoutRef<typeof MenuItem>
>(({ className, ...props }, ref) => (
  <MenuItem ref={ref} className={cn(className)} {...props} />
))
DropdownMenuItem.displayName = "DropdownMenuItem"

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
}
