import { useState, useMemo } from "react";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@khanect/ui";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Kbd,
  KbdGroup,
} from "@khanect/ui";
import { KeyboardIcon, SearchIcon } from "lucide-react";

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
    name: "Actions",
    items: [
      { keys: "⌘K", description: "Command Palette" },
      { keys: "?", description: "Shortcuts" },
      { keys: "Esc", description: "Close dialogs" },
    ],
  },
];

// TODO(v0.8): Add navigation shortcuts (g p, g s, g b, g d, g c)
// Implement in AppShell.tsx global keydown listener when ready

function ShortcutKeys({ keys }: { keys: string }) {
  const parts = keys.split(" ");
  return (
    <KbdGroup>
      {parts.map((part, i) => (
        <Kbd key={i}>{part}</Kbd>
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
        (item) => item.keys.toLowerCase().includes(q) || item.description.toLowerCase().includes(q),
      ),
    })).filter((group) => group.items.length > 0);
  }, [query]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <KeyboardIcon aria-hidden="true" className="size-5 text-muted-foreground" />
            <DialogTitle>Keyboard Shortcuts</DialogTitle>
          </div>
          <DialogDescription>
            Press <Kbd>?</Kbd> to toggle this overlay from anywhere.
          </DialogDescription>
        </DialogHeader>

        <DialogPanel className="flex flex-col gap-6">
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              type="text"
              placeholder="Search shortcuts..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </InputGroup>

          <div className="flex flex-col gap-5">
            {filteredGroups.map((group) => (
              <div key={group.name} className="flex flex-col gap-2">
                <h3 className="text-xs font-medium text-muted-foreground">
                  {group.name}
                </h3>
                <div className="flex flex-col gap-1.5">
                  {group.items.map((item) => (
                    <div key={item.keys} className="flex items-center justify-between gap-4 py-1">
                      <span className="text-sm text-foreground">{item.description}</span>
                      <ShortcutKeys keys={item.keys} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {filteredGroups.length === 0 && (
              <Empty className="py-4 md:py-4">
                <EmptyHeader>
                  <EmptyDescription>No shortcuts match your search.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </div>
        </DialogPanel>
      </DialogPopup>
    </Dialog>
  );
}
