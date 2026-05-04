"use client";

import { useNavigate } from "@tanstack/react-router";
import {
  CommandDialog,
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
} from "@khanect/ui/components/command";
import { Kbd } from "@khanect/ui/components/kbd";
import {
  House,
  Users,
  CalendarCheck,
  Bed,
  UsersThree,
  CreditCard,
  ChartBar,
  CalendarDays,
  Bell,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Sparkle,
  FileText,
  Code,
  Brain,
  Plus,
  UserPlus,
  MagnifyingGlass,
  Gear,
  type IconProps,
} from "@/components/icons/phosphor";
import type { ComponentType } from "react";
import { useCommandPalette } from "./CommandPaletteProvider";

interface CommandItemData {
  id: string;
  label: string;
  icon: ComponentType<IconProps>;
  shortcut?: string;
  action: () => void;
}

interface CommandGroupData {
  heading: string;
  items: CommandItemData[];
}

export function CommandPalette() {
  const { open, setOpen } = useCommandPalette();
  const navigate = useNavigate();

  const handleNavigate = (to: string) => {
    navigate({ to });
    setOpen(false);
  };

  const groups: CommandGroupData[] = [
    {
      heading: "Navigate",
      items: [
        {
          id: "nav-dashboard",
          label: "Dashboard",
          icon: House,
          shortcut: "G D",
          action: () => handleNavigate("/dashboard"),
        },
        {
          id: "nav-patients",
          label: "Patients",
          icon: Users,
          shortcut: "G P",
          action: () => handleNavigate("/patients"),
        },
        {
          id: "nav-schedule",
          label: "Schedule",
          icon: CalendarCheck,
          shortcut: "G C",
          action: () => handleNavigate("/schedule"),
        },
        {
          id: "nav-bed-board",
          label: "Bed Board",
          icon: Bed,
          action: () => handleNavigate("/facilities/beds"),
        },
        {
          id: "nav-staff",
          label: "Staff",
          icon: UsersThree,
          shortcut: "G S",
          action: () => handleNavigate("/staff"),
        },
        {
          id: "nav-billing",
          label: "Billing",
          icon: CreditCard,
          shortcut: "G B",
          action: () => handleNavigate("/billing"),
        },
        {
          id: "nav-statistics",
          label: "Statistics",
          icon: ChartBar,
          action: () => handleNavigate("/statistics"),
        },
      ],
    },
    {
      heading: "Actions",
      items: [
        {
          id: "act-new-patient",
          label: "New Patient",
          icon: Plus,
          action: () => handleNavigate("/patients/new"),
        },
        {
          id: "act-new-appointment",
          label: "New Appointment",
          icon: CalendarCheck,
          action: () => handleNavigate("/schedule"),
        },
        {
          id: "act-search",
          label: "Focus Search",
          icon: MagnifyingGlass,
          shortcut: "/",
          action: () => {
            setOpen(false);
            // Focus global search when implemented
          },
        },
        {
          id: "act-settings",
          label: "Settings",
          icon: Gear,
          action: () => handleNavigate("/settings"),
        },
      ],
    },
    {
      heading: "Patients",
      items: [
        {
          id: "pat-list",
          label: "Patient List",
          icon: Users,
          action: () => handleNavigate("/patients"),
        },
        {
          id: "pat-new",
          label: "Add New Patient",
          icon: UserPlus,
          action: () => handleNavigate("/patients/new"),
        },
      ],
    },
    {
      heading: "Staff",
      items: [
        {
          id: "staff-list",
          label: "Staff Directory",
          icon: UsersThree,
          action: () => handleNavigate("/staff"),
        },
        {
          id: "staff-new",
          label: "Add Staff Member",
          icon: UserPlus,
          action: () => handleNavigate("/staff"),
        },
      ],
    },
    {
      heading: "Engagement",
      items: [
        {
          id: "eng-timeline",
          label: "Health Timeline",
          icon: CalendarDays,
          action: () => handleNavigate("/engagement/timeline"),
        },
        {
          id: "eng-reminders",
          label: "Reminders",
          icon: Bell,
          action: () => handleNavigate("/engagement/reminders"),
        },
        {
          id: "eng-education",
          label: "Education",
          icon: BookOpen,
          action: () => handleNavigate("/engagement/education"),
        },
        {
          id: "eng-referrals",
          label: "Referrals",
          icon: ArrowRight,
          action: () => handleNavigate("/referrals"),
        },
      ],
    },
    {
      heading: "Compliance",
      items: [
        {
          id: "com-compliance",
          label: "Compliance Overview",
          icon: ShieldCheck,
          action: () => handleNavigate("/compliance"),
        },
        {
          id: "com-consents",
          label: "Consents",
          icon: FileText,
          action: () => handleNavigate("/compliance/consents"),
        },
        {
          id: "com-audit",
          label: "Audit Logs",
          icon: FileText,
          action: () => handleNavigate("/compliance/audit-logs"),
        },
      ],
    },
    {
      heading: "AI & Tools",
      items: [
        {
          id: "ai-insights",
          label: "AI Insights",
          icon: Brain,
          action: () => handleNavigate("/ai-insights"),
        },
        {
          id: "ai-assistant",
          label: "AI Assistant",
          icon: Sparkle,
          action: () => handleNavigate("/ai-assistant"),
        },
        {
          id: "ai-documents",
          label: "Documents",
          icon: FileText,
          action: () => handleNavigate("/documents"),
        },
        {
          id: "ai-api-docs",
          label: "API Docs",
          icon: Code,
          action: () => handleNavigate("/api-docs"),
        },
      ],
    },
  ];

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Command className="bg-card">
        <CommandInput
          placeholder="Type a command or search..."
          className="text-sm"
        />
        <CommandList>
          <CommandEmpty className="text-sm text-muted-foreground">
            No results found.
          </CommandEmpty>
          {groups.map((group, groupIndex) => (
            <div key={group.heading}>
              <CommandGroup
                heading={group.heading}
                className="text-sm"
              >
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <CommandItem
                      key={item.id}
                      onSelect={item.action}
                      className="cursor-pointer"
                    >
                      <Icon className="size-4 shrink-0 text-muted-foreground" />
                      <span className="flex-1">{item.label}</span>
                      {item.shortcut && (
                        <CommandShortcut>
                          <KbdGroup shortcut={item.shortcut} />
                        </CommandShortcut>
                      )}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
              {groupIndex < groups.length - 1 && <CommandSeparator />}
            </div>
          ))}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}

function KbdGroup({ shortcut }: { shortcut: string }) {
  const keys = shortcut.split(" ");
  return (
    <span className="flex items-center gap-1">
      {keys.map((key, i) => (
        <Kbd key={i} className="h-4 min-w-4 px-1 text-[0.6rem]">
          {key}
        </Kbd>
      ))}
    </span>
  );
}
