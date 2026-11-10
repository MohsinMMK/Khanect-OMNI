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
  ArrowRightIcon,
  BedIcon,
  BellIcon,
  BookOpenIcon,
  BrainIcon,
  CalendarCheckIcon,
  CalendarDaysIcon,
  ChartColumnIcon,
  CodeIcon,
  CreditCardIcon,
  FileTextIcon,
  HouseIcon,
  IdCardLanyardIcon,
  type LucideProps,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react";
import type { ComponentType } from "react";
import { useCommandPalette } from "./CommandPaletteProvider";

interface CommandItemData {
  id: string;
  label: string;
  icon: ComponentType<LucideProps>;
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
          icon: HouseIcon,
          shortcut: "G D",
          action: () => handleNavigate("/dashboard"),
        },
        {
          id: "nav-patients",
          label: "Patients",
          icon: UsersIcon,
          shortcut: "G P",
          action: () => handleNavigate("/patients"),
        },
        {
          id: "nav-schedule",
          label: "Schedule",
          icon: CalendarCheckIcon,
          shortcut: "G C",
          action: () => handleNavigate("/schedule"),
        },
        {
          id: "nav-bed-board",
          label: "Bed Board",
          icon: BedIcon,
          action: () => handleNavigate("/facilities/beds"),
        },
        {
          id: "nav-staff",
          label: "Staff",
          icon: IdCardLanyardIcon,
          shortcut: "G S",
          action: () => handleNavigate("/staff"),
        },
        {
          id: "nav-billing",
          label: "Billing",
          icon: CreditCardIcon,
          shortcut: "G B",
          action: () => handleNavigate("/billing"),
        },
        {
          id: "nav-statistics",
          label: "Statistics",
          icon: ChartColumnIcon,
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
          icon: PlusIcon,
          action: () => handleNavigate("/patients/new"),
        },
        {
          id: "act-new-appointment",
          label: "New Appointment",
          icon: CalendarCheckIcon,
          action: () => handleNavigate("/schedule"),
        },
        {
          id: "act-search",
          label: "Focus Search",
          icon: SearchIcon,
          shortcut: "/",
          action: () => {
            setOpen(false);
            // Focus global search when implemented
          },
        },
        {
          id: "act-settings",
          label: "Settings",
          icon: SettingsIcon,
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
          icon: UsersIcon,
          action: () => handleNavigate("/patients"),
        },
        {
          id: "pat-new",
          label: "Add New Patient",
          icon: UserPlusIcon,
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
          icon: IdCardLanyardIcon,
          action: () => handleNavigate("/staff"),
        },
        {
          id: "staff-new",
          label: "Add Staff Member",
          icon: UserPlusIcon,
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
          icon: CalendarDaysIcon,
          action: () => handleNavigate("/engagement/timeline"),
        },
        {
          id: "eng-reminders",
          label: "Reminders",
          icon: BellIcon,
          action: () => handleNavigate("/engagement/reminders"),
        },
        {
          id: "eng-education",
          label: "Education",
          icon: BookOpenIcon,
          action: () => handleNavigate("/engagement/education"),
        },
        {
          id: "eng-referrals",
          label: "Referrals",
          icon: ArrowRightIcon,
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
          icon: ShieldCheckIcon,
          action: () => handleNavigate("/compliance"),
        },
        {
          id: "com-consents",
          label: "Consents",
          icon: FileTextIcon,
          action: () => handleNavigate("/compliance/consents"),
        },
        {
          id: "com-audit",
          label: "Audit Logs",
          icon: FileTextIcon,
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
          icon: BrainIcon,
          action: () => handleNavigate("/ai-insights"),
        },
        {
          id: "ai-assistant",
          label: "AI Assistant",
          icon: SparklesIcon,
          action: () => handleNavigate("/ai-assistant"),
        },
        {
          id: "ai-documents",
          label: "Documents",
          icon: FileTextIcon,
          action: () => handleNavigate("/documents"),
        },
        {
          id: "ai-api-docs",
          label: "API Docs",
          icon: CodeIcon,
          action: () => handleNavigate("/api-docs"),
        },
      ],
    },
  ];

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Command className="bg-card">
        <CommandInput placeholder="Type a command or search..." className="text-sm" />
        <CommandList>
          <CommandEmpty className="text-sm text-muted-foreground">No results found.</CommandEmpty>
          {groups.map((group, groupIndex) => (
            <div key={group.heading}>
              <CommandGroup heading={group.heading} className="text-sm">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <CommandItem key={item.id} onSelect={item.action} className="cursor-pointer">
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
