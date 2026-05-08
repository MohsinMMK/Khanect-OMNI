/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import BookingScreen from '../../booking';
import SlotsScreen from '../slots';
import ConfirmScreen from '../confirm';
import { AppointmentApiError } from '../../../lib/appointment-api';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  push: vi.fn(),
  back: vi.fn(),
  getProviderSlots: vi.fn(),
  createAppointment: vi.fn(),
  showToast: vi.fn(),
  scheduleNotificationAsync: vi.fn(),
  scheduleAppointmentReminder: vi.fn(),
  lightHaptic: vi.fn(),
  successHaptic: vi.fn(),
  errorHaptic: vi.fn(),
  warningHaptic: vi.fn(),
}));

const routeParams = vi.hoisted(() => ({
  params: {} as Record<string, string>,
}));

const authState = vi.hoisted(() => ({
  user: null as {
    user_metadata?: { patient_id?: string };
    app_metadata?: { patient_id?: string };
  } | null,
}));

vi.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mocks.replace,
    push: mocks.push,
    back: mocks.back,
  }),
  useLocalSearchParams: () => routeParams.params,
}));

vi.mock('../../../lib/appointment-api', () => ({
  getProviderSlots: mocks.getProviderSlots,
  createAppointment: mocks.createAppointment,
  AppointmentApiError: class AppointmentApiError extends Error {
    constructor(
      message: string,
      public readonly code: string,
      public readonly statusCode?: number
    ) {
      super(message);
      this.name = 'AppointmentApiError';
    }
  },
}));

vi.mock('../../../stores/authStore', () => ({
  useAuthStore: (selector: (state: { user: typeof authState.user }) => unknown) =>
    selector({ user: authState.user }),
}));

vi.mock('../../../hooks/useHaptics', () => ({
  useHaptics: () => ({
    light: mocks.lightHaptic,
    success: mocks.successHaptic,
    error: mocks.errorHaptic,
    warning: mocks.warningHaptic,
    medium: vi.fn(),
    heavy: vi.fn(),
  }),
}));

vi.mock('../../../components/feedback/Toast', () => ({
  useToast: () => ({
    showToast: mocks.showToast,
  }),
}));

vi.mock('expo-notifications', () => ({
  scheduleNotificationAsync: mocks.scheduleNotificationAsync,
}));

vi.mock('../../../lib/notifications', () => ({
  scheduleAppointmentReminder: mocks.scheduleAppointmentReminder,
}));

vi.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: {},
  useAnimatedStyle: () => ({}),
  useSharedValue: () => ({ value: 0 }),
  withTiming: (value: unknown) => value,
  withDelay: (_delay: number, value: unknown) => value,
  runOnJS: (fn: (...args: unknown[]) => unknown) => fn,
  createAnimatedComponent: (component: unknown) => component,
}));

vi.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));

vi.mock('phosphor-react-native', () => ({
  User: () => null,
  Calendar: () => null,
  ArrowLeft: () => null,
  Clock: () => null,
  NotePencil: () => null,
}));

vi.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('../../../components/animations', () => ({
  FadeIn: ({ children }: { children: React.ReactNode }) => children,
  StaggerContainer: ({ children }: { children: React.ReactNode }) => children,
  Skeleton: ({ width, height }: { width: number; height: number }) => (
    <div data-testid="skeleton" style={{ width, height }} />
  ),
}));

describe('BookingScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    routeParams.params = {};
    authState.user = null;
  });

  it('renders provider input and date input', () => {
    render(<BookingScreen />);

    expect(screen.getByLabelText('Provider ID')).toBeTruthy();
    expect(screen.getByLabelText('Date')).toBeTruthy();
  });

  it('navigates to slots screen with params on Find Slots', () => {
    render(<BookingScreen />);

    fireEvent.change(screen.getByLabelText('Provider ID'), {
      target: { value: 'prov-123' },
    });
    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: '2026-05-10' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Find slots' }));

    expect(mocks.push).toHaveBeenCalledWith({
      pathname: '/booking/slots',
      params: { providerId: 'prov-123', date: '2026-05-10' },
    });
    expect(mocks.lightHaptic).toHaveBeenCalledTimes(1);
  });

  it('shows error when provider ID is empty', () => {
    render(<BookingScreen />);

    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: '2026-05-10' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Find slots' }));

    expect(screen.getByText('Provider ID is required.')).toBeTruthy();
    expect(mocks.errorHaptic).toHaveBeenCalledTimes(1);
    expect(mocks.showToast).toHaveBeenCalledWith('Provider ID is required', 'error');
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it('shows error when date format is invalid', () => {
    render(<BookingScreen />);

    fireEvent.change(screen.getByLabelText('Provider ID'), {
      target: { value: 'prov-123' },
    });
    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: 'bad-date' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Find slots' }));

    expect(screen.getByText('Date must be in YYYY-MM-DD format.')).toBeTruthy();
    expect(mocks.warningHaptic).toHaveBeenCalledTimes(1);
    expect(mocks.push).not.toHaveBeenCalled();
  });
});

