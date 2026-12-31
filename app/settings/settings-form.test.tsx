import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { SettingsForm } from './settings-form';

const updateUser = jest.fn();
const signInWithPassword = jest.fn();
const update = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ refresh: jest.fn() }) }));
jest.mock('@/utils/supabase/client', () => ({
  createClient: () => ({
    auth: { updateUser, signInWithPassword },
    from: () => ({
      update: (values: unknown) => {
        update(values);
        return { eq: async () => ({ error: null }) };
      },
    }),
  }),
}));

const user = { id: 'u1', email: 'member@example.com', user_metadata: {} } as unknown as User;
const profile = {
  id: 'u1', full_name: 'Ruth Adeyemi', avatar_url: null, ci_updates: false, bible_year: true, skill_share: false,
  referral: null, skills: ['Baking'], interests: [], looking_for_business_partner: false,
  looking_for_accountability_partner: false, bio: null, linkedin_url: null, facebook_url: null, twitter_url: null,
  website_url: null, email_notifications_enabled: true, daily_reminder_enabled: true, meeting_reminder_enabled: true,
  weekly_digest_enabled: true, created_at: '', updated_at: '',
};

describe('SettingsForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    updateUser.mockResolvedValue({ error: null });
    signInWithPassword.mockResolvedValue({ error: null });
  });

  it('never puts a form inside another form', () => {
    const { container } = render(<SettingsForm user={user} profile={profile} />);
    expect(container.querySelectorAll('form')).toHaveLength(3);
    expect(container.querySelector('form form')).toBeNull();
  });

  it('saves the profile while the password boxes are empty', async () => {
    render(<SettingsForm user={user} profile={profile} />);
    const form = screen.getByRole<HTMLFormElement>('form', { name: 'Profile and preferences' });
    expect(form.checkValidity()).toBe(true);

    fireEvent.change(within(form).getByLabelText('Skills'), { target: { value: 'Welding' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Add skill' }));
    fireEvent.click(within(form).getByRole('button', { name: 'Remove Baking' }));
    fireEvent.click(within(form).getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Your changes are saved.')).toBeInTheDocument();
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ full_name: 'Ruth Adeyemi', skills: ['Welding'] }));
  });

  it('checks the current password before changing it', async () => {
    signInWithPassword.mockResolvedValue({ error: { message: 'no' } });
    render(<SettingsForm user={user} profile={profile} />);
    fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'wrong' } });
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'Str0ng!pass' } });
    fireEvent.change(screen.getByLabelText('New password again'), { target: { value: 'Str0ng!pass' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }));

    expect(await screen.findByText('Your current password is not right.')).toBeInTheDocument();
    await waitFor(() => expect(updateUser).not.toHaveBeenCalled());
    expect(update).not.toHaveBeenCalled();
  });
});
