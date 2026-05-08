/**
 * @vitest-environment happy-dom
 * ShiftCard Component Tests
 */

import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import type { Shift } from '@khanect/data-layer';

vi.mock('phosphor-react-native', () => ({
  Sun: () => null,
  Moon: () => null,
  Phone: () => null,
}));

import { ShiftCard } from '../ShiftCard';

function makeShift(overrides: Partial<Shift> = {}): Shift {
  return {
    id: 'shift-1',
    tenant_id: 'tenant-1',
    staff_id: 'staff-1',
    department_id: 'ICU',
    shift_type: 'day',
    starts_at: new Date('2026-05-08T08:00:00Z').toISOString(),
    ends_at: new Date('2026-05-08T16:00:00Z').toISOString(),
    status: 'scheduled',
    created_by: 'admin-1',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

describe('ShiftCard', () => {
  it('renders with correct border color for day shift', () => {
    const shift = makeShift({ shift_type: 'day' });
    const { container } = render(
      <ShiftCard shift={shift} onClockIn={vi.fn()} onClockOut={vi.fn()} weeklyHours={30} />,
    );
    expect(container.querySelector('.border-blue-500')).toBeTruthy();
  });

  it('renders with correct border color for night shift', () => {
    const shift = makeShift({ shift_type: 'night' });
    const { container } = render(
      <ShiftCard shift={shift} onClockIn={vi.fn()} onClockOut={vi.fn()} weeklyHours={30} />,
    );
    expect(container.querySelector('.border-purple-500')).toBeTruthy();
  });

  it('renders with correct border color for on_call shift', () => {
    const shift = makeShift({ shift_type: 'on_call' });
    const { container } = render(
      <ShiftCard shift={shift} onClockIn={vi.fn()} onClockOut={vi.fn()} weeklyHours={30} />,
    );
    expect(container.querySelector('.border-green-500')).toBeTruthy();
  });

  it('shows clock-in button for scheduled shift', () => {
    const shift = makeShift({ status: 'scheduled' });
    const { getByLabelText } = render(
      <ShiftCard shift={shift} onClockIn={vi.fn()} onClockOut={vi.fn()} weeklyHours={30} />,
    );
    expect(getByLabelText('Clock in for shift shift-1')).toBeTruthy();
  });

  it('shows clock-in button for confirmed shift', () => {
    const shift = makeShift({ status: 'confirmed' });
    const { getByLabelText } = render(
      <ShiftCard shift={shift} onClockIn={vi.fn()} onClockOut={vi.fn()} weeklyHours={30} />,
    );
    expect(getByLabelText('Clock in for shift shift-1')).toBeTruthy();
  });

  it('shows clock-out button for in_progress shift', () => {
    const shift = makeShift({ status: 'in_progress' });
    const { getByLabelText } = render(
      <ShiftCard shift={shift} onClockIn={vi.fn()} onClockOut={vi.fn()} weeklyHours={30} />,
    );
    expect(getByLabelText('Clock out for shift shift-1')).toBeTruthy();
  });

  it('does not show clock buttons for completed shift', () => {
    const shift = makeShift({ status: 'completed' });
    const { queryByLabelText } = render(
      <ShiftCard shift={shift} onClockIn={vi.fn()} onClockOut={vi.fn()} weeklyHours={30} />,
    );
    expect(queryByLabelText('Clock in for shift shift-1')).toBeNull();
    expect(queryByLabelText('Clock out for shift shift-1')).toBeNull();
  });

  it('shows yellow overtime badge when weeklyHours > 40', () => {
    const shift = makeShift();
    const { getByText } = render(
      <ShiftCard shift={shift} onClockIn={vi.fn()} onClockOut={vi.fn()} weeklyHours={42} />,
    );
    expect(getByText('>40h')).toBeTruthy();
  });

  it('shows red overtime badge when weeklyHours > 48', () => {
    const shift = makeShift();
    const { getByText } = render(
      <ShiftCard shift={shift} onClockIn={vi.fn()} onClockOut={vi.fn()} weeklyHours={50} />,
    );
    expect(getByText('>48h')).toBeTruthy();
  });

  it('does not show overtime badge when weeklyHours <= 40', () => {
    const shift = makeShift();
    const { queryByText } = render(
      <ShiftCard shift={shift} onClockIn={vi.fn()} onClockOut={vi.fn()} weeklyHours={35} />,
    );
    expect(queryByText('>40h')).toBeNull();
    expect(queryByText('>48h')).toBeNull();
  });

  it('calls onClockIn when clock-in button is tapped', () => {
    const shift = makeShift({ status: 'scheduled' });
    const onClockIn = vi.fn();
    const { getByLabelText } = render(
      <ShiftCard shift={shift} onClockIn={onClockIn} onClockOut={vi.fn()} weeklyHours={30} />,
    );

    fireEvent.click(getByLabelText('Clock in for shift shift-1'));
    expect(onClockIn).toHaveBeenCalledTimes(1);
    expect(onClockIn).toHaveBeenCalledWith('shift-1');
  });

  it('calls onClockOut when clock-out button is tapped', () => {
    const shift = makeShift({ status: 'in_progress' });
    const onClockOut = vi.fn();
    const { getByLabelText } = render(
      <ShiftCard shift={shift} onClockIn={vi.fn()} onClockOut={onClockOut} weeklyHours={30} />,
    );

    fireEvent.click(getByLabelText('Clock out for shift shift-1'));
    expect(onClockOut).toHaveBeenCalledTimes(1);
    expect(onClockOut).toHaveBeenCalledWith('shift-1');
  });
});
