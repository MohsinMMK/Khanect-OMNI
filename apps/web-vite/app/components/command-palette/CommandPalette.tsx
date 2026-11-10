"use client";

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
import { ArrowDownIcon, ArrowUpIcon, CornerDownLeftIcon, type LucideProps } from "lucide-react";
import { Fragment, useMemo, useState, type ComponentType } from "react";
import { useShellCommandPalette } from "./CommandPaletteProvider";

/** One selectable row in a {@link CommandMenuDialog}. */
export interface CommandMenuItem {
  /** Unique within its group; used as the React key. */
  value: string;
  /** Visible text; the primary search target. */
  label: string;
  /** Secondary text rendered after the label (e.g. a diagnosis code); also searchable. */
  meta?: string;
  /** Extra search terms that are not displayed. */
  keywords?: readonly string[];
  icon?: ComponentType<LucideProps>;
  /** Space-separated key sequence, e.g. "G D"; also searchable. */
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

interface CommandPaletteProps {
  groups: CommandMenuGroup[];
  placeholder?: string;
}

/**
 * The shell's command palette. Rendered once per shell (by AppSidebar, from the
 * persona's sidebar config); opened by Cmd/Ctrl+K and the sidebar Search button
 * through CommandPaletteProvider, unless an override surface has taken over.
 */
export function CommandPalette({ groups, placeholder }: CommandPaletteProps) {
  const { open, setOpen } = useShellCommandPalette();
  return (
    <CommandMenuDialog open={open} onOpenChange={setOpen} groups={groups} placeholder={placeholder} />
  );
}

interface CommandMenuDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: CommandMenuGroup[];
  placeholder?: string;
  /** Accessible name of the dialog. */
  label?: string;
}

/**
 * Items-driven coss Command palette in a dialog. Typing ranks items with
 * {@link rankCommandGroups} (cmdk-style: every word matches in order, best
 * match first) and drops groups with no matches; Enter runs the highlighted item.
 */
export function CommandMenuDialog({
  open,
  onOpenChange,
  groups,
  placeholder = "Type a command or search...",
  label = "Command palette",
}: CommandMenuDialogProps) {
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandDialogPopup aria-label={label}>
        <CommandMenu groups={groups} placeholder={placeholder} />
      </CommandDialogPopup>
    </CommandDialog>
  );
}

/** Lives inside the popup so the query resets every time the dialog opens. */
function CommandMenu({ groups, placeholder }: { groups: CommandMenuGroup[]; placeholder: string }) {
  const [query, setQuery] = useState("");
  const filteredGroups = useMemo(() => rankCommandGroups(groups, query), [groups, query]);
  const lastGroupValue = filteredGroups.at(-1)?.value;

  return (
    <Command items={groups} filteredItems={filteredGroups} value={query} onValueChange={setQuery}>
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
                        {Icon && <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />}
                        <span className="flex-1">{item.label}</span>
                        {item.meta && <span className="text-xs text-muted-foreground">{item.meta}</span>}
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
              {group.value !== lastGroupValue && <CommandSeparator />}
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

// ── Search ────────────────────────────────────────────────────────────────
//
// Parity with cmdk's default command-score filter, which the palettes used
// before the move to Base UI Autocomplete (whose default is a plain substring
// test in declared order): characters may skip ("pt" → Patients), several words
// may each match ("rec vit" → Record vitals), and the best match is ranked
// first so Enter runs it. Case, accents and punctuation are ignored.

/** Weight of a match found only in meta/keywords/shortcut rather than the label. */
const SECONDARY_WEIGHT = 0.8;

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const isWordStart = (text: string, index: number) => index === 0 || text[index - 1] === " ";

/**
 * Scores one query token against normalized text: 0 = no match.
 * Contiguous matches (1 at the start, 0.9 at a word start, 0.7 mid-word) beat
 * in-order subsequence matches (0.1–0.5, more for characters that land on word
 * starts or continue the previous character).
 */
function scoreToken(token: string, text: string): number {
  const index = text.indexOf(token);
  if (index === 0) return 1;
  if (index > 0) {
    // Prefer any word-start occurrence over the first mid-word one.
    for (let i = index; i !== -1; i = text.indexOf(token, i + 1)) {
      if (isWordStart(text, i)) return 0.9;
    }
    return 0.7;
  }

  let cursor = 0;
  let previous = -2;
  let strong = 0;
  for (const char of token) {
    const found = text.indexOf(char, cursor);
    if (found === -1) return 0;
    if (found === previous + 1 || isWordStart(text, found)) strong += 1;
    previous = found;
    cursor = found + 1;
  }
  return 0.1 + (0.4 * strong) / token.length;
}

function scoreItem(item: CommandMenuItem, tokens: readonly string[]): number {
  const label = normalize(item.label);
  const secondary = normalize([item.meta, ...(item.keywords ?? []), item.shortcut].join(" "));
  let score = 1;
  for (const token of tokens) {
    const tokenScore = Math.max(scoreToken(token, label), SECONDARY_WEIGHT * scoreToken(token, secondary));
    if (tokenScore === 0) return 0;
    score *= tokenScore;
  }
  return score;
}

/**
 * Filters and ranks command groups for `query`. Items need every query word to
 * match; within a group they are sorted best-first, and groups are sorted by
 * their best item (both stable, so ties keep declared order). Groups without a
 * match are dropped. A blank query returns `groups` unchanged.
 */
export function rankCommandGroups(groups: CommandMenuGroup[], query: string): CommandMenuGroup[] {
  const tokens = normalize(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return groups;

  return groups
    .map((group) => {
      const items = group.items
        .map((item) => ({ item, score: scoreItem(item, tokens) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score);
      return { group: { ...group, items: items.map((entry) => entry.item) }, best: items[0]?.score ?? 0 };
    })
    .filter((entry) => entry.best > 0)
    .sort((a, b) => b.best - a.best)
    .map((entry) => entry.group);
}
