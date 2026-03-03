"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui-components/react"

import { cn } from "@/lib/utils"

const Popover = PopoverPrimitive.Root

const PopoverTrigger = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Trigger>
>(({ ...props }, ref) => (
  <PopoverPrimitive.Trigger ref={ref} data-slot="popover-trigger" {...props} />
))
PopoverTrigger.displayName = "PopoverTrigger"

const PopoverPopup = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Popup>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Popup> & {
    sideOffset?: number
    align?: "start" | "center" | "end"
    side?: "top" | "right" | "bottom" | "left"
  }
>(({ className, sideOffset = 8, align = "start", side = "bottom", ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Positioner
      data-slot="popover-positioner"
      sideOffset={sideOffset}
      align={align}
      side={side}
      className="z-[60]"
    >
      <PopoverPrimitive.Popup
        ref={ref}
        data-slot="popover-popup"
        className={cn(
          "rounded-xl border border-input/80 bg-background p-2 text-popover-foreground shadow-xl shadow-black/15 backdrop-blur-2xl not-dark:bg-clip-padding transition-[opacity,scale] duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 data-[starting-style]:scale-98 data-[ending-style]:scale-98 dark:border-white/12 dark:bg-input/30 dark:shadow-black/45",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Positioner>
  </PopoverPrimitive.Portal>
))
PopoverPopup.displayName = "PopoverPopup"

export { Popover, PopoverPopup, PopoverTrigger }
