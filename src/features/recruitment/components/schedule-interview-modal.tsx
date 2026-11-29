'use client';

import React, { useState } from 'react';
import { Calendar, Clock, Video, X, Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { Application, MeetingMode } from '@/types/database';

interface ScheduleInterviewModalProps {
  application: Application;
  isOpen: boolean;
  onClose: () => void;
  onScheduled: () => void;
}

export function ScheduleInterviewModal({
  application,
  isOpen,
  onClose,
  onScheduled,
}: ScheduleInterviewModalProps) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('11:00');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [meetingMode, setMeetingMode] = useState<MeetingMode>('google_meet');
  const [meetingUrl, setMeetingUrl] = useState('');
  const [instructions, setInstructions] = useState('');
  const [interviewerName, setInterviewerName] = useState('Partnership Director');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!date || !time) {
      setError('Please select both an interview date and time.');
      return;
    }

    setIsSubmitting(true);

    try {
      const scheduledDateTime = new Date(`${date}T${time}:00`);
      const supabase = getSupabaseBrowserClient();

      if (supabase) {
        // 1. Insert interview schedule record
        const { error: interviewError } = await supabase.from('interview_schedules').insert({
          application_id: application.id,
          scheduled_at: scheduledDateTime.toISOString(),
          timezone,
          meeting_mode: meetingMode,
          meeting_url: meetingUrl.trim() || 'https://meet.google.com/usolve-partner-session',
          additional_instructions: instructions.trim() || null,
          interviewer_name: interviewerName.trim() || null,
          status: 'scheduled',
        });

        if (interviewError) throw new Error(interviewError.message);

        // 2. Update application status
        await supabase
          .from('applications')
          .update({
            status: 'interview_scheduled',
            reviewed_at: new Date().toISOString(),
          })
          .eq('id', application.id);

        // 3. Log event
        await supabase.from('application_events').insert({
          application_id: application.id,
          event_type: 'interview_scheduled',
          previous_status: application.status,
          new_status: 'interview_scheduled',
          notes: `Interview booked for ${scheduledDateTime.toLocaleDateString()} at ${time} (${timezone}) via ${meetingMode}.`,
        });

        // 4. Dispatch transactional interview invitation email
        try {
          await fetch('/api/email/interview', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              candidateName: application.full_name,
              candidateEmail: application.email,
              applicationNumber: application.application_number,
              scheduledAt: scheduledDateTime.toLocaleString('en-IN', {
                dateStyle: 'full',
                timeStyle: 'short',
              }),
              meetingMode,
              meetingUrl: meetingUrl || 'https://meet.google.com/usolve-partner-session',
              timezone,
              instructions,
            }),
          });
        } catch (emailErr) {
          console.warn('Interview email dispatch failed:', emailErr);
        }

        // 5. Log email audit
        await supabase.from('email_delivery_logs').insert({
          recipient_email: application.email,
          email_type: 'interview_invitation',
          subject: 'USolve Growth Associate Selection Meeting Invitation',
          status: 'sent',
          metadata: {
            application_number: application.application_number,
            scheduled_at: scheduledDateTime.toISOString(),
            timezone,
            meeting_url: meetingUrl || 'https://meet.google.com/usolve-partner-session',
          },
        });
      }

      onScheduled();
      onClose();
    } catch (err: any) {
      console.error('Failed to schedule interview:', err);
      setError(err.message || 'Failed to schedule interview. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in-50">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-elevated">
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-foreground">Schedule Selection Interview</h3>
              <p className="text-xs text-muted-foreground">{application.full_name} ({application.application_number})</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs">
              {error}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Meeting Date</label>
              <Input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Meeting Time</label>
              <Input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Candidate Timezone</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-md border border-input bg-background p-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST • UTC+5:30)</option>
                <option value="Asia/Dubai">Asia/Dubai (GST • UTC+4:00)</option>
                <option value="Europe/London">Europe/London (GMT/BST)</option>
                <option value="America/New_York">America/New_York (EST • UTC-5:00)</option>
                <option value="America/Los_Angeles">America/Los_Angeles (PST • UTC-8:00)</option>
                <option value="Asia/Singapore">Asia/Singapore (SGT • UTC+8:00)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Meeting Platform</label>
              <select
                value={meetingMode}
                onChange={(e) => setMeetingMode(e.target.value as MeetingMode)}
                className="w-full rounded-md border border-input bg-background p-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="google_meet">Google Meet (Recommended)</option>
                <option value="zoom">Zoom Video</option>
                <option value="phone">Direct Phone Call</option>
                <option value="in_person">In-Person at USolve Office</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">Meeting Link / Video URL</label>
            <Input
              placeholder="https://meet.google.com/abc-defg-hij"
              value={meetingUrl}
              onChange={(e) => setMeetingUrl(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">Candidate Prep Instructions (Optional)</label>
            <textarea
              rows={2}
              placeholder="e.g. Please review our service pitch decks and prepare an overview of your local business network..."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full rounded-md border border-input bg-background p-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-border/60">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" size="sm" className="gap-1.5" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Booking Session...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  Confirm & Send Invitation Email
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
