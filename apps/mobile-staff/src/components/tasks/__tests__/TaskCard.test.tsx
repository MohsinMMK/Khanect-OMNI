/**
 * @vitest-environment happy-dom
 * TaskCard Component Tests
 *
 * Tests priority border colors, tap handling, and swipe gestures.
 * Reanimated 4 is mocked via __mocks__/react-native-reanimated.ts.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import type { Task } from '@khanect/data-layer';

vi.mock('react-native-reanimated');

import { TaskCard } from '../TaskCard';
import { PanResponder } from 'react-native';

// Capture PanResponder.create calls
const panHandlers: Record<string, Function> = {};

vi.spyOn(PanResponder, 'create').mockImplementation((config: any) => {
  if (config.onPanResponderMove) panHandlers.onPanResponderMove = config.onPanResponderMove;
  if (config.onPanResponderRelease) panHandlers.onPanResponderRelease = config.onPanResponderRelease;
  return {
    panHandlers: {
      onMoveShouldSetResponder: () => true,
      onMoveShouldSetResponderCapture: () => true,
      onResponderGrant: () => {},
      onResponderMove: () => {},
      onResponderRelease: () => {},
      onResponderTerminate: () => {},
      onResponderTerminationRequest: () => true,
      onStartShouldSetResponder: () => true,
      onStartShouldSetResponderCapture: () => true,
    },
  } as any;
});

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    tenant_id: 'tenant-1',
    assigned_to: 'user-abc',
    created_by: 'user-def',
    title: 'Check vitals',
    description: 'Take BP and pulse for room 302',
    priority: 'medium',
    status: 'pending',
    due_at: new Date(Date.now() + 3600000).toISOString(),
    completed_at: null,
    completed_by: null,
    claimed_by: null,
    claimed_at: null,
    lock_version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('TaskCard', () => {
  beforeEach(() => {
    Object.keys(panHandlers).forEach((k) => delete panHandlers[k]);
    vi.clearAllMocks();
  });

  it('renders task title and description', () => {
    const task = makeTask();
    const { getByText } = render(
      <TaskCard task={task} onPress={vi.fn()} onStatusChange={vi.fn()} />,
    );

    expect(getByText('Check vitals')).toBeTruthy();
    expect(getByText('Take BP and pulse for room 302')).toBeTruthy();
  });

  it('renders assignee initials badge', () => {
    const task = makeTask({ assigned_to: 'nurse-jane' });
    const { getByText } = render(
      <TaskCard task={task} onPress={vi.fn()} onStatusChange={vi.fn()} />,
    );

    expect(getByText('N')).toBeTruthy();
  });

  it('calls onPress when card is tapped', () => {
    const task = makeTask();
    const onPress = vi.fn();
    const { getByLabelText } = render(
      <TaskCard task={task} onPress={onPress} onStatusChange={vi.fn()} />,
    );

    fireEvent.click(getByLabelText('Check vitals, medium priority'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('triggers onStatusChange(in_progress) on swipe right > 80px for pending task', () => {
    const task = makeTask({ status: 'pending' });
    const onStatusChange = vi.fn();
    render(
      <TaskCard task={task} onPress={vi.fn()} onStatusChange={onStatusChange} />,
    );

    expect(panHandlers.onPanResponderRelease).toBeDefined();
    panHandlers.onPanResponderRelease!({}, { dx: 100 } as any);

    expect(onStatusChange).toHaveBeenCalledTimes(1);
    expect(onStatusChange).toHaveBeenCalledWith('in_progress');
  });

  it('triggers onStatusChange(completed) on swipe left > 80px for in_progress task', () => {
    const task = makeTask({ status: 'in_progress' });
    const onStatusChange = vi.fn();
    render(
      <TaskCard task={task} onPress={vi.fn()} onStatusChange={onStatusChange} />,
    );

    panHandlers.onPanResponderRelease!({}, { dx: -100 } as any);

    expect(onStatusChange).toHaveBeenCalledTimes(1);
    expect(onStatusChange).toHaveBeenCalledWith('completed');
  });

  it('does not trigger onStatusChange on swipe right for in_progress task', () => {
    const task = makeTask({ status: 'in_progress' });
    const onStatusChange = vi.fn();
    render(
      <TaskCard task={task} onPress={vi.fn()} onStatusChange={onStatusChange} />,
    );

    panHandlers.onPanResponderRelease!({}, { dx: 100 } as any);

    expect(onStatusChange).not.toHaveBeenCalled();
  });

  it('does not trigger onStatusChange on swipe left for pending task', () => {
    const task = makeTask({ status: 'pending' });
    const onStatusChange = vi.fn();
    render(
      <TaskCard task={task} onPress={vi.fn()} onStatusChange={onStatusChange} />,
    );

    panHandlers.onPanResponderRelease!({}, { dx: -100 } as any);

    expect(onStatusChange).not.toHaveBeenCalled();
  });

  it('does not trigger onStatusChange on small swipe (< 80px)', () => {
    const task = makeTask({ status: 'pending' });
    const onStatusChange = vi.fn();
    render(
      <TaskCard task={task} onPress={vi.fn()} onStatusChange={onStatusChange} />,
    );

    panHandlers.onPanResponderRelease!({}, { dx: 50 } as any);

    expect(onStatusChange).not.toHaveBeenCalled();
  });

  describe('priority border colors', () => {
    const cases: Array<{ priority: Task['priority'] }> = [
      { priority: 'low' },
      { priority: 'medium' },
      { priority: 'high' },
      { priority: 'urgent' },
    ];

    cases.forEach(({ priority }) => {
      it(`renders card for ${priority} priority`, () => {
        const task = makeTask({ priority });
        const { getByLabelText } = render(
          <TaskCard task={task} onPress={vi.fn()} onStatusChange={vi.fn()} />,
        );
        expect(getByLabelText(`Check vitals, ${priority} priority`)).toBeTruthy();
      });
    });
  });

  it('renders due time text', () => {
    const task = makeTask({ due_at: new Date(Date.now() + 30 * 60000).toISOString() });
    const { getByText } = render(
      <TaskCard task={task} onPress={vi.fn()} onStatusChange={vi.fn()} />,
    );

    expect(getByText('30m')).toBeTruthy();
  });

  it('renders "No deadline" when due_at is null', () => {
    const task = makeTask({ due_at: null });
    const { getByText } = render(
      <TaskCard task={task} onPress={vi.fn()} onStatusChange={vi.fn()} />,
    );

    expect(getByText('No deadline')).toBeTruthy();
  });
});
