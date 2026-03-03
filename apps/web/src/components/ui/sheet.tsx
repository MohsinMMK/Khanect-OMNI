"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui-components/react"
import { cva, type VariantProps } from "class-variance-authority"
import { X } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

const Sheet = DialogPrimitive.Root
const SheetTrigger = DialogPrimitive.Trigger
const SheetPortal = DialogPrimitive.Portal
const SheetClose = DialogPrimitive.Close

const SheetBackdrop = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Backdrop>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Backdrop>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Backdrop
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    )}
    {...props}
  />
))
SheetBackdrop.displayName = "SheetBackdrop"

const sheetPopupVariants = cva(
  "fixed z-50 flex h-dvh flex-col overflow-hidden border border-border/60 bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-lg/5 duration-200 before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-xl)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-[state=open]:animate-in data-[state=closed]:animate-out dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
  {
    variants: {
      side: {
        right:
          "inset-y-0 right-0 w-full max-w-[720px] data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right",
        left:
          "inset-y-0 left-0 w-full max-w-[720px] data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left",
        top:
          "inset-x-0 top-0 h-auto max-h-[80vh] w-full data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
        bottom:
          "inset-x-0 bottom-0 h-auto max-h-[80vh] w-full data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
      },
      variant: {
        default: "rounded-none",
        inset:
          "sm:h-auto sm:max-h-[calc(100dvh-24px)] sm:rounded-xl sm:border-border sm:shadow-lg/5",
      },
    },
    compoundVariants: [
      {
        side: "right",
        variant: "inset",
        class: "sm:right-3 sm:top-3 sm:bottom-3",
      },
      {
        side: "left",
        variant: "inset",
        class: "sm:left-3 sm:top-3 sm:bottom-3",
      },
      {
        side: "top",
        variant: "inset",
        class: "sm:left-3 sm:right-3 sm:top-3",
      },
      {
        side: "bottom",
        variant: "inset",
        class: "sm:left-3 sm:right-3 sm:bottom-3",
      },
    ],
    defaultVariants: {
      side: "right",
      variant: "default",
    },
  }
)

interface SheetPopupProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Popup>,
    VariantProps<typeof sheetPopupVariants> {
  showCloseButton?: boolean
  closeProps?: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Close>
}

const SheetPopup = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Popup>,
  SheetPopupProps
>(({ className, children, side, variant, showCloseButton = true, closeProps, ...props }, ref) => (
  <SheetPortal>
    <SheetBackdrop />
    <DialogPrimitive.Popup
      ref={ref}
      className={cn(sheetPopupVariants({ side, variant }), className)}
      {...props}
    >
      {children}
      {showCloseButton ? (
        <DialogPrimitive.Close
          aria-label="Close"
          className="absolute right-4 top-4 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          {...closeProps}
        >
          <X className="h-4 w-4" />
        </DialogPrimitive.Close>
      ) : null}
    </DialogPrimitive.Popup>
  </SheetPortal>
))
SheetPopup.displayName = "SheetPopup"

const SheetContent = SheetPopup
const SheetOverlay = SheetBackdrop

function SheetHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "border-b border-border/60 px-6 pb-4 pt-6 text-left",
        className
      )}
      {...props}
    />
  )
}

function SheetFooter({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "bare"
}) {
  return (
    <div
      className={cn(
        "mt-auto flex flex-col-reverse gap-2 px-6 py-4 sm:flex-row sm:justify-end",
        variant === "default" && "border-t border-border/60 bg-background/80",
        className
      )}
      {...props}
    />
  )
}

const SheetTitle = DialogPrimitive.Title
const SheetDescription = DialogPrimitive.Description

function SheetPanel({
  className,
  scrollFade = true,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  scrollFade?: boolean
}) {
  return (
    <ScrollArea className="min-h-0 flex-1" scrollFade={scrollFade}>
      <div className={cn("px-6 py-5", className)} {...props}>
        {children}
      </div>
    </ScrollArea>
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetPopup,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  SheetPanel,
  SheetClose,
  SheetPortal,
  SheetBackdrop,
  SheetOverlay,
}
