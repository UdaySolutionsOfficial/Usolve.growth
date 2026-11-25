'use client';

import React, { useState } from 'react';
import { X, Calendar, Clock, Video, Globe, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Prospect, MeetingMode } from '@/types/database';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';

interface CrmMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  prospect: Prospect;
  onSuccess: () => void;
}

export function CrmMeetingModal({
  isOpen,
  onClose,
  prospect,
  onSuccess,
}: CrmMeetingModalProps) {
  const { user, profile } = useAuth();
  const [title, setTitle] = useState(`Discovery Call — ${prospect.customer_name}`);
  const [meetingDate, setMeetingDate] = useState('');
  const [meetingTime, setMeetingTime] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [meetingMode, setMeetingMode] = useState<MeetingMode>('google_meet');
  const [meetingUrl, setMeetingUrl] = useState('');
  const [associateNotes, setAssociateNotes] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!meetingDate || !meetingTime) {
      setErrorMsg('Please select a meeting date and time.');
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error('Database client unavailable.');

      const scheduledAtIso = new Date(`${meetingDate}T${meetingTime}`).toISOString();

      // 1. Insert meeting into crm_meetings
      const { error: meetErr } = await supabase.from('crm_meetings').insert({
        prospect_id: prospect.id,
        title: title.trim(),
        meeting_date: scheduledAtIso,
        timezone,
        meeting_mode: meetingMode,
        meeting_url: meetingUrl.trim() || null,
        scheduled_by: user?.id || null,
        associate_visible_notes: associateNotes.trim() || null,
        internal_admin_notes: internalNotes.trim() || null,
      });

      if (meetErr) throw meetErr;

      // 2. Update prospect status to meeting_scheduled
      await supabase
        .from('prospects')
        .update({
          status: 'meeting_scheduled',
          updated_at: new Date().toISOString(),
        })
        .eq('id', prospect.id);

      // 3. Log referral event
      await supabase.from('referral_events').insert({
        prospect_id: prospect.id,
        event_type: 'meeting_scheduled',
        previous_status: prospect.status,
        new_status: 'meeting_scheduled',
        actor_id: user?.id || null,
        actor_role: 'admin',
        public_notes: `Client discovery meeting scheduled for ${meetingDate} at ${meetingTime} (${timezone}).`,
      });

      // 4. Notify Associate
      await supabase.from('notifications').insert({
        recipient_id: prospect.referrer_id,
        title: `Meeting Booked: ${prospect.customer_name}`,
        message: `A client meeting has been scheduled with ${prospect.customer_name} for ${meetingDate} at ${meetingTime}.`,
        type: 'meeting_scheduled',
        related_prospect_id: prospect.id,
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to schedule client meeting.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Schedule Client Meeting</h2>
              <p className="text-xs text-muted-foreground">
                Set meeting for <strong className="text-foreground">{prospect.customer_name}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs">
          <div>
            <label className="font-semibold text-foreground">Meeting Title *</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-foreground">Date *</label>
              <Input
                type="date"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                className="mt-1 text-xs"
                required
              />
            </div>
            <div>
              <label className="font-semibold text-foreground">Time *</label>
              <Input
                type="time"
                value={meetingTime}
                onChange={(e) => setMeetingTime(e.target.value)}
                className="mt-1 text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-foreground">Meeting Mode *</label>
              <select
                value={meetingMode}
                onChange={(e) => setMeetingMode(e.target.value as MeetingMode)}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="google_meet">Google Meet</option>
                <option value="zoom">Zoom</option>
                <option value="phone">Phone Call</option>
                <option value="in_person">In-Person Meeting</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-foreground">Timezone</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="Asia/Kolkata">IST (Asia/Kolkata)</option>
                <option value="America/New_York">EST (America/New_York)</option>
                <option value="America/Los_Angeles">PST (America/Los_Angeles)</option>
                <option value="Europe/London">GMT/BST (Europe/London)</option>
                <option value="Asia/Dubai">GST (Asia/Dubai)</option>
                <option value="Asia/Singapore">SGT (Asia/Singapore)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-semibold text-foreground">Video / Meeting URL</label>
            <Input
              value={meetingUrl}
              onChange={(e) => setMeetingUrl(e.target.value)}
              placeholder="https://meet.google.com/xxx-xxxx-xxx"
              className="mt-1 text-xs"
            />
          </div>

          <div>
            <label className="font-semibold text-foreground">Associate Visible Instructions</label>
            <Input
              value={associateNotes}
              onChange={(e) => setAssociateNotes(e.target.value)}
              placeholder="e.g. Sales engineer joined call; client will review proposal by Friday"
              className="mt-1 text-xs"
            />
          </div>

          <div>
            <label className="font-semibold text-foreground">Internal Admin Notes (Strictly Confidential)</label>
            <textarea
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              rows={2}
              placeholder="Internal pricing thoughts, deal risks, or stakeholder dynamics..."
              className="mt-1 w-full rounded-md border border-input bg-background p-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-border/60">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} size="sm">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} size="sm" className="gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              {isSubmitting ? 'Booking...' : 'Book Meeting'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
