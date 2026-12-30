"use client"

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, Check, CheckCircle2, X, Download } from 'lucide-react';
import Avatar from '@/components/Avatar/Avatar';
import Button from '@/components/Button/Button';
import SegmentedControl from '@/components/SegmentedControl/SegmentedControl';
import { createClient } from '@/utils/supabase/client';
import { createCommitment, updateCommitmentStatus, leaveGroup, updateRhythmConfig, saveReflection, updateCommitment, updateGroup, removeMember, transferOwnership, sendGroupInvitation } from '@/app/accountability/actions';
import { showToast, ToastContainer } from '@/components/toast';
import { generateGoogleCalendarUrls, generateICSFile, downloadICSFile } from '@/utils/calendar-helpers';
import { filterInviteCandidates, InviteCandidate } from '@/utils/invite-filter';

// --- TypeScript Interfaces ---
interface GroupMember {
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  email: string | null;
}

interface Commitment {
  id: string;
  user_id: string;
  commitment_text: string;
  status: 'active' | 'completed' | 'sacrificed';
  due_date: string | null;
  completed_at: string | null;
  created_at: string;
  user: {
    full_name: string | null;
    avatar_url: string | null;
  };
}

interface Group {
  id: string;
  name: string;
  target_objective: string | null;
  created_by: string;
  rhythm_config?: {
    frequency: string;
    day: string;
    day2?: string;
    time: string;
    time2?: string;
  } | null;
}

interface Reflection {
  id: string;
  facilitator_id: string;
  reflection_notes: string | null;
  hard_question_response: string | null;
  session_date: string;
  created_at: string;
  user: {
    full_name: string | null;
    avatar_url: string | null;
  };
}

interface AccountabilityHubProps {
  group: Group;
  members: GroupMember[];
  commitments: Commitment[];
  reflections: Reflection[];
  currentUserId: string;
  inviteCandidates?: InviteCandidate[];
  pendingInviteUserIds?: string[];
}

/** Dates come as YYYY-MM-DD; reading them as UTC keeps them on the right day. */
const formatDate = (date: string) =>
  new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

// --- Reusable Sub-Components ---

interface CardProps {
  children: React.ReactNode;
  title: string;
  action?: React.ReactNode;
}

