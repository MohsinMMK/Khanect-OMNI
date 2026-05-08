import type { Task } from '@khanect/data-layer';

type SyncableTaskStatus = Extract<Task['status'], 'in_progress' | 'completed'>;
type SyncableTaskPriority = Task['priority'];

export interface TaskConflictResolution {
  winner: 'local' | 'remote';
  status: Task['status'];
  reason: 'already_in_sync' | 'remote_terminal_state' | 'local_override';
}

export interface TaskPriorityConflictResolution {
  winner: 'local' | 'remote';
  priority: Task['priority'];
  reason: 'already_in_sync' | 'local_override';
}

const TERMINAL_TASK_STATUSES = new Set<Task['status']>(['completed', 'cancelled']);

export function isSyncableTaskStatus(value: unknown): value is SyncableTaskStatus {
  return value === 'in_progress' || value === 'completed';
}

export function isSyncableTaskPriority(value: unknown): value is SyncableTaskPriority {
  return value === 'low' || value === 'medium' || value === 'high' || value === 'urgent';
}

export function resolveTaskStatusConflict(
  localStatus: SyncableTaskStatus,
  remoteStatus: Task['status'],
): TaskConflictResolution {
  if (localStatus === remoteStatus) {
    return {
      winner: 'remote',
      status: remoteStatus,
      reason: 'already_in_sync',
    };
  }

  if (TERMINAL_TASK_STATUSES.has(remoteStatus)) {
    return {
      winner: 'remote',
      status: remoteStatus,
      reason: 'remote_terminal_state',
    };
  }

  return {
    winner: 'local',
    status: localStatus,
    reason: 'local_override',
  };
}

export function resolveTaskPriorityConflict(
  localPriority: SyncableTaskPriority,
  remotePriority: Task['priority'],
): TaskPriorityConflictResolution {
  if (localPriority === remotePriority) {
    return {
      winner: 'remote',
      priority: remotePriority,
      reason: 'already_in_sync',
    };
  }

  return {
    winner: 'local',
    priority: localPriority,
    reason: 'local_override',
  };
}

export interface AssignmentDriftResult {
  action: 'proceed' | 'abort_and_refetch';
  reason?: string;
}

export function resolveAssignmentDrift(
  localAssignedTo: string,
  remoteAssignedTo: string,
): AssignmentDriftResult {
  if (localAssignedTo === remoteAssignedTo) {
    return { action: 'proceed' };
  }
  return {
    action: 'abort_and_refetch',
    reason: `Assignment drift detected: local=${localAssignedTo}, remote=${remoteAssignedTo}`,
  };
}
