
"use client";

import { Crown, Home, ChevronRight } from "@/components/icons/phosphor";
import Link from "next/link";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";

export function PatientHeader({ name, id, status }: { name: string; id: string; status: string }) {
  return (
    <div className="flex flex-col gap-6 mb-8">
      {/* Breadcrumbs */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard" className="flex items-center gap-1">
              <Home className="h-4 w-4" />
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>
            <ChevronRight className="h-4 w-4" />
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard">Patients</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>
            <ChevronRight className="h-4 w-4" />
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage>{name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Title & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-sidebar-foreground">{name}</h1>
            <Badge variant="outline" className="bg-secondary text-secondary-foreground border-border px-3 py-1 rounded-full text-sm font-medium">
              {status}
            </Badge>
        </div>

        <TabsList className="w-full md:w-auto grid grid-cols-2 h-11 p-1 bg-cream-dark/50 self-start md:self-auto">
          <TabsTrigger 
            value="clinical"
            className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-foreground text-muted-foreground font-medium transition-all"
          >
            Clinical History
          </TabsTrigger>
          <TabsTrigger 
            value="visit"
            className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-foreground text-muted-foreground font-medium transition-all"
          >
            Visit Details
          </TabsTrigger>
        </TabsList>
      </div>
    </div>
  );
}
