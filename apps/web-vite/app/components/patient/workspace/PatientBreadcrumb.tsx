"use client";

import { Button, Separator } from "@khanect/ui";
import { ArrowLeft, MagnifyingGlass } from "@/components/icons/hugeicons";

interface PatientBreadcrumbProps {
  patientName: string;
  onBack: () => void;
  onOpenPalette: () => void;
}

export function PatientBreadcrumb({ patientName, onBack, onOpenPalette }: PatientBreadcrumbProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
      <Button
        variant="ghost"
        size="sm"
        onClick={onBack}
        className="gap-1.5 text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft data-icon="inline-start" />
        <span className="hidden sm:inline">Patients</span>
      </Button>

      <Separator orientation="vertical" className="h-5" />

      <div className="flex-1 flex items-center gap-1.5 text-sm">
        <span className="text-muted-foreground hidden sm:inline">Patients</span>
        <span className="text-muted-foreground hidden sm:inline">/</span>
        <span className="font-medium truncate">{patientName}</span>
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={onOpenPalette}
        className="gap-2 text-muted-foreground hidden sm:flex"
      >
        <MagnifyingGlass data-icon="inline-start" />
        <span className="text-xs">Search record…</span>
        <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-xs font-medium opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={onOpenPalette}
        className="sm:hidden size-8"
        aria-label="Open command palette"
      >
        <MagnifyingGlass data-icon="inline-start" />
      </Button>
    </header>
  );
}
