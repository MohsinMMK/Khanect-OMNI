"use client";

import { useNavigate } from "@tanstack/react-router";
import {
  Command,
  CommandCollection,
  CommandDialog,
  CommandDialogPopup,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  CommandSeparator,
  CommandShortcut,
  Kbd,
  KbdGroup,
} from "@khanect/ui";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  BedIcon,
  BellIcon,
  BookOpenIcon,
  BrainIcon,
  CalendarCheckIcon,
  CalendarDaysIcon,
  ChartColumnIcon,
  CodeIcon,
  CornerDownLeftIcon,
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
import { Fragment, type ComponentType } from "react";
import { useCommandPalette } from "./CommandPaletteProvider";

export function CommandPalette() {
  const { open, setOpen } = useCommandPalette();
  const navigate = useNavigate();

  const handleNavigate = (to: string) => {
    navigate({ to });
    setOpen(false);
  };

  const groups: CommandMenuGroup[] = [
    {
      value: "Navigate",
      label: "Navigate",
      items: [
        {
          value: "nav-dashboard",
          label: "Dashboard",
          icon: HouseIcon,
          shortcut: "G D",
          onSelect: () => handleNavigate("/dashboard"),
        },
        {
          value: "nav-patients",
          label: "Patients",
          icon: UsersIcon,
          shortcut: "G P",
          onSelect: () => handleNavigate("/patients"),
        },
        {
          value: "nav-schedule",
          label: "Schedule",
          icon: CalendarCheckIcon,
          shortcut: "G C",
          onSelect: () => handleNavigate("/schedule"),
        },
        {
          value: "nav-bed-board",
          label: "Bed Board",
          icon: BedIcon,
          onSelect: () => handleNavigate("/facilities/beds"),
        },
        {
          value: "nav-staff",
          label: "Staff",
          icon: IdCardLanyardIcon,
          shortcut: "G S",
          onSelect: () => handleNavigate("/staff"),
        },
        {
          value: "nav-billing",
          label: "Billing",
          icon: CreditCardIcon,
          shortcut: "G B",
          onSelect: () => handleNavigate("/billing"),
        },
        {
          value: "nav-statistics",
          label: "Statistics",
          icon: ChartColumnIcon,
          onSelect: () => handleNavigate("/statistics"),
        },
      ],
    },
    {
      value: "Actions",
      label: "Actions",
      items: [
        {
          value: "act-new-patient",
          label: "New Patient",
          icon: PlusIcon,
          onSelect: () => handleNavigate("/patients/new"),
        },
        {
          value: "act-new-appointment",
          label: "New Appointment",
          icon: CalendarCheckIcon,
          onSelect: () => handleNavigate("/schedule"),
        },
        {
          value: "act-search",
          label: "Focus Search",
          icon: SearchIcon,
          shortcut: "/",
          onSelect: () => {
            setOpen(false);
            // Focus global search when implemented
          },
        },
        {
          value: "act-settings",
          label: "Settings",
          icon: SettingsIcon,
          onSelect: () => handleNavigate("/settings"),
        },
      ],
    },
    {
      value: "Patients",
      label: "Patients",
      items: [
        {
          value: "pat-list",
          label: "Patient List",
          icon: UsersIcon,
          onSelect: () => handleNavigate("/patients"),
        },
        {
          value: "pat-new",
          label: "Add New Patient",
          icon: UserPlusIcon,
          onSelect: () => handleNavigate("/patients/new"),
        },
      ],
    },
    {
      value: "Staff",
      label: "Staff",
      items: [
        {
          value: "staff-list",
          label: "Staff Directory",
          icon: IdCardLanyardIcon,
          onSelect: () => handleNavigate("/staff"),
        },
        {
          value: "staff-new",
          label: "Add Staff Member",
          icon: UserPlusIcon,
          onSelect: () => handleNavigate("/staff"),
        },
      ],
    },
    {
      value: "Engagement",
      label: "Engagement",
      items: [
        {
          value: "eng-timeline",
          label: "Health Timeline",
          icon: CalendarDaysIcon,
          onSelect: () => handleNavigate("/engagement/timeline"),
        },
        {
          value: "eng-reminders",
          label: "Reminders",
          icon: BellIcon,
          onSelect: () => handleNavigate("/engagement/reminders"),
        },
        {
          value: "eng-education",
          label: "Education",
          icon: BookOpenIcon,
          onSelect: () => handleNavigate("/engagement/education"),
        },
        {
          value: "eng-referrals",
          label: "Referrals",
          icon: ArrowRightIcon,
          onSelect: () => handleNavigate("/referrals"),
        },
      ],
    },
    {
      value: "Compliance",
      label: "Compliance",
      items: [
        {
          value: "com-compliance",
          label: "Compliance Overview",
          icon: ShieldCheckIcon,
          onSelect: () => handleNavigate("/compliance"),
        },
        {
          value: "com-consents",
          label: "Consents",
          icon: FileTextIcon,
          onSelect: () => handleNavigate("/compliance/consents"),
        },
        {
          value: "com-audit",
          label: "Audit Logs",
          icon: FileTextIcon,
          onSelect: () => handleNavigate("/compliance/audit-logs"),
        },
      ],
    },
    {
      value: "AI & Tools",
      label: "AI & Tools",
      items: [
        {
          value: "ai-insights",
          label: "AI Insights",
          icon: BrainIcon,
          onSelect: () => handleNavigate("/ai-insights"),
        },
        {
          value: "ai-assistant",
          label: "AI Assistant",
          icon: SparklesIcon,
          onSelect: () => handleNavigate("/ai-assistant"),
        },
        {
          value: "ai-documents",
          label: "Documents",
          icon: FileTextIcon,
          onSelect: () => handleNavigate("/documents"),
        },
        {
          value: "ai-api-docs",
          label: "API Docs",
          icon: CodeIcon,
          onSelect: () => handleNavigate("/api-docs"),
        },
      ],
    },
  ];

  return <CommandMenuDialog open={open} onOpenChange={setOpen} groups={groups} />;
}