function Card({ children, title, action }: CardProps) {
  return (
    <section className="rounded-panel bg-surface p-5 sm:p-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const TargetView = ({ name, objective, onEditTarget, isCreator }: { name: string; objective: string | null; onEditTarget: () => void; isCreator: boolean }) => (
  <section className="mb-4 rounded-panel bg-accent p-6 text-white sm:p-10">
    <p className="text-lg sm:text-xl">{objective ? name : 'Your group'}</p>
    <h1 className="mt-2 max-w-4xl font-title text-4xl leading-none font-extrabold tracking-tighter text-balance sm:text-6xl">
      {objective || name}
    </h1>
    {isCreator && (
      <button
        type="button"
        onClick={onEditTarget}
        className="mt-6 inline-flex min-h-11 items-center rounded-control bg-white px-5 font-semibold text-accent hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        Edit group
      </button>
    )}
  </section>
);

// --- Hard Questions Pool ---
const HARD_QUESTIONS = [
  "Where did you let fear or comfort dictate your actions this week instead of your calling?",
  "What commitment did you avoid this week, and what was the real reason?",
  "If your group could see every hour of your week, what would you be embarrassed about?",
  "What is the one thing you know you should be doing but keep putting off?",
  "Where are you settling for good enough instead of pursuing excellence?",
  "What lie are you telling yourself to justify staying in your comfort zone?",
  "Who did you fail to serve this week because you were focused on yourself?",
  "What would change if you truly believed God was backing your mission?",
  "Where did you choose the easy path instead of the right path this week?",
  "What conversation are you avoiding that could unlock your next breakthrough?",
  "If you kept this exact pace for a year, would you be proud of where you end up?",
  "What habit is quietly sabotaging your progress that you haven't addressed?",
  "Where are you waiting for permission instead of taking initiative?",
  "What would your future self wish you had started this week?",
  "Are you spending your best energy on your highest priority, or just the loudest demand?",
  "What risk are you not taking because you're afraid of what people will think?",
  "Where have you been coasting on past momentum instead of building new momentum?",
  "What boundary do you need to set to protect your mission?",
  "Who in your life needs you to lead right now, and how are you showing up for them?",
  "What is the cost of inaction on the thing you've been delaying?",
  "Where did you let perfectionism become an excuse for not shipping?",
  "What does your calendar say about your real priorities versus your stated ones?",
  "If you had to teach someone what you learned from your failures this week, what would you say?",
  "What would radical obedience look like for you right now?",
  "Where are you playing it safe when God is calling you to be bold?",
  "What unresolved conflict is draining energy that should go toward your mission?",
  "Are you building something that matters, or just staying busy?",
  "What would you attempt if you knew you could not fail?",
  "Where did comparison steal your joy or momentum this week?",
  "What truth do you need to hear that nobody around you is willing to say?",
];

// --- Main Hub Component ---

export default function AccountabilityHub({ group, members, commitments: initialCommitments, reflections, currentUserId, inviteCandidates = [], pendingInviteUserIds = [] }: AccountabilityHubProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, rhythm, debrief
  const [commitments, setCommitments] = useState(initialCommitments);

  // Sync state when server data refreshes
  useEffect(() => {
    setCommitments(initialCommitments);
  }, [initialCommitments]);

  const [newCommitment, setNewCommitment] = useState('');
  const [newCommitmentDueDate, setNewCommitmentDueDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit commitment state
  const [editingCommitment, setEditingCommitment] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editDueDate, setEditDueDate] = useState('');

  // Rhythm configuration state
  const [rhythmFrequency, setRhythmFrequency] = useState(group.rhythm_config?.frequency || 'weekly');
  const [rhythmDay, setRhythmDay] = useState(group.rhythm_config?.day || 'Monday');
  const [rhythmDay2, setRhythmDay2] = useState(group.rhythm_config?.day2 || '');
  const [rhythmTime, setRhythmTime] = useState(group.rhythm_config?.time || '09:00');
  const [rhythmTime2, setRhythmTime2] = useState(group.rhythm_config?.time2 || '09:00');

  // Debrief reflection state
  const [reflectionNotes, setReflectionNotes] = useState('');
  const [isSavingReflection, setIsSavingReflection] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(() =>
    HARD_QUESTIONS[Math.floor(Math.random() * HARD_QUESTIONS.length)]
  );

  // Member management state
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [inviteSearch, setInviteSearch] = useState('');
  const [invitingUserId, setInvitingUserId] = useState<string | null>(null);
  const [sentInviteUserIds, setSentInviteUserIds] = useState<Set<string>>(new Set());

  // Edit target modal state
  const [showEditTargetModal, setShowEditTargetModal] = useState(false);
  const [editGroupName, setEditGroupName] = useState(group.name);
  const [editTargetObjective, setEditTargetObjective] = useState(group.target_objective || '');
  const [isSavingTarget, setIsSavingTarget] = useState(false);

  // Set up real-time subscription for commitments
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel('group-commitments')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'group_commitments',
          filter: `group_id=eq.${group.id}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            // Fetch the full commitment with user data
            supabase
              .from('group_commitments')
              .select('*')
              .eq('id', payload.new.id)
              .single()
              .then(async ({ data: commitment }) => {
                if (commitment) {
                  // Fetch user profile separately
                  const { data: userProfile } = await supabase
                    .from('user_profiles')
                    .select('full_name, avatar_url')
                    .eq('user_id', commitment.user_id)
                    .single()

                  const fullCommitment = {
                    ...commitment,
                    user: userProfile || { full_name: null, avatar_url: null }
                  }
                  setCommitments((prev) => [fullCommitment, ...prev]);
                }
              });
          } else if (payload.eventType === 'UPDATE') {
            setCommitments((prev) =>
              prev.map((c) =>
                c.id === payload.new.id
                  ? { ...c, ...payload.new }
                  : c
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setCommitments((prev) => prev.filter((c) => c.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [group.id]);

  const addCommitment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommitment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('commitment_text', newCommitment);
    formData.append('group_id', group.id);
    if (newCommitmentDueDate) {
      formData.append('due_date', newCommitmentDueDate);
    }

    const result = await createCommitment(formData);

    if (!result?.error) {
      setNewCommitment('');
      setNewCommitmentDueDate('');
      router.refresh();
    }
    setIsSubmitting(false);
  };

  const startEditingCommitment = (commitment: Commitment) => {
    setEditingCommitment(commitment.id);
    setEditText(commitment.commitment_text);
    setEditDueDate(commitment.due_date || '');
  };

  const cancelEditingCommitment = () => {
    setEditingCommitment(null);
    setEditText('');
    setEditDueDate('');
  };

  const saveEditCommitment = async (commitmentId: string) => {
    if (!editText.trim()) return;

    const formData = new FormData();
    formData.append('commitment_id', commitmentId);
    formData.append('commitment_text', editText);
    if (editDueDate) {
      formData.append('due_date', editDueDate);
    }

    try {
      await updateCommitment(formData);
      showToast('Commitment updated successfully', 'success');
      setEditingCommitment(null);
      setEditText('');
      setEditDueDate('');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update commitment', 'error');
    }
  };

  const toggleCommitmentStatus = async (commitmentId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'completed' ? 'active' : 'completed';
    const formData = new FormData();
    formData.append('commitment_id', commitmentId);
    formData.append('status', newStatus);

    try {
      const result = await updateCommitmentStatus(formData);
      if (result?.error) {
        showToast(result.error, 'error');
        return;
      }
      router.refresh();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update commitment status', 'error');
    }
  };

  const saveRhythm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('frequency', rhythmFrequency);
    formData.append('day', rhythmDay);
    if (rhythmFrequency === 'biweekly' && rhythmDay2) {
      formData.append('day2', rhythmDay2);
      formData.append('time2', rhythmTime2);
    }
    formData.append('time', rhythmTime);
    formData.append('group_id', group.id);

    try {
      await updateRhythmConfig(formData);
      showToast('Rhythm configuration saved successfully!', 'success');
      router.refresh();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to save rhythm configuration', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddToGoogleCalendar = () => {
    const attendeeEmails = members.filter(m => m.email).map(m => m.email as string);
    const config = {
      frequency: rhythmFrequency as 'weekly' | 'biweekly',
      day: rhythmDay,
      time: rhythmTime,
      ...(rhythmFrequency === 'biweekly' && rhythmDay2 ? { day2: rhythmDay2, time2: rhythmTime2 } : {}),
    };
    const urls = generateGoogleCalendarUrls(group.name, config, attendeeEmails);
    urls.forEach(url => window.open(url, '_blank'));
  };

  const handleDownloadICS = () => {
    const attendees = members
      .filter(m => m.email)
      .map(m => ({ name: m.full_name || 'Member', email: m.email as string }));
    const config = {
      frequency: rhythmFrequency as 'weekly' | 'biweekly',
      day: rhythmDay,
      time: rhythmTime,
      ...(rhythmFrequency === 'biweekly' && rhythmDay2 ? { day2: rhythmDay2, time2: rhythmTime2 } : {}),
    };
    const icsContent = generateICSFile(group.name, config, attendees);
    downloadICSFile(icsContent, `${group.name.replace(/\s+/g, '-')}-accountability-meeting`);
    showToast('Calendar file downloaded!', 'success');
  };

  const saveDebriefReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionNotes.trim()) return;

    setIsSavingReflection(true);
    const formData = new FormData();
    formData.append('reflection_notes', reflectionNotes);
    formData.append('hard_question_response', currentQuestion);
    formData.append('group_id', group.id);

    try {
      await saveReflection(formData);
      showToast('Reflection saved successfully!', 'success');
      setReflectionNotes('');
      setCurrentQuestion(HARD_QUESTIONS[Math.floor(Math.random() * HARD_QUESTIONS.length)]);
      router.refresh();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to save reflection', 'error');
    } finally {
      setIsSavingReflection(false);
    }
  };

  const handleRemoveMember = async (memberUserId: string) => {
    if (!confirm('Are you sure you want to remove this member from the group?')) return;

    const formData = new FormData();
    formData.append('member_user_id', memberUserId);
    formData.append('group_id', group.id);

    try {
      await removeMember(formData);
      showToast('Member removed successfully', 'success');
      router.refresh();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to remove member', 'error');
    }
  };

  const handleTransferOwnership = async (newOwnerId: string) => {
    if (!confirm('Are you sure you want to transfer group ownership? You will no longer be able to manage the group.')) return;

    const formData = new FormData();
    formData.append('new_owner_id', newOwnerId);
    formData.append('group_id', group.id);

    try {
      await transferOwnership(formData);
      showToast('Ownership transferred successfully', 'success');
      setShowMemberModal(false);
      router.refresh();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to transfer ownership', 'error');
    }
  };

  const handleInviteUser = async (candidate: InviteCandidate) => {
    if (invitingUserId) return;
    setInvitingUserId(candidate.user_id);
    try {
      const result = await sendGroupInvitation(candidate.user_id, group.id);
      if (result.error) {
        showToast(result.error, 'error');
      } else {
        setSentInviteUserIds(prev => new Set(prev).add(candidate.user_id));
        showToast(`Invitation sent to ${candidate.full_name || 'member'}!`, 'success');
        router.refresh();
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to send invitation', 'error');
    } finally {
      setInvitingUserId(null);
    }
  };

  const inviteResults = useMemo(
    () => filterInviteCandidates(inviteCandidates, inviteSearch, members.map(m => m.user_id)),
    [inviteCandidates, inviteSearch, members]
  );

  const activeCommitments = useMemo(
    () => commitments.filter(c => c.status === 'active'),
    [commitments]
  );

  const completionRate = useMemo(() => {
    if (commitments.length === 0) return 0;
    const completed = commitments.filter(c => c.status === 'completed').length;
    return Math.round((completed / commitments.length) * 100);
  }, [commitments]);

  return (
    <div className="min-h-screen bg-page">
      <ToastContainer />
      <div className="max-w-6xl mx-auto px-2 sm:px-8 py-2 sm:py-6">

        {/* 1. THE VISUAL DASHBOARD (TARGET VIEW) */}
        <TargetView
          name={group.name}
          objective={group.target_objective}
          onEditTarget={() => setShowEditTargetModal(true)}
          isCreator={group.created_by === currentUserId}
        />

        {/* Group Settings */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SegmentedControl
            label="Section"
            value={activeTab}
            onChange={setActiveTab}
            options={[
              { value: 'dashboard', label: 'This week' },
              { value: 'rhythm', label: 'Meetings' },
              { value: 'debrief', label: 'Reflect' },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => setShowMemberModal(true)}>
              Members ({members.length})
            </Button>

            <form action={async () => void await leaveGroup(group.id)}>
              <button
                type="submit"
                className="min-h-11 px-3 font-semibold text-ink-muted underline underline-offset-4 hover:text-ink"
                onClick={(e) => {
                  if (!confirm('Are you sure you want to leave this group?')) {
                    e.preventDefault();
                  }
                }}
              >
                Leave group
              </button>
            </form>
          </div>
        </div>

        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

            {/* 2. COMMITMENT MAP (THE SPACE) */}
            <div className="lg:col-span-2 space-y-6">
              <Card
                title="Commitments"
                action={
                  <span className="text-ink-muted">
                    {activeCommitments.length} to do
                  </span>
                }
              >
                {/* Fast Entry (Under 10s test) */}
                <form onSubmit={addCommitment} className="space-y-3 mb-6">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="What will you do this week?"
                      aria-label="New commitment"
                      className="flex-1 min-w-0 rounded-control border border-rule-strong bg-surface px-4 py-2 focus-visible:outline-2 focus-visible:outline-accent"
                      value={newCommitment}
                      onChange={(e) => setNewCommitment(e.target.value)}
                      disabled={isSubmitting}
                    />
                    <Button type="submit" disabled={isSubmitting}>
                      Add
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <label htmlFor="new-due-date" className="text-sm text-ink-muted">Due date (optional)</label>
                    <input
                      id="new-due-date"
                      type="date"
                      value={newCommitmentDueDate}
                      onChange={(e) => setNewCommitmentDueDate(e.target.value)}
                      className="text-sm rounded-control border border-rule-strong bg-surface px-2 py-1 focus-visible:outline-2 focus-visible:outline-accent"
                      disabled={isSubmitting}
                    />
                  </div>
                </form>

                <div className="divide-y divide-rule border-y border-rule">
                  {commitments.length === 0 ? (
                    <p className="text-center text-ink-muted py-8">No commitments yet. Add your first one above.</p>
                  ) : (
                    commitments.map((c) => {
                      const userName = c.user_id === currentUserId ? 'You' : (c.user?.full_name || 'Unknown');
                      const isEditing = editingCommitment === c.id;

                      return (
                        <div key={c.id} className="py-3">
                          {isEditing ? (
                            <div className="space-y-2">
                              <input
                                type="text"
                                aria-label="Commitment"
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                className="w-full rounded-control border border-rule-strong bg-surface px-3 py-2 focus-visible:outline-2 focus-visible:outline-accent text-sm"
                              />
                              <div className="flex items-center gap-2">
                                <label htmlFor={`due-${c.id}`} className="text-sm text-ink-muted">Due date</label>
                                <input
                                  id={`due-${c.id}`}
                                  type="date"
                                  value={editDueDate}
                                  onChange={(e) => setEditDueDate(e.target.value)}
                                  className="text-sm rounded-control border border-rule-strong bg-surface px-2 py-1 focus-visible:outline-2 focus-visible:outline-accent"
                                />
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => saveEditCommitment(c.id)}
                                  className="text-xs px-3 py-1.5 bg-accent text-white rounded-control hover:bg-accent-hover"
                                >
                                  Save
                                </button>
                                <button
                                  onClick={cancelEditingCommitment}
                                  className="text-xs px-3 py-1.5 bg-rule text-ink rounded-control hover:bg-rule"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3 flex-1">
                                {c.user_id === currentUserId ? (
                                  <button
                                    type="button"
                                    onClick={() => toggleCommitmentStatus(c.id, c.status)}
                                    aria-pressed={c.status === 'completed'}
                                    aria-label={`Done: ${c.commitment_text}`}
                                    className={`w-8 h-8 shrink-0 rounded-[10px] border-2 flex items-center justify-center transition ${c.status === 'completed' ? 'bg-accent border-accent' : 'border-rule-strong hover:border-accent'
                                      }`}
                                  >
                                    {c.status === 'completed' && <Check aria-hidden="true" className="w-5 h-5 text-white" />}
                                  </button>
                                ) : (
                                  <div
                                    className={`w-8 h-8 shrink-0 rounded-[10px] border-2 flex items-center justify-center ${c.status === 'completed' ? 'bg-accent border-accent' : 'border-rule-strong'
                                      }`}
                                  >
                                    {c.status === 'completed' && <Check aria-hidden="true" className="w-5 h-5 text-white" />}
                                  </div>
                                )}
                                <div className="flex-1">
                                  <p className={`text-lg leading-snug font-semibold ${c.status === 'completed' ? 'line-through text-ink-muted' : ''}`}>
                                    {c.commitment_text}
                                  </p>
                                  <p className="mt-0.5 text-sm text-ink-muted">
                                    {userName}
                                    {c.due_date && `, due ${formatDate(c.due_date)}`}
                                    {c.status === 'completed' && ', done'}
                                  </p>
                                </div>
                              </div>
                              {c.user_id === currentUserId && (
                                <button
                                  onClick={() => startEditingCommitment(c)}
                                  className="ml-2 rounded-control px-3 py-2 font-semibold text-accent hover:bg-accent-wash"
                                >
                                  Edit
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </Card>
            </div>

            {/* Sidebar Stats / Logistics Quick-View */}
            <div className="space-y-4">
              <Card title="When you meet">
                {group.rhythm_config ? (
                  <div>
                    <p className="text-lg font-bold">{group.rhythm_config.frequency === 'biweekly' ? 'Twice a week' : 'Every week'}</p>
                    <p className="text-ink-muted">
                      {(() => {
                        const fmt = (t: string) => {
                          const [h, m] = t.split(':');
                          const hour = parseInt(h);
                          return `${hour % 12 || 12}:${m || '00'} ${hour >= 12 ? 'PM' : 'AM'}`;
                        };
                        const rc = group.rhythm_config!;
                        if (rc.day2) {
                          return `${rc.day}s at ${fmt(rc.time)} and ${rc.day2}s at ${fmt(rc.time2 || rc.time)}`;
                        }
                        return `${rc.day}s at ${fmt(rc.time)}`;
                      })()}
                    </p>
                    <Button variant="secondary" size="sm" className="mt-4" onClick={() => setActiveTab('rhythm')}>
                      Change
                    </Button>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm text-ink-muted">No meeting time yet</p>
                    <p className="text-xs text-ink-muted mt-2">Set one under Meetings.</p>
                  </div>
                )}
              </Card>

              <Card title="Progress">
                <div className="space-y-4">
                  <div>
                    <div className="mb-1.5 flex justify-between">
                      <span>Commitments done</span>
                      <span>{completionRate}%</span>
                    </div>
                    <div className="w-full bg-accent-wash h-3 rounded-full overflow-hidden">
                      <div className="bg-accent h-full transition-all" style={{ width: `${completionRate}%` }} />
                    </div>
                  </div>
                  <div className="flex -space-x-2">
                    {members.slice(0, 5).map((member) => (
                      <span key={member.user_id} className="rounded-full border-2 border-white">
                        <Avatar name={member.full_name || '?'} src={member.avatar_url} size={36} />
                      </span>
                    ))}
                    {members.length > 5 && (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-accent text-xs font-bold text-white">
                        +{members.length - 5}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )
        }

        {
          activeTab === 'rhythm' && (
            <div className="max-w-2xl">
              <Card title="When you meet">
                <p className="text-ink-muted text-sm mb-6">Pick a time your group can keep.</p>

                <form onSubmit={saveRhythm} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      aria-pressed={rhythmFrequency === 'weekly'}
                      onClick={() => setRhythmFrequency('weekly')}
                      className={`p-4 text-left rounded-control border-2 cursor-pointer transition ${rhythmFrequency === 'weekly'
                        ? 'border-accent bg-accent-wash'
                        : 'border-rule hover:border-rule'
                        }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className={`font-bold ${rhythmFrequency === 'weekly' ? 'text-accent' : ''}`}>Weekly</h4>
                        {rhythmFrequency === 'weekly' && <CheckCircle2 className="w-5 h-5 text-accent" />}
                      </div>
                      <p className="text-sm text-ink-muted">One day each week.</p>
                    </button>
                    <button
                      type="button"
                      aria-pressed={rhythmFrequency === 'biweekly'}
                      onClick={() => setRhythmFrequency('biweekly')}
                      className={`p-4 text-left rounded-control border-2 cursor-pointer transition ${rhythmFrequency === 'biweekly'
                        ? 'border-accent bg-accent-wash'
                        : 'border-rule hover:border-rule'
                        }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className={`font-bold ${rhythmFrequency === 'biweekly' ? 'text-accent' : ''}`}>Twice a week</h4>
                        {rhythmFrequency === 'biweekly' && <CheckCircle2 className="w-5 h-5 text-accent" />}
                      </div>
                      <p className="text-sm text-ink-muted">Two days each week.</p>
                    </button>
                  </div>

                  <div className="space-y-4">
                    <p className="font-semibold">
                      {rhythmFrequency === 'biweekly' ? 'Days and times' : 'Day and time'}
                    </p>
                    <div className="flex gap-2">
                      <select
                        aria-label="Day"
                        value={rhythmDay}
                        onChange={(e) => {
                          setRhythmDay(e.target.value);
                          if (rhythmDay2 === e.target.value) setRhythmDay2('');
                        }}
                        className="flex-1 min-w-0 rounded-control border border-rule-strong bg-surface px-3 min-h-11"
                      >
                        {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(d => (
                          <option key={d}>{d}</option>
                        ))}
                      </select>
                      <input
                        type="time"
                        aria-label="Time"
                        value={rhythmTime}
                        onChange={(e) => setRhythmTime(e.target.value)}
                        className="flex-1 min-w-0 rounded-control border border-rule-strong bg-surface px-3 min-h-11"
                      />
                    </div>
                    {rhythmFrequency === 'biweekly' && (
                      <div>
                        <p className="mb-1 text-sm text-ink-muted">Second day</p>
                        <div className="flex gap-2">
                          <select
                            aria-label="Second day"
                            value={rhythmDay2}
                            onChange={(e) => setRhythmDay2(e.target.value)}
                            className="flex-1 min-w-0 rounded-control border border-rule-strong bg-surface px-3 min-h-11"
                          >
                            <option value="">Choose a day</option>
                            {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
                              .filter(d => d !== rhythmDay)
                              .map(d => <option key={d}>{d}</option>)}
                          </select>
                          <input
                            type="time"
                            aria-label="Time on the second day"
                            value={rhythmTime2}
                            onChange={(e) => setRhythmTime2(e.target.value)}
                            disabled={!rhythmDay2}
                            className="flex-1 min-w-0 rounded-control border border-rule-strong bg-surface px-3 min-h-11 disabled:opacity-40"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || group.created_by !== currentUserId}
                    className="w-full bg-accent text-white py-3 rounded-control font-semibold hover:bg-accent-hover transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Saving...' : 'Save meeting time'}
                  </button>
                  {group.created_by !== currentUserId && (
                    <p className="text-xs text-ink-muted text-center">Only the group creator can change the rhythm</p>
                  )}
                </form>

                {/* Calendar Integration */}
                {group.rhythm_config && (
                  <div className="mt-4 space-y-3">
                    <p className="text-xs text-ink-muted text-center">Add to your calendar:</p>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={handleAddToGoogleCalendar}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 border border-rule rounded-control hover:bg-accent-wash transition text-sm font-medium text-ink"
                      >
                        <Calendar className="w-4 h-4" />
                        Google Calendar
                      </button>
                      <button
                        onClick={handleDownloadICS}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 border border-rule rounded-control hover:bg-accent-wash transition text-sm font-medium text-ink"
                      >
                        <Download className="w-4 h-4" />
                        Download .ics
                      </button>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          )
        }

        {
          activeTab === 'debrief' && (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <div className="space-y-4 rounded-panel bg-pray p-6 sm:p-8">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">A hard question</p>
                      <button
                        type="button"
                        onClick={() => setCurrentQuestion(HARD_QUESTIONS[Math.floor(Math.random() * HARD_QUESTIONS.length)])}
                        className="rounded-control px-3 py-2 font-semibold underline underline-offset-4"
                      >
                        Ask me another
                      </button>
                    </div>
                    <h2 className="text-3xl leading-tight font-bold tracking-tight text-balance">{currentQuestion}</h2>

                    <form onSubmit={saveDebriefReflection} className="space-y-3">
                      <textarea
                        value={reflectionNotes}
                        onChange={(e) => setReflectionNotes(e.target.value)}
                        aria-label="Your reflection"
                        className="w-full rounded-control border border-rule-strong bg-surface p-3 min-h-[120px] focus-visible:outline-2 focus-visible:outline-accent resize-none"
                        disabled={isSavingReflection}
                      />
                      <div className="flex items-center justify-between">
                        <button
                          type="submit"
                          disabled={isSavingReflection || !reflectionNotes.trim()}
                          className="flex items-center gap-2 text-sm bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-control transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isSavingReflection ? 'Saving...' : 'Save Reflection'}
                        </button>
                        <span className="text-sm">Only your group sees this</span>
                      </div>
                    </form>
                  </div>
                </div>

                <div className="rounded-panel bg-surface p-6 sm:p-8">
                  <h2 className="mb-4 text-2xl font-bold tracking-tight">Still to do</h2>

                  {activeCommitments.length === 0 ? (
                    <p className="text-center text-ink-muted py-8">Every commitment is done.</p>
                  ) : (
                    activeCommitments.map(c => (
                      <div key={c.id} className="flex items-center justify-between gap-3 border-t border-rule py-3">
                        <span className="text-lg font-semibold">{c.commitment_text}</span>
                        {c.user_id === currentUserId && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => toggleCommitmentStatus(c.id, c.status)}
                              className="rounded-control px-3 py-2 font-semibold text-accent hover:bg-accent-wash"
                            >
                              Mark as done
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Past Reflections */}
              <div className="mt-4 rounded-panel bg-surface p-6 sm:p-8">
                <h2 className="mb-2 text-2xl font-bold tracking-tight">Reflections</h2>
                {reflections.length === 0 ? (
                  <p className="text-ink-muted">No reflections yet. Yours can be the first.</p>
                ) : (
                  <div className="divide-y divide-rule">
                    {reflections.map((r) => (
                      <div key={r.id} className="py-5">
                        <div className="flex items-center gap-3 mb-3">
                          <Avatar name={r.user.full_name || '?'} src={r.user.avatar_url} size={36} />
                          <div>
                            <p className="text-sm font-semibold text-ink">
                              {r.facilitator_id === currentUserId ? 'You' : (r.user.full_name || 'Unknown')}
                            </p>
                            <p className="text-sm text-ink-muted">
                              {formatDate(r.session_date)}
                            </p>
                          </div>
                        </div>
                        {r.hard_question_response && (
                          <p className="mb-1 text-ink-muted">{r.hard_question_response}</p>
                        )}
                        <p className="text-lg whitespace-pre-wrap">{r.reflection_notes}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )
        }

      </div >

      {/* Member Management Modal */}
      {
        showMemberModal && (
          <div className="fixed inset-0 bg-ink/60 flex items-center justify-center z-50 p-4">
            <div className="bg-surface rounded-panel max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
              <div className="p-6 border-b border-rule flex justify-between items-center">
                <h2 className="text-2xl tracking-tight font-bold">
                  Members
                </h2>
                <button
                  onClick={() => { setShowMemberModal(false); setInviteSearch(''); }}
                  aria-label="Close"
                  className="p-2 hover:bg-accent-wash rounded-control transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-3">
                  {members.map((member) => (
                    <div key={member.user_id} className="flex items-center justify-between p-4 bg-page rounded-control">
                      <div className="flex items-center gap-3">
                        <Avatar name={member.full_name || '?'} src={member.avatar_url} size={48} />
                        <div>
                          <p className="font-semibold">{member.full_name || 'Unknown'}</p>
                          <p className="text-xs text-ink-muted">
                            {member.user_id === group.created_by && 'Started this group'}
                            {member.user_id === currentUserId && ' (You)'}
                          </p>
                        </div>
                      </div>

                      {group.created_by === currentUserId && member.user_id !== currentUserId && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleTransferOwnership(member.user_id)}
                            className="rounded-control px-3 py-2 text-sm font-semibold text-accent hover:bg-accent-wash"
                          >
                            Make Owner
                          </button>
                          <button
                            onClick={() => handleRemoveMember(member.user_id)}
                            className="rounded-control px-3 py-2 text-sm font-semibold text-accent hover:bg-accent-wash"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4 border-t border-rule p-4 sm:p-6">
                {group.created_by === currentUserId && (
                  <div>
                    <label htmlFor="invite-search" className="mb-1.5 block text-sm font-semibold">
                      Invite Members
                    </label>
                    <input
                      id="invite-search"
                      type="search"
                      value={inviteSearch}
                      onChange={(e) => setInviteSearch(e.target.value)}
                      placeholder="Search members by name..."
                      autoComplete="off"
                      className="min-h-11 w-full rounded-control border border-rule-strong bg-surface px-3 text-base placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                    />
                    {inviteSearch.trim() && (
                      inviteResults.length === 0 ? (
                        <p role="status" className="py-3 text-ink-muted">No matching members found.</p>
                      ) : (
                        <ul className="mt-2 max-h-48 divide-y divide-rule overflow-y-auto">
                          {inviteResults.map((candidate) => (
                            <li key={candidate.user_id} className="flex items-center gap-3 py-2">
                              <Avatar name={candidate.full_name || 'Member'} src={candidate.avatar_url} size={36} />
                              <span className="min-w-0 flex-1 font-semibold break-words">{candidate.full_name || 'Member'}</span>
                              {pendingInviteUserIds.includes(candidate.user_id) || sentInviteUserIds.has(candidate.user_id) ? (
                                <span className="px-3 text-ink-muted">Invited</span>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  aria-label={`Invite ${candidate.full_name || 'member'}`}
                                  onClick={() => handleInviteUser(candidate)}
                                  disabled={invitingUserId !== null}
                                  pendingLabel={invitingUserId === candidate.user_id && 'Inviting'}
                                >
                                  Invite
                                </Button>
                              )}
                            </li>
                          ))}
                        </ul>
                      )
                    )}
                  </div>
                )}
                <a
                  href="/directory"
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-accent text-white rounded-control hover:bg-accent-hover transition font-semibold"
                >
                  Invite Members from Directory
                </a>
              </div>
            </div>
          </div>
        )
      }

      {/* Edit Target Modal */}
      {
        showEditTargetModal && (
          <div className="fixed inset-0 bg-ink/60 flex items-center justify-center z-50 p-4">
            <div className="bg-surface rounded-panel max-w-lg w-full overflow-hidden">
              <div className="p-6 border-b border-rule flex justify-between items-center">
                <h2 className="text-2xl tracking-tight font-bold">
                  Edit group
                </h2>
                <button
                  onClick={() => setShowEditTargetModal(false)}
                  aria-label="Close"
                  className="p-2 hover:bg-accent-wash rounded-control transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!editGroupName.trim() || !editTargetObjective.trim()) return;

                  setIsSavingTarget(true);
                  const formData = new FormData();
                  formData.append('group_id', group.id);
                  formData.append('name', editGroupName);
                  formData.append('target_objective', editTargetObjective);

                  const result = await updateGroup(formData);

                  if (result?.error) {
                    showToast(result.error, 'error');
                  } else {
                    showToast('Group updated successfully!', 'success');
                    setShowEditTargetModal(false);
                    router.refresh();
                  }
                  setIsSavingTarget(false);
                }}
                className="p-6 space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">
                    Group Name
                  </label>
                  <input
                    type="text"
                    value={editGroupName}
                    onChange={(e) => setEditGroupName(e.target.value)}
                    className="w-full rounded-control border border-rule-strong bg-surface px-4 py-2.5 focus-visible:outline-2 focus-visible:outline-accent"
                    placeholder="Group name"
                    required
                    disabled={isSavingTarget}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink mb-1">
                    Primary Objective
                  </label>
                  <textarea
                    value={editTargetObjective}
                    onChange={(e) => setEditTargetObjective(e.target.value)}
                    className="w-full rounded-control border border-rule-strong bg-surface px-4 py-2.5 focus-visible:outline-2 focus-visible:outline-accent resize-none min-h-[100px]"
                    placeholder="What is your group working towards?"
                    required
                    disabled={isSavingTarget}
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={isSavingTarget}
                    className="flex-1 bg-accent text-white py-2.5 rounded-control font-semibold hover:bg-accent-hover transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSavingTarget ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEditTargetModal(false)}
                    disabled={isSavingTarget}
                    className="px-4 py-2.5 bg-rule text-ink rounded-control hover:bg-rule transition font-medium disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )
      }
    </div >
  );
}
