import { Model } from '@nozbe/watermelondb';

export class TaskModel extends Model {
  static table = 'tasks';
}

export class AlertModel extends Model {
  static table = 'alerts';
}

export class ScheduleEventModel extends Model {
  static table = 'schedule_events';
}

export class SyncQueueModel extends Model {
  static table = 'sync_queue';
}

export class PatientModel extends Model {
  static table = 'patients';
}

export class VitalsModel extends Model {
  static table = 'vitals';
}

export class ClinicalNoteModel extends Model {
  static table = 'clinical_notes';
}

export class DiagnosisModel extends Model {
  static table = 'diagnoses';
}

export class MedicationModel extends Model {
  static table = 'medications';
}

export class ShiftModel extends Model {
  static table = 'shifts';
}

export const staffDbModels = [
  TaskModel,
  AlertModel,
  ScheduleEventModel,
  SyncQueueModel,
  PatientModel,
  VitalsModel,
  ClinicalNoteModel,
  DiagnosisModel,
  MedicationModel,
  ShiftModel,
];
