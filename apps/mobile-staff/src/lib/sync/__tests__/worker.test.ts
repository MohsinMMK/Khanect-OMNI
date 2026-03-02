import { describe, expect, it, vi } from 'vitest';
import { resolveTaskPriorityConflict, resolveTaskStatusConflict } from '../conflictPolicy';
import { calculateRetryDelayMs, drainStaffSyncQueue } from '../worker';

describe('resolveTaskStatusConflict', () => {
  it('prefers remote terminal status over local update', () => {
    const resolution = resolveTaskStatusConflict('in_progress', 'completed');

    expect(resolution.winner).toBe('remote');
    expect(resolution.reason).toBe('remote_terminal_state');
    expect(resolution.status).toBe('completed');
  });

  it('reapplies local status when remote is non-terminal', () => {
    const resolution = resolveTaskStatusConflict('completed', 'pending');

    expect(resolution.winner).toBe('local');
    expect(resolution.reason).toBe('local_override');
    expect(resolution.status).toBe('completed');
  });
});

describe('calculateRetryDelayMs', () => {
  it('uses exponential backoff with deterministic jitter hook', () => {
    const delay = calculateRetryDelayMs(3, {
      baseDelayMs: 1_000,
      maxDelayMs: 60_000,
      random: () => 0.5,
    });

    // attempt 3 => 4s base, and random 0.5 gives multiplier 1.0
    expect(delay).toBe(4_000);
  });
});

describe('resolveTaskPriorityConflict', () => {
  it('keeps remote when already in sync', () => {
    const resolution = resolveTaskPriorityConflict('high', 'high');

    expect(resolution.winner).toBe('remote');
    expect(resolution.reason).toBe('already_in_sync');
    expect(resolution.priority).toBe('high');
  });

  it('prefers local priority override when different', () => {
    const resolution = resolveTaskPriorityConflict('urgent', 'low');

    expect(resolution.winner).toBe('local');
    expect(resolution.reason).toBe('local_override');
    expect(resolution.priority).toBe('urgent');
  });
});

describe('drainStaffSyncQueue', () => {
  it('marks queue item failed with no next retry when attempt limit is reached', async () => {
    const markSyncItemFailed = vi.fn();
    const markSyncItemProcessing = vi.fn();
    const markSyncItemCompleted = vi.fn();

    const deps = {
      listPendingSyncItems: vi.fn().mockResolvedValue([
        {
          id: 'queue-1',
          entityType: 'task',
          entityId: 'task-1',
          operation: 'update_status',
          payload: { id: 'task-1', status: 'in_progress' },
          status: 'failed',
          attempts: 4,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]),
      markSyncItemProcessing,
      markSyncItemCompleted,
      markSyncItemFailed,
      upsertTask: vi.fn(),
      trpcClient: {
        mobile: {
          tasks: {
            update: {
              mutate: vi.fn().mockRejectedValue(new Error('boom')),
            },
          },
        },
      },
      logger: {
        info: vi.fn(),
        warn: vi.fn(),
      },
    };

    await drainStaffSyncQueue(deps as any);

    expect(markSyncItemProcessing).toHaveBeenCalledWith('queue-1');
    expect(markSyncItemCompleted).not.toHaveBeenCalled();
    expect(markSyncItemFailed).toHaveBeenCalledWith(
      'queue-1',
      'boom',
      expect.objectContaining({
        attempts: 5,
        nextAttemptAt: null,
      }),
    );
  });
});
