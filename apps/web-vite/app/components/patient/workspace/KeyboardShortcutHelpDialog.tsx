"use client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@khanect/ui";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}

const SHORTCUTS: Array<[string, string]> = [
  ["Cmd/Ctrl+K", "Open command palette"],
  ["g s", "Go to Summary tab"],
  ["g c", "Go to Clinical record tab"],
  ["g v", "Go to Vitals tab"],
  ["g n", "Go to Clinical Notes tab"],
  ["g o", "Go to Visits tab"],
  ["g b", "Go to Billing tab"],
  ["n", "New note"],
  ["v", "Record vitals"],
  ["Esc", "Close modal"],
  ["?", "Show this help"],
];

export function KeyboardShortcutHelpDialog({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
        </DialogHeader>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {SHORTCUTS.map(([key, desc]) => (
            <div key={key} className="contents">
              <dt>
                <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs font-mono">{key}</kbd>
              </dt>
              <dd className="text-muted-foreground">{desc}</dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
