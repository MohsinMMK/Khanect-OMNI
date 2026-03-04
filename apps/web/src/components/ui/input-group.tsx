"use client"

import type * as React from "react"
import { Input, type InputProps } from "@/components/ui/input"
import { cn } from "@/lib/utils"

function InputGroup({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      className={cn(
        "relative flex items-center w-full rounded-md border border-input bg-background not-dark:bg-clip-padding text-foreground shadow-xs/5 ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-md)-1px)] not-has-disabled:not-has-focus-visible:not-has-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] has-focus-visible:has-aria-invalid:border-destructive/64 has-focus-visible:has-aria-invalid:ring-destructive/16 has-aria-invalid:border-destructive/36 has-focus-visible:border-ring has-disabled:opacity-64 has-focus-visible:ring-[3px] dark:bg-input/32 dark:not-has-disabled:not-has-focus-visible:not-has-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)] [&:has([data-slot=input-group-addon][data-align=inline-start])_[data-slot=input-group-input]]:ps-9 [&:has([data-slot=input-group-addon][data-align=inline-end])_[data-slot=input-group-input]]:pe-9",
        className
      )}
      {...props}
    />
  )
}

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & {
  align?: "inline-start" | "inline-end" | "block-start" | "block-end"
}) {
  return (
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(
        align === "inline-start" &&
          "absolute inset-y-0 start-0 z-10 inline-flex items-center ps-3",
        align === "inline-end" &&
          "absolute inset-y-0 end-0 z-10 inline-flex items-center pe-3",
        align === "block-start" &&
          "z-10 inline-flex w-full items-center gap-2 border-b border-border/60 px-3 py-2",
        align === "block-end" &&
          "z-10 inline-flex w-full items-center gap-2 border-t border-border/60 px-3 py-2",
        className
      )}
      {...props}
    />
  )
}

function InputGroupText({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn(
        "inline-flex items-center gap-1 text-muted-foreground [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: InputProps) {
  return (
    <Input
      unstyled
      className={cn("w-full rounded-[inherit] flex items-center h-full", className)}
      data-slot="input-group-input"
      {...props}
    />
  )
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="input-group-textarea"
      className={cn(
        "w-full rounded-[inherit] bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/72 focus-visible:ring-0 disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
}
