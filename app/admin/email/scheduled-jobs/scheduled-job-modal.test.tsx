import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ScheduledJob } from '@/utils/email/scheduled-jobs';
import ScheduledJobModal from './scheduled-job-modal';
import { updateScheduledJob } from './actions';

jest.mock('next/navigation', () => ({ unstable_rethrow: jest.fn() }));
jest.mock('./actions', () => ({
  createScheduledJob: jest.fn(async () => ({})),
  updateScheduledJob: jest.fn(async () => ({})),
}));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});

it('keeps midnight and Sunday when a job is edited', async () => {
  const job = {
    id: 'j1', name: 'Digest', description: null, template_key: 'weekly', schedule_type: 'weekly', timezone: 'UTC',
    hour: 0, minute: 0, day_of_week: 0, day_of_month: null, recipient_filter: 'all', is_active: false,
  } as unknown as ScheduledJob;
  const onClose = jest.fn();
  render(<ScheduledJobModal job={job} templates={[{ id: 't', template_key: 'weekly', name: 'Weekly' }] as never} onClose={onClose} />);
  fireEvent.submit(document.getElementById('job-form')!);

  await waitFor(() => expect(onClose).toHaveBeenCalled());
  const data = (updateScheduledJob as jest.Mock).mock.calls[0][1] as FormData;
  expect(data.get('hour')).toBe('0');
  expect(data.get('minute')).toBe('0');
  expect(data.get('day_of_week')).toBe('0');
  expect(data.get('is_active')).toBe('false');
  expect(screen.getByLabelText('Time')).toHaveValue('00:00');
});
