import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@khanect/ui";
import { Kbd, KbdGroup } from "@khanect/ui/components/kbd";
import { Input } from "@khanect/ui";
import { Keyboard, MagnifyingGlass } from "@/components/icons/phosphor";
import { cn } from "@khanect/ui/lib/utils";

export interface ShortcutItem {
  keys: string;
  description: string;
}

export interface ShortcutGroup {
  name: string;
  items: ShortcutItem[];
}

export const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    name: "Navigation",
    items: [
      { keys: "g p", description: "Go to Patients" },
      { keys: "g s", description: "Go to Staff" },
      { keys: "g b", description: "Go to Billing" },
      { keys: "g d", description: "Go to Dashboard" },
      { keys: "g c", description: "Go to Schedule" },
    ],
  },
  {
    name: "Actions",
    items: [
      { keys: "⌘K", description: "Command Palette" },
      { keys: "?", description: "Shortcuts" },
      { keys: "/", description: "Focus search" },
      { keys: "Esc", description: "Close" },
    ],
  },
  {
    name: "Dashboard",
    items: [{ keys: "e", description: "Toggle edit mode" }],
  },
];

function ShortcutKeys({ keys }: { keys: string }) {
  const parts = keys.split(" ");
  return (
    <KbdGroup className="gap-1">
      {parts.map((part, i) => (
        <Kbd key={i} className="h-5 min-w-5 px-1 text-xs">
          {part}
        </Kbd>
      ))}
    </KbdGroup>
  );
}

interface ShortcutsHelpProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShortcutsHelp({ open, onOpenChange }: ShortcutsHelpProps) {
  const [query, setQuery] = useState("");

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SHORTCUT_GROUPS;

    return SHORTCUT_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          item.keys.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q),
      ),
    })).filter((group) => group.items.length > 0);
  }, [query]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("sm:max-w-lg gap-6")}>
        <DialogHeader className="gap-2">
          <div className="flex items-center gap-2">
            <Keyboard className="size-5 text-muted-foreground" />
            <DialogTitle>Keyboard Shortcuts</DialogTitle>
          </div>
          <DialogDescription>
            Press{" "}
            <Kbd className="h-4 min-w-4 px-1 text-[0.6rem]">?</Kbd> to
            toggle this overlay from anywhere.
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <MagnifyingGlass className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            type="text"
            placeholder="Search shortcuts..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex flex-col gap-5 max-h-[60vh] overflow-y-auto pr-1">
          {filteredGroups.map((group) => (
            <div key={group.name} className="flex flex-col gap-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {group.name}
              </h3>
              <div className="flex flex-col gap-1.5">
                {group.items.map((item) => (
                  <div
                    key={item.keys}
                    className="flex items-center justify-between gap-4 py-1"
                  >
                    <span className="text-sm text-foreground">
                      {item.description}
                    </span>
                    <ShortcutKeys keys={item.keys} />
                  </div>
                ))}
              </div>
            </div>
          ))}
          {filteredGroups.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No shortcuts match your search.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
