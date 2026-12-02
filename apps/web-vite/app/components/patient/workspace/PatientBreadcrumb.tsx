"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Kbd,
  KbdGroup,
  Separator,
} from "@khanect/ui";
import { ArrowLeftIcon, SearchIcon } from "lucide-react";

interface PatientBreadcrumbProps {
  patientName: string;
  onBack: () => void;
  onOpenPalette: () => void;
}

export function PatientBreadcrumb({ patientName, onBack, onOpenPalette }: PatientBreadcrumbProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background px-4">
      <Button variant="ghost" size="sm" onClick={onBack}>
        <ArrowLeftIcon data-icon="inline-start" />
        <span className="hidden sm:inline">Patients</span>
      </Button>

      <Separator orientation="vertical" className="h-5" />

      <Breadcrumb className="min-w-0 flex-1">
        <BreadcrumbList className="flex-nowrap">
          <BreadcrumbItem className="hidden sm:inline-flex">Patients</BreadcrumbItem>
          <BreadcrumbSeparator className="hidden sm:inline-flex" />
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate">{patientName}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <Button variant="outline" size="sm" onClick={onOpenPalette} className="hidden sm:flex">
        <SearchIcon data-icon="inline-start" />
        Search record…
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>

      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onOpenPalette}
        className="sm:hidden"
        aria-label="Open command palette"
      >
        <SearchIcon />
      </Button>
    </header>
  );
}
