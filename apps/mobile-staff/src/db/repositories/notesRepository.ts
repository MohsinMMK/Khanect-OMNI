import type { PatientClinicalNote } from '@khanect/data-layer';
import { getStaffDatabase } from '../database';
import { ClinicalNoteModel } from '../models';
import { asString, RawRecord, toTimestamp, registerRepositoryCache } from './utils';

function parseNote(raw: RawRecord): PatientClinicalNote | null {
  const id = asString(raw.id);
  const content = asString(raw.content);
  const recordedAt = asString(raw.created_at_iso);

  if (!id || !content || !recordedAt) {
    return null;
  }

  return {
    id,
    recordedAt,
    authorName: asString(raw.authored_by) ?? null,
    authorId: null,
    noteType: asString(raw.note_type) ?? 'progress',
    title: content.slice(0, 200),
    body: content,
  };
}

function writeNoteRaw(raw: RawRecord, note: PatientClinicalNote): void {
  raw.id = note.id;
  raw.note_type = note.noteType;
  raw.content = note.body;
  raw.authored_by = note.authorName ?? null;
  raw.edited_at = note.recordedAt;
  raw.created_at_iso = note.recordedAt;
}

const noteCache = new Map<string, PatientClinicalNote>();
let hydrated = false;
registerRepositoryCache(() => {
  noteCache.clear();
  hydrated = false;
});

async function hydrateCache(): Promise<void> {
  if (hydrated) {
    return;
  }
  hydrated = true;

  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const records = await database.get<ClinicalNoteModel>('clinical_notes').query().fetch();
    for (const record of records) {
      const note = parseNote(record._raw as RawRecord);
      if (note) {
        noteCache.set(note.id, note);
      }
    }
  } catch (error) {
    console.log('Unable to hydrate notes cache from WatermelonDB.', error);
  }
}

async function persistNotes(notes: PatientClinicalNote[]): Promise<void> {
  if (notes.length === 0) {
    return;
  }

  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const collection = database.get<ClinicalNoteModel>('clinical_notes');
    await database.write(async () => {
      for (const note of notes) {
        let record: ClinicalNoteModel | null = null;
        try {
          record = await collection.find(note.id);
        } catch {
          record = null;
        }

        if (record) {
          await record.update((mutable) => {
            writeNoteRaw(mutable._raw as RawRecord, note);
          });
          continue;
        }

        await collection.create((mutable) => {
          writeNoteRaw(mutable._raw as RawRecord, note);
        });
      }
    });
  } catch (error) {
    console.log('Unable to persist notes to WatermelonDB.', error);
  }
}

export async function listNotes(): Promise<PatientClinicalNote[]> {
  await hydrateCache();
  return Array.from(noteCache.values()).sort((a, b) => toTimestamp(b.recordedAt) - toTimestamp(a.recordedAt));
}

export async function getNoteById(noteId: string): Promise<PatientClinicalNote | null> {
  await hydrateCache();
  return noteCache.get(noteId) ?? null;
}

export async function upsertNotes(notes: PatientClinicalNote[]): Promise<void> {
  await hydrateCache();
  for (const note of notes) {
    noteCache.set(note.id, note);
  }
  await persistNotes(notes);
}

export async function upsertNote(note: PatientClinicalNote): Promise<void> {
  await upsertNotes([note]);
}

export async function insertNoteOptimistic(note: PatientClinicalNote): Promise<PatientClinicalNote> {
  await hydrateCache();
  noteCache.set(note.id, note);
  await persistNotes([note]);
  return note;
}

export async function updateNoteOptimistic(
  noteId: string,
  updates: { title: string; body: string }
): Promise<PatientClinicalNote | null> {
  await hydrateCache();

  const existing = noteCache.get(noteId);
  if (!existing) {
    return null;
  }

  const optimisticNote: PatientClinicalNote = {
    ...existing,
    title: updates.title,
    body: updates.body,
    recordedAt: new Date().toISOString(),
  };

  noteCache.set(noteId, optimisticNote);
  await persistNotes([optimisticNote]);
  return optimisticNote;
}