/** One selectable row in a {@link CommandMenuDialog}. */
export interface CommandMenuItem {
  /** Unique within its group; used as the React key and the Base UI item value. */
  value: string;
  /** Visible text; also what the input filters against. */
  label: string;
  icon?: ComponentType<LucideProps>;
  /** Space-separated key sequence, e.g. "G D". */
  shortcut?: string;
  onSelect: () => void;
}

/** A labelled section of a {@link CommandMenuDialog}. An empty label renders no heading. */
export interface CommandMenuGroup {
  /** Unique across groups; used as the React key. */
  value: string;
  label?: string;
  items: CommandMenuItem[];
}

interface CommandMenuDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: CommandMenuGroup[];
  placeholder?: string;
}

/**
 * Items-driven coss Command palette in a dialog. Base UI Autocomplete filters
 * on each item's `label` and drops groups with no matches; Enter on the
 * highlighted item fires its `onClick`.
 */
export function CommandMenuDialog({
  open,
  onOpenChange,
  groups,
  placeholder = "Type a command or search...",
}: CommandMenuDialogProps) {
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandDialogPopup aria-label="Command palette">
        <Command items={groups}>
          <CommandInput placeholder={placeholder} />
          <CommandPanel>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandList>
              {(group: CommandMenuGroup) => (
                <Fragment key={group.value}>
                  <CommandGroup items={group.items}>
                    {group.label && <CommandGroupLabel>{group.label}</CommandGroupLabel>}
                    <CommandCollection>
                      {(item: CommandMenuItem) => {
                        const Icon = item.icon;
                        return (
                          <CommandItem key={item.value} value={item} onClick={item.onSelect} className="gap-2">
                            {Icon && <Icon className="size-4 shrink-0 text-muted-foreground" />}
                            <span className="flex-1">{item.label}</span>
                            {item.shortcut && (
                              <CommandShortcut>
                                <ShortcutKeys shortcut={item.shortcut} />
                              </CommandShortcut>
                            )}
                          </CommandItem>
                        );
                      }}
                    </CommandCollection>
                  </CommandGroup>
                  <CommandSeparator />
                </Fragment>
              )}
            </CommandList>
          </CommandPanel>
          <CommandFooter>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-2">
                <KbdGroup>
                  <Kbd>
                    <ArrowUpIcon />
                  </Kbd>
                  <Kbd>
                    <ArrowDownIcon />
                  </Kbd>
                </KbdGroup>
                Navigate
              </span>
              <span className="flex items-center gap-2">
                <Kbd>
                  <CornerDownLeftIcon />
                </Kbd>
                Open
              </span>
            </div>
            <span className="flex items-center gap-2">
              <Kbd>Esc</Kbd>
              Close
            </span>
          </CommandFooter>
        </Command>
      </CommandDialogPopup>
    </CommandDialog>
  );
}

function ShortcutKeys({ shortcut }: { shortcut: string }) {
  return (
    <KbdGroup>
      {shortcut.split(" ").map((key, i) => (
        <Kbd key={i}>{key}</Kbd>
      ))}
    </KbdGroup>
  );
}
