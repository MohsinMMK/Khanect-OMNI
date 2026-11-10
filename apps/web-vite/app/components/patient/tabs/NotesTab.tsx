"use client";

import { useId, useState } from "react";
import type {
  PatientRecordDetail,
  DataLayerRuntime,
  PatientClinicalNote,
} from "@khanect/data-layer";
import {
  Badge,
  Button,
  Card,
  CardPanel,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Input,
  Separator,
  Textarea,
  ToggleGroup,
  ToggleGroupItem,
  toastManager,
} from "@khanect/ui";
import { PlusIcon } from "lucide-react";
import { useUpdateClinicalNoteMutation } from "@khanect/data-layer";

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
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function NotesTab({ record, runtime, currentUserId, onNewNote }: NotesTabProps) {
  const [filter, setFilter] = useState<NoteFilter>("all");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const mutation = useUpdateClinicalNoteMutation(runtime, record.patient.id);
  const bodyIdPrefix = useId();

  const isOwnRecent = (note: PatientClinicalNote) =>
    note.authorId != null &&
    currentUserId != null &&
    note.authorId === currentUserId &&
    Date.now() - new Date(note.recordedAt).getTime() < 24 * 60 * 60 * 1000;

  const isOwnAged = (note: PatientClinicalNote) =>
    note.authorId != null &&
    currentUserId != null &&
    note.authorId === currentUserId &&
    Date.now() - new Date(note.recordedAt).getTime() >= 24 * 60 * 60 * 1000;

  const notes = record.clinicalNotes.filter((n) => filter === "all" || n.noteType === filter);

  /** A filter is always set: pressing the active one again keeps it. */
  function changeFilter(pressed: string[]) {
    const next = pressed.at(-1);
    if (next) setFilter(next as NoteFilter);
  }

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function startEdit(note: PatientClinicalNote) {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditBody(note.body);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditTitle("");
    setEditBody("");
  }

  function saveEdit(note: PatientClinicalNote) {
    mutation.mutate(
      {
        id: note.id,
        patientId: record.patient.id,
        title: editTitle.trim(),
        body: editBody.trim(),
      },
      {
        onSuccess: () => {
          toastManager.add({ type: "success", title: "Note updated" });
          cancelEdit();
        },
        onError: (err: Error) => {
          console.error("Clinical note update failed", err);
          toastManager.add({ type: "error", title: "Couldn't update the note. Try again." });
        },
      },
    );
  }

  return (
    <div className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          aria-label="Note type"
          variant="outline"
          size="sm"
          className="flex-wrap"
          value={[filter]}
          onValueChange={changeFilter}
        >
          {FILTERS.map((f) => (
            <ToggleGroupItem key={f.value} value={f.value}>
              {f.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Button onClick={onNewNote} size="sm">
          <PlusIcon data-icon="inline-start" />
          New note
        </Button>
      </div>

      {notes.length === 0 ? (
        <Card>
          <CardPanel>
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No notes</EmptyTitle>
                <EmptyDescription>Add a clinical note to document this encounter.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </CardPanel>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {notes.map((note) => {
            const isExpanded = expanded.has(note.id);
            const isEditing = editingId === note.id;
            const bodyId = `${bodyIdPrefix}-${note.id}`;
            const byline = `${note.authorName ?? "Unknown"} · ${fmtDate(note.recordedAt)}`;
            return (
              <Card key={note.id}>
                <CardPanel className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    {isEditing ? (
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <Input
                          aria-label="Note title"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          placeholder="Note title"
                        />
                        <p className="text-xs text-muted-foreground">{byline}</p>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        className="-m-2 h-auto min-w-0 sm:h-auto flex-1 flex-col items-start gap-0.5 whitespace-normal p-2 text-left"
                        aria-expanded={isExpanded}
                        aria-controls={isExpanded ? bodyId : undefined}
                        onClick={() => toggle(note.id)}
                      >
                        <span className="w-full truncate text-sm font-semibold">{note.title}</span>
                        <span className="text-xs font-normal text-muted-foreground">{byline}</span>
                      </Button>
                    )}
                    <div className="flex shrink-0 items-center gap-2">
                      {isEditing ? (
                        <>
                          <Button size="xs" variant="outline" onClick={cancelEdit}>
                            Cancel
                          </Button>
                          <Button
                            size="xs"
                            onClick={() => saveEdit(note)}
                            disabled={mutation.isPending || !editTitle.trim() || !editBody.trim()}
                          >
                            {mutation.isPending ? "Saving…" : "Save"}
                          </Button>
                        </>
                      ) : (
                        <>
                          {isOwnRecent(note) ? (
                            <Button size="xs" variant="ghost" onClick={() => startEdit(note)}>
                              Edit
                            </Button>
                          ) : null}
                          {isOwnAged(note) ? (
                            <Button
                              size="xs"
                              variant="ghost"
                              disabled
                              title="Append addendum (coming soon)"
                            >
                              Append addendum
                            </Button>
                          ) : null}
                          <Badge variant="outline" className="capitalize">
                            {note.noteType}
                          </Badge>
                        </>
                      )}
                    </div>
                  </div>
                  {isEditing ? (
                    <Textarea
                      aria-label="Note body"
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      rows={6}
                      placeholder="Note body"
                    />
                  ) : isExpanded ? (
                    <>
                      <Separator />
                      <p id={bodyId} className="whitespace-pre-wrap text-sm text-muted-foreground">
                        {note.body}
                      </p>
                    </>
                  ) : null}
                </CardPanel>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
