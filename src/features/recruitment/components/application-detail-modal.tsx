'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Globe,
  Briefcase,
  GraduationCap,
  Calendar,
  Clock,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  FileText,
  History,
  MessageSquare,
  ShieldCheck,
  UserPlus,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type {
  Application,
  ApplicationEvent,
  ApplicationNote,
  ApplicationStatus,
} from '@/types/database';
import { formatDate } from '@/lib/utils/formatters';
import { ScheduleInterviewModal } from './schedule-interview-modal';

interface ApplicationDetailModalProps {
  application: Application | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdated: () => void;
  onAcceptCandidate?: (app: Application) => void;
}

export function ApplicationDetailModal({
  application,
  isOpen,
  onClose,
  onStatusUpdated,
  onAcceptCandidate,
}: ApplicationDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'notes' | 'history'>('profile');
  const [notes, setNotes] = useState<ApplicationNote[]>([]);
  const [events, setEvents] = useState<ApplicationEvent[]>([]);
  const [newNote, setNewNote] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showInterviewModal, setShowInterviewModal] = useState(false);

  useEffect(() => {
    if (!application || !isOpen) return;

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      // Fetch Notes
      supabase
        .from('application_notes')
        .select('*')
        .eq('application_id', application.id)
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          if (data) setNotes(data as ApplicationNote[]);
        });

      // Fetch Events
      supabase
        .from('application_events')
        .select('*')
        .eq('application_id', application.id)
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          if (data) setEvents(data as ApplicationEvent[]);
        });
    }
  }, [application, isOpen]);

  if (!isOpen || !application) return null;

  const handleStatusChange = async (newStatus: ApplicationStatus, notesText?: string) => {
    setIsUpdatingStatus(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase
          .from('applications')
          .update({
            status: newStatus,
            reviewed_at: new Date().toISOString(),
          })
          .eq('id', application.id);

        await supabase.from('application_events').insert({
          application_id: application.id,
          event_type: 'status_change',
          previous_status: application.status,
          new_status: newStatus,
          notes: notesText || `Status updated to ${newStatus}.`,
        });
      }
      onStatusUpdated();
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    setIsAddingNote(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('application_notes')
          .insert({
            application_id: application.id,
            author_id: '00000000-0000-0000-0000-000000000001', // Admin
            author_name: 'Administrator',
            content: newNote.trim(),
          })
          .select()
          .single();

        if (data) {
          setNotes([data as ApplicationNote, ...notes]);
          setNewNote('');
        }
      }
    } catch (err) {
      console.error('Failed to add note:', err);
    } finally {
      setIsAddingNote(false);
    }
  };

  const statusVariants: Record<string, 'default' | 'success' | 'warning' | 'destructive' | 'secondary'> = {
    new: 'default',
    under_review: 'warning',
    shortlisted: 'secondary',
    interview_scheduled: 'secondary',
    accepted: 'success',
    rejected: 'destructive',
    withdrawn: 'outline' as any,
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in-50">
        <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl border border-border bg-card shadow-elevated overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border/60 bg-muted/20">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h3 className="font-bold text-xl text-foreground">{application.full_name}</h3>
                <Badge variant={statusVariants[application.status] || 'default'} className="capitalize text-xs">
                  {application.status.replace('_', ' ')}
                </Badge>
              </div>
              <p className="text-xs font-mono text-muted-foreground">
                Ref: {application.application_number} • Submitted on {formatDate(application.submitted_at, true)}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-4 px-6 border-b border-border/60 text-xs font-medium">
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-3 border-b-2 transition-colors ${
                activeTab === 'profile'
                  ? 'border-primary text-primary font-semibold'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Applicant Profile
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className={`py-3 border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'notes'
                  ? 'border-primary text-primary font-semibold'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Internal Notes ({notes.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-3 border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'history'
                  ? 'border-primary text-primary font-semibold'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Activity History ({events.length})
            </button>
          </div>

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {activeTab === 'profile' && (
              <div className="space-y-6">
                {/* Contact & Demographics */}
                <div className="grid gap-4 sm:grid-cols-2 p-4 rounded-xl border border-border/60 bg-muted/20 text-xs">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-4 w-4 text-primary" />
                      <span className="font-medium text-foreground">{application.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-4 w-4 text-primary" />
                      <span>{application.phone_country_code} {application.phone_number}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Globe className="h-4 w-4 text-primary" />
                      <span>{application.city ? `${application.city}, ` : ''}{application.country}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Briefcase className="h-4 w-4 text-primary" />
                      <span className="capitalize">Participation: <strong>{application.participation_preference.replace('_', ' ')}</strong></span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <GraduationCap className="h-4 w-4 text-primary" />
                      <span>Qualification: {application.qualification || 'Not specified'}</span>
                    </div>
                    {application.portfolio_url && (
                      <div className="flex items-center gap-2 text-primary">
                        <ExternalLink className="h-4 w-4" />
                        <a
                          href={application.portfolio_url}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:underline truncate max-w-[200px]"
                        >
                          {application.portfolio_url}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Skills & Languages */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                    Skills & Industries
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {application.skills && application.skills.length > 0 ? (
                      application.skills.map((s) => (
                        <span key={s} className="px-2.5 py-1 rounded-md bg-muted text-xs text-foreground font-medium">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">None specified</span>
                    )}
                  </div>
                </div>

                {/* Experience & Background */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                    Experience & Commercial Background
                  </h4>
                  <p className="text-xs text-muted-foreground bg-muted/20 p-3 rounded-lg border border-border/40 whitespace-pre-wrap leading-relaxed">
                    {application.experience_description || 'No detailed background provided.'}
                  </p>
                </div>

                {/* Motivation / Reason */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                    Why Interested in Joining USolve
                  </h4>
                  <p className="text-xs text-muted-foreground bg-muted/20 p-3 rounded-lg border border-border/40 whitespace-pre-wrap leading-relaxed">
                    {application.interest_reason}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="space-y-4">
                <form onSubmit={handleAddNote} className="space-y-2">
                  <textarea
                    rows={3}
                    placeholder="Add an internal reviewer note (visible only to administrators)..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    className="w-full rounded-md border border-input bg-background p-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <div className="flex justify-end">
                    <Button type="submit" size="sm" disabled={isAddingNote || !newNote.trim()} className="gap-1.5 text-xs">
                      {isAddingNote ? <Loader2 className="h-3 w-3 animate-spin" /> : <MessageSquare className="h-3 w-3" />}
                      Post Internal Note
                    </Button>
                  </div>
                </form>

                <div className="space-y-3 pt-2">
                  {notes.length === 0 ? (
                    <p className="text-xs text-muted-foreground italic text-center py-6">
                      No internal notes recorded yet for this applicant.
                    </p>
                  ) : (
                    notes.map((note) => (
                      <div key={note.id} className="p-3.5 rounded-xl border border-border/60 bg-muted/20 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-foreground">{note.author_name}</span>
                          <span className="text-muted-foreground">{formatDate(note.created_at, true)}</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                          {note.content}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-3">
                {events.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic text-center py-6">
                    No activity logs recorded.
                  </p>
                ) : (
                  events.map((ev) => (
                    <div key={ev.id} className="flex items-start gap-3 p-3 rounded-xl border border-border/40 bg-muted/20 text-xs">
                      <History className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <div className="space-y-0.5 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-foreground capitalize">{ev.event_type.replace('_', ' ')}</span>
                          <span className="text-[10px] text-muted-foreground font-mono">{formatDate(ev.created_at, true)}</span>
                        </div>
                        <p className="text-muted-foreground text-[11px]">{ev.notes}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Action Bar Footer */}
          <div className="p-4 border-t border-border/60 bg-muted/20 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleStatusChange('under_review')}
                disabled={isUpdatingStatus || application.status === 'under_review'}
                className="text-xs"
              >
                Mark Under Review
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleStatusChange('shortlisted')}
                disabled={isUpdatingStatus || application.status === 'shortlisted'}
                className="text-xs"
              >
                Shortlist
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowInterviewModal(true)}
                className="gap-1.5 text-xs text-primary border-primary/30"
              >
                <Calendar className="h-3.5 w-3.5" />
                Schedule Interview
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleStatusChange('rejected')}
                disabled={isUpdatingStatus || application.status === 'rejected'}
                className="text-xs"
              >
                Reject
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() => {
                  if (onAcceptCandidate) {
                    onAcceptCandidate(application);
                  } else {
                    handleStatusChange('accepted');
                  }
                }}
                disabled={isUpdatingStatus || application.status === 'accepted'}
                className="gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Accept & Onboard
              </Button>
            </div>
          </div>
        </div>
      </div>

      {showInterviewModal && (
        <ScheduleInterviewModal
          application={application}
          isOpen={showInterviewModal}
          onClose={() => setShowInterviewModal(false)}
          onScheduled={() => {
            onStatusUpdated();
            setActiveTab('history');
          }}
        />
      )}
    </>
  );
}
