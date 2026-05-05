"use client";

import { useState } from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Card,
  CardContent,
  Textarea,
} from "@khanect/ui";
import { PaperPlaneRight, Trash } from "@/components/icons/phosphor";
import { cn } from "@/lib/utils";

interface ClinicalNote {
  id: string;
  authorName: string;
  authorInitials: string;
  avatarUrl?: string;
  timestamp: string;
  content: string;
  deleted: boolean;
  deletedAt?: string;
}

const INITIAL_NOTES: ClinicalNote[] = [
  {
    id: "note-1",
    authorName: "Dr. Priya Sharma",
    authorInitials: "PS",
    timestamp: "2024-05-05T09:30:00Z",
    content:
      "Patient reported improved sleep quality after adjusting medication dosage. BP readings stable at 128/82. Recommended continuing current regimen and follow-up in two weeks.",
    deleted: false,
  },
  {
    id: "note-2",
    authorName: "Dr. Arun Patel",
    authorInitials: "AP",
    timestamp: "2024-05-03T14:15:00Z",
    content:
      "Post-operative check-up. Wound healing well, no signs of infection. Sutures removed. Patient cleared for light physical activity. Prescribed analgesics for residual discomfort.",
    deleted: false,
  },
  {
    id: "note-3",
    authorName: "Nurse Kavita Rao",
    authorInitials: "KR",
    timestamp: "2024-04-28T08:45:00Z",
    content:
      "Morning vitals recorded: Temp 98.6F, HR 72, RR 16, SpO2 98%. Patient ambulated independently with no dizziness. Appetite improved, finished breakfast.",
    deleted: true,
    deletedAt: "2024-04-28T10:00:00Z",
  },
  {
    id: "note-4",
    authorName: "Dr. Priya Sharma",
    authorInitials: "PS",
    timestamp: "2024-04-25T11:00:00Z",
    content:
      "Discussed lifestyle modifications for diabetes management. HbA1c down to 6.8% from 7.4%. Patient compliant with diet and exercise plan. Renewed metformin prescription.",
    deleted: false,
  },
  {
    id: "note-5",
    authorName: "Dr. Vikram Mehta",
    authorInitials: "VM",
    timestamp: "2024-04-20T16:30:00Z",
    content:
      "Cardiology consultation. ECG shows normal sinus rhythm. Echocardiogram within normal limits. No evidence of valvular dysfunction. Continue current cardiac medications.",
    deleted: false,
  },
  {
    id: "note-6",
    authorName: "Nurse Ananya Desai",
    authorInitials: "AD",
    timestamp: "2024-04-18T07:20:00Z",
    content:
      "Overnight observation unremarkable. Patient slept 6 hours with one brief awakening. Pain score 2/10. Administered morning meds without issue.",
    deleted: false,
  },
  {
    id: "note-7",
    authorName: "Dr. Arun Patel",
    authorInitials: "AP",
    timestamp: "2024-04-15T13:45:00Z",
    content:
      "Initial assessment for knee arthroscopy. Patient counseled on procedure risks and benefits. Consent obtained. Pre-op labs ordered. Scheduled for OR on April 22.",
    deleted: true,
    deletedAt: "2024-04-16T09:00:00Z",
  },
];

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ClinicalNotesTab() {
  const [notes, setNotes] = useState<ClinicalNote[]>(INITIAL_NOTES);
  const [newNoteContent, setNewNoteContent] = useState("");

  function handleAddNote() {
    const content = newNoteContent.trim();
    if (!content) return;
    const note: ClinicalNote = {
      id: crypto.randomUUID(),
      authorName: "Dr. Current User",
      authorInitials: "CU",
      timestamp: new Date().toISOString(),
      content,
      deleted: false,
    };
    setNotes((prev) => [note, ...prev]);
    setNewNoteContent("");
  }

  function handleDelete(id: string) {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, deleted: true, deletedAt: new Date().toISOString() }
          : n,
      ),
    );
  }

  const sortedNotes = [...notes].sort(
    (a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );

  return (
    <div className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      {/* Add Note Form */}
      <Card>
        <CardContent className="p-4 flex flex-col gap-3">
          <Textarea
            placeholder="Write a clinical note..."
            value={newNoteContent}
            onChange={(e) => setNewNoteContent(e.target.value)}
            className="min-h-[100px]"
          />
          <div className="flex justify-end">
            <Button
              onClick={handleAddNote}
              disabled={!newNoteContent.trim()}
              className="gap-1.5"
            >
              <PaperPlaneRight className="size-4" />
              Add Note
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notes List */}
      <div className="flex flex-col gap-3">
        {sortedNotes.map((note) => (
          <Card
            key={note.id}
            className={cn(
              "border",
              note.deleted && "opacity-60 bg-muted/30",
            )}
          >
            <CardContent className="p-4 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar size="sm">
                    {note.avatarUrl ? (
                      <AvatarImage
                        src={note.avatarUrl}
                        alt={note.authorName}
                      />
                    ) : null}
                    <AvatarFallback>{note.authorInitials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">{note.authorName}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatTimestamp(note.timestamp)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {note.deleted ? (
                    <Badge variant="secondary" className="text-xs">
                      Deleted
                    </Badge>
                  ) : (
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => handleDelete(note.id)}
                      className="gap-1 text-muted-foreground hover:text-destructive"
                    >
                      <Trash className="size-3.5" />
                      Delete
                    </Button>
                  )}
                </div>
              </div>
              <p
                className={cn(
                  "text-sm leading-relaxed",
                  note.deleted && "text-muted-foreground line-through",
                )}
              >
                {note.content}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
