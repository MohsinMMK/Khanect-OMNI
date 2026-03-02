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

export const staffDbModels = [TaskModel, AlertModel, ScheduleEventModel, SyncQueueModel];
