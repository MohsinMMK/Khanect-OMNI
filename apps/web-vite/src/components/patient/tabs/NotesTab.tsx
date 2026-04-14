"use client";

import { useState } from "react";
import type { PatientRecordDetail, DataLayerRuntime, PatientClinicalNote } from "@khanect/data-layer";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@khanect/ui";
import { Plus } from "@phosphor-icons/react";

interface NotesTabProps {
  record: PatientRecordDetail;
  runtime: DataLayerRuntime;
  currentUserId?: string | null;
  onNewNote: () => void;
}

type NoteFilter = "all" | "progress" | "assessment" | "plan" | "consult";

const FILTERS: { label: string; value: NoteFilter }[] = [
  { label: "All", value: "all" },
  { label: "Progress", value: "progress" },
  { label: "Assessment", value: "assessment" },
  { label: "Plan", value: "plan" },
  { label: "Consult", value: "consult" },
];

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

export function NotesTab({ record, currentUserId, onNewNote }: NotesTabProps) {
  const [filter, setFilter] = useState<NoteFilter>("all");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const isOwnRecent = (note: PatientClinicalNote) =>
    note.authorId != null &&
    currentUserId != null &&
    note.authorId === currentUserId &&
    (Date.now() - new Date(note.recordedAt).getTime()) < 24 * 60 * 60 * 1000;

  const isOwnAged = (note: PatientClinicalNote) =>
    note.authorId != null &&
    currentUserId != null &&
    note.authorId === currentUserId &&
    (Date.now() - new Date(note.recordedAt).getTime()) >= 24 * 60 * 60 * 1000;

  const notes = record.clinicalNotes.filter(
    (n) => filter === "all" || n.noteType === filter,
  );

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  return (
    <div className="space-y-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {FILTERS.map((f) => (
            <Button
              key={f.value}
              variant={filter === f.value ? "default" : "outline"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </Button>
          ))}
        </div>
        <Button onClick={onNewNote} size="sm" className="gap-1.5">
          <Plus className="size-4" />
          New note
        </Button>
      </div>

      {notes.length === 0 ? (
        <Card>
          <CardContent className="py-10">
            <Empty>
              <EmptyHeader><EmptyTitle>No notes</EmptyTitle></EmptyHeader>
              <EmptyDescription>Add a clinical note to document this encounter.</EmptyDescription>
            </Empty>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {notes.map((note) => {
            const isExpanded = expanded.has(note.id);
            return (
              <Card
                key={note.id}
                className="cursor-pointer transition-colors hover:bg-muted/30"
                onClick={() => toggle(note.id)}
              >
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm">{note.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {note.authorName ?? "Unknown"} · {fmtDate(note.recordedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {/* Phase 02 surfaces the affordance only; edit endpoint to follow. */}
                      {isOwnRecent(note) ? (
                        <Button size="xs" variant="ghost" disabled title="Note editing arrives in a follow-up phase">Edit</Button>
                      ) : null}
                      {isOwnAged(note) ? (
                        <Button size="xs" variant="ghost" disabled title="Append addendum (coming soon)">Append addendum</Button>
                      ) : null}
                      <Badge variant="outline" className="text-xs capitalize">
                        {note.noteType}
                      </Badge>
                    </div>
                  </div>
                  {isExpanded && (
                    <pre className="whitespace-pre-wrap text-sm font-sans leading-relaxed text-muted-foreground border-t pt-3 mt-2">
                      {note.body}
                    </pre>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
