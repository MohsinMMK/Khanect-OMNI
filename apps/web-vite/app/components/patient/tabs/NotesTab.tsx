"use client";

import { useState } from "react";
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
  Textarea,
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
          toastManager.add({ type: "error", title: err.message || "Failed to update note" });
        },
      },
    );
  }

  return (
    <div className="gap-y-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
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
          <PlusIcon data-icon="inline-start" />
          New note
        </Button>
      </div>

      {notes.length === 0 ? (
        <Card>
          <CardPanel className="py-10">
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No notes</EmptyTitle>
              </EmptyHeader>
              <EmptyDescription>Add a clinical note to document this encounter.</EmptyDescription>
            </Empty>
          </CardPanel>
        </Card>
      ) : (
        <div className="gap-y-3">
          {notes.map((note) => {
            const isExpanded = expanded.has(note.id);
            const isEditing = editingId === note.id;
            return (
              <Card
                key={note.id}
                className="cursor-pointer transition-colors hover:bg-muted/30"
                onClick={() => !isEditing && toggle(note.id)}
              >
                <CardPanel className="p-4 gap-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      {isEditing ? (
                        <div className="gap-y-2" onClick={(e) => e.stopPropagation()}>
                          <Input
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="text-sm"
                            placeholder="Note title"
                          />
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {note.authorName ?? "Unknown"} · {fmtDate(note.recordedAt)}
                          </p>
                        </div>
                      ) : (
                        <>
                          <p className="font-semibold text-sm text-muted-foreground">{note.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {note.authorName ?? "Unknown"} · {fmtDate(note.recordedAt)}
                          </p>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isEditing ? (
                        <div
                          className="flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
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
                        </div>
                      ) : (
                        <>
                          {isOwnRecent(note) ? (
                            <Button
                              size="xs"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                startEdit(note);
                              }}
                            >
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
                          <Badge variant="outline" className="text-xs capitalize">
                            {note.noteType}
                          </Badge>
                        </>
                      )}
                    </div>
                  </div>
                  {(isExpanded || isEditing) &&
                    (isEditing ? (
                      <div onClick={(e) => e.stopPropagation()}>
                        <Textarea
                          value={editBody}
                          onChange={(e) => setEditBody(e.target.value)}
                          rows={6}
                          className="text-sm"
                          placeholder="Note body"
                        />
                      </div>
                    ) : (
                      <pre className="whitespace-pre-wrap text-sm font-sans leading-relaxed text-muted-foreground border-t pt-3 mt-2">
                        {note.body}
                      </pre>
                    ))}
                </CardPanel>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
