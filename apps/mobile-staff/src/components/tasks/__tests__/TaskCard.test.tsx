/**
 * @vitest-environment happy-dom
 * TaskCard Component Tests
 */
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import type { Task } from '@khanect/data-layer';
import { TaskCard } from '../TaskCard';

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

describe('TaskCard', () => {
  it('renders task title and description', () => {
    const task = makeTask();
    const { getByText } = render(<TaskCard task={task} />);
    expect(getByText('Check vitals')).toBeTruthy();
    expect(getByText('Take BP and pulse for room 302')).toBeTruthy();
  });

  it('calls onPress when card is tapped', () => {
    const task = makeTask();
    const onPress = vi.fn();
    const { getByLabelText } = render(<TaskCard task={task} onPress={onPress} />);
    fireEvent.click(getByLabelText('Check vitals, medium priority'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith(expect.objectContaining({ id: 'task-1' }));
  });

  it('shows Start button for pending tasks', () => {
    const task = makeTask({ status: 'pending' });
    const onStatusChange = vi.fn();
    const { getByLabelText } = render(<TaskCard task={task} onStatusChange={onStatusChange} />);
    fireEvent.click(getByLabelText('Start'));
    expect(onStatusChange).toHaveBeenCalledWith('task-1', 'in_progress');
  });

  it('shows Complete button for in_progress tasks', () => {
    const task = makeTask({ status: 'in_progress' });
    const onStatusChange = vi.fn();
    const { getByLabelText } = render(<TaskCard task={task} onStatusChange={onStatusChange} />);
    fireEvent.click(getByLabelText('Complete'));
    expect(onStatusChange).toHaveBeenCalledWith('task-1', 'completed');
  });

  it('does not show action button for completed tasks', () => {
    const task = makeTask({ status: 'completed' });
    const { queryByLabelText } = render(<TaskCard task={task} />);
    expect(queryByLabelText('Start')).toBeNull();
    expect(queryByLabelText('Complete')).toBeNull();
  });

  describe('priority border colors', () => {
    const priorities: Array<{ priority: Task['priority'] }> = [
      { priority: 'low' },
      { priority: 'medium' },
      { priority: 'high' },
      { priority: 'urgent' },
    ];

    it.each(priorities)('renders card for $priority priority', ({ priority }) => {
      const task = makeTask({ priority });
      const { getByLabelText } = render(<TaskCard task={task} />);
      expect(getByLabelText(`Check vitals, ${priority} priority`)).toBeTruthy();
    });
  });

  it('renders due time text', () => {
    const task = makeTask({ due_at: new Date(Date.now() + 30 * 60000).toISOString() });
    const { getByText } = render(<TaskCard task={task} />);
    expect(getByText(/30m/)).toBeTruthy();
  });

  it('renders "No deadline" when due_at is null', () => {
    const task = makeTask({ due_at: null });
    const { getByText } = render(<TaskCard task={task} />);
    expect(getByText(/No deadline/)).toBeTruthy();
  });
});