describe('SlotsScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    routeParams.params = { providerId: 'prov-123', date: '2026-05-10' };
    authState.user = null;
  });

  it('renders available slots as buttons', async () => {
    mocks.getProviderSlots.mockResolvedValue({
      provider_id: 'prov-123',
      date: '2026-05-10',
      slots: [
        { start_time: '09:00:00', end_time: '09:30:00', is_available: true },
        { start_time: '10:00:00', end_time: '10:30:00', is_available: true },
      ],
    });

    render(<SlotsScreen />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: '09:00 to 09:30 available' })).toBeTruthy();
    });

    expect(screen.getByRole('button', { name: '10:00 to 10:30 available' })).toBeTruthy();
  });

  it('clicking available slot navigates to confirm', async () => {
    mocks.getProviderSlots.mockResolvedValue({
      provider_id: 'prov-123',
      date: '2026-05-10',
      slots: [
        { start_time: '09:00:00', end_time: '09:30:00', is_available: true },
      ],
    });

    render(<SlotsScreen />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: '09:00 to 09:30 available' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: '09:00 to 09:30 available' }));

    expect(mocks.lightHaptic).toHaveBeenCalledTimes(1);
    expect(mocks.push).toHaveBeenCalledWith({
      pathname: '/booking/confirm',
      params: {
        providerId: 'prov-123',
        date: '2026-05-10',
        startTime: '09:00:00',
        endTime: '09:30:00',
      },
    });
  });

  it('booked slots are disabled', async () => {
    mocks.getProviderSlots.mockResolvedValue({
      provider_id: 'prov-123',
      date: '2026-05-10',
      slots: [
        { start_time: '09:00:00', end_time: '09:30:00', is_available: false, reason: 'Booked' },
      ],
    });

    render(<SlotsScreen />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: '09:00 to 09:30 unavailable' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: '09:00 to 09:30 unavailable' }));

    expect(mocks.push).not.toHaveBeenCalled();
  });

  it('loading state shows skeletons', () => {
    mocks.getProviderSlots.mockImplementation(() => new Promise(() => {}));

    render(<SlotsScreen />);

    expect(screen.getAllByTestId('skeleton').length).toBe(6);
  });

  it('shows error when slots fail to load', async () => {
    mocks.getProviderSlots.mockRejectedValue(new Error('Network error'));

    render(<SlotsScreen />);

    await waitFor(() => {
      expect(screen.getByText('Unable to load slots.')).toBeTruthy();
    });

    expect(mocks.showToast).toHaveBeenCalledWith('Unable to load slots.', 'error');
  });
});

describe('ConfirmScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    routeParams.params = {
      providerId: 'prov-123',
      date: '2026-05-10',
      startTime: '09:00:00',
      endTime: '09:30:00',
    };
    authState.user = {
      user_metadata: { patient_id: 'pat-456' },
    };
  });

  it('renders summary with provider, date, and time', () => {
    render(<ConfirmScreen />);

    expect(screen.getByText('Provider')).toBeTruthy();
    expect(screen.getByText('prov-123')).toBeTruthy();
    expect(screen.getByText('Date')).toBeTruthy();
    expect(screen.getByText('2026-05-10')).toBeTruthy();
    expect(screen.getByText('Time')).toBeTruthy();
    expect(screen.getByText('09:00 – 09:30 IST')).toBeTruthy();
  });

  it('Book Appointment button calls createAppointment', async () => {
    mocks.createAppointment.mockResolvedValue({
      id: 'appt-789',
      scheduled_at: '2026-05-10T09:00:00',
    });
    mocks.scheduleAppointmentReminder.mockResolvedValue(undefined);

    render(<ConfirmScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Book appointment' }));

    await waitFor(() => {
      expect(mocks.createAppointment).toHaveBeenCalledWith({
        patientId: 'pat-456',
        providerId: 'prov-123',
        scheduledAt: '2026-05-10T09:00:00',
        durationMinutes: 30,
        reason: undefined,
      });
    });

    expect(mocks.successHaptic).toHaveBeenCalledTimes(1);
    expect(mocks.showToast).toHaveBeenCalledWith('Appointment booked successfully!', 'success');
  });

  it('success navigates to appointment detail', async () => {
    mocks.createAppointment.mockResolvedValue({
      id: 'appt-789',
      scheduled_at: '2026-05-10T09:00:00',
    });
    mocks.scheduleAppointmentReminder.mockResolvedValue(undefined);

    render(<ConfirmScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Book appointment' }));

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith('/appointments/appt-789');
    });
  });

  it('AlreadyExists error shows slot-taken message and navigates back', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      mocks.createAppointment.mockRejectedValue(
        new AppointmentApiError('Slot already booked', 'AlreadyExists')
      );

      render(<ConfirmScreen />);

      fireEvent.click(screen.getByRole('button', { name: 'Book appointment' }));

      await waitFor(() => {
        expect(
          screen.getByText(
            'This slot was just booked by someone else. Please select another slot.'
          )
        ).toBeTruthy();
      });

      expect(mocks.showToast).toHaveBeenCalledWith('Slot no longer available', 'error');

      vi.advanceTimersByTime(1600);

      await waitFor(() => {
        expect(mocks.back).toHaveBeenCalledTimes(1);
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows error when patientId is missing', () => {
    authState.user = null;

    render(<ConfirmScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Book appointment' }));

    expect(
      screen.getByText('Patient ID not found. Please log in again.')
    ).toBeTruthy();
    expect(mocks.errorHaptic).toHaveBeenCalledTimes(1);
    expect(mocks.showToast).toHaveBeenCalledWith('Authentication required', 'error');
    expect(mocks.createAppointment).not.toHaveBeenCalled();
  });

  it('schedules notification on successful booking', async () => {
    mocks.createAppointment.mockResolvedValue({
      id: 'appt-789',
      scheduled_at: '2026-05-10T09:00:00',
    });
    mocks.scheduleAppointmentReminder.mockResolvedValue(undefined);

    render(<ConfirmScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Book appointment' }));

    await waitFor(() => {
      expect(mocks.scheduleAppointmentReminder).toHaveBeenCalledWith(
        'appt-789',
        '2026-05-10T09:00:00'
      );
    });
  });
});
