'use client';

import React, { useState, useEffect } from 'react';
import { X, Loader2, FolderPlus, Calendar, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type { Project, Client, TeamMember, ProjectPriority, ProjectStatus, Service } from '@/types/database';

interface ProjectFormModalProps {
  isOpen: boolean;
  project?: Project | null;
  clients: Client[];
  teamMembers: TeamMember[];
  onClose: () => void;
  onSuccess: () => void;
}

export function ProjectFormModal({
  isOpen,
  project,
  clients,
  teamMembers,
  onClose,
  onSuccess,
}: ProjectFormModalProps) {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [clientId, setClientId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [scopeOfWork, setScopeOfWork] = useState('');
  const [priority, setPriority] = useState<ProjectPriority>('medium');
  const [status, setStatus] = useState<ProjectStatus>('planning');
  const [pmId, setPmId] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [associateVisible, setAssociateVisible] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (project) {
      setClientId(project.client_id);
      setName(project.name);
      setDescription(project.description || '');
      setScopeOfWork(project.scope_of_work || '');
      setPriority(project.priority);
      setStatus(project.status);
      setPmId(project.project_manager_id || '');
      setTargetDate(project.expected_completion_date ? project.expected_completion_date.split('T')[0] : '');
      setAssociateVisible(project.associate_visible);
    } else {
      setClientId(clients[0]?.id || '');
      setName('');
      setDescription('');
      setScopeOfWork('');
      setPriority('medium');
      setStatus('planning');
      setPmId(teamMembers[0]?.user_id || '');
      setTargetDate('');
      setAssociateVisible(true);
    }
    setError(null);
  }, [project, clients, teamMembers, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user) return;

    if (!clientId) {
      setError('Please select a client for this project.');
      return;
    }
    if (!name.trim()) {
      setError('Project title is required.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      if (project) {
        // Update existing project
        const { error: updateErr } = await supabase
          .from('projects')
          .update({
            name: name.trim(),
            description: description.trim() || null,
            scope_of_work: scopeOfWork.trim() || null,
            priority,
            status,
            project_manager_id: pmId || null,
            expected_completion_date: targetDate ? targetDate : null,
            associate_visible: associateVisible,
            updated_at: new Date().toISOString(),
          })
          .eq('id', project.id);

        if (updateErr) throw updateErr;

        // Log audit
        try {
          await supabase.rpc('log_audit_event', {
            p_actor_id: user.id,
            p_action: 'update',
            p_entity_type: 'project',
            p_entity_id: project.id,
            p_metadata: { name, priority, status },
          });
        } catch (auditErr) {
          console.warn('Non-blocking audit log notice:', auditErr);
        }
      } else {
        // Generate project number via stored procedure or resilient fallback
        let newProjectNumber = '';
        try {
          const { data: projectNum } = await supabase.rpc('generate_project_number');
          if (projectNum) newProjectNumber = projectNum;
        } catch (rpcErr) {
          console.warn('Fallback project number generator:', rpcErr);
        }

        if (!newProjectNumber) {
          const year = new Date().getFullYear();
          const { count } = await supabase
            .from('projects')
            .select('id', { count: 'exact', head: true });
          const seq = ((count || 0) + 1).toString().padStart(6, '0');
          newProjectNumber = `USV-PRJ-${year}-${seq}`;
        }

        // Insert new project
        const { data: newProj, error: insertErr } = await supabase
          .from('projects')
          .insert({
            project_number: newProjectNumber,
            client_id: clientId,
            name: name.trim(),
            description: description.trim() || null,
            scope_of_work: scopeOfWork.trim() || null,
            priority,
            status,
            project_manager_id: pmId || null,
            expected_completion_date: targetDate ? targetDate : null,
            associate_visible: associateVisible,
            created_by: user.id,
          })
          .select()
          .single();

        if (insertErr) throw insertErr;

        // Add project manager to project_members if assigned
        if (pmId && newProj) {
          await supabase.from('project_members').insert({
            project_id: newProj.id,
            user_id: pmId,
            role_in_project: 'project_manager',
            assigned_by: user.id,
          });
        }

        // Log audit event
        try {
          await supabase.rpc('log_audit_event', {
            p_actor_id: user.id,
            p_action: 'create',
            p_entity_type: 'project',
            p_entity_id: newProj.id,
            p_metadata: { project_number: newProjectNumber, name, client_id: clientId },
          });
        } catch (auditErr) {
          console.warn('Non-blocking audit log notice:', auditErr);
        }
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error saving project:', err);
      setError(err?.message || 'Failed to save project. Please check fields.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-xl rounded-xl border border-border bg-card shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FolderPlus className="h-5 w-5 text-primary" />
            <h3 className="text-base font-bold text-foreground">
              {project ? `Edit Project: ${project.project_number}` : 'Create New Project'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground rounded-md p-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="p-3 text-xs bg-destructive/10 text-destructive border border-destructive/20 rounded-lg flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Client Selection */}
          <div>
            <label className="text-xs font-semibold text-foreground block mb-1">
              Select Client *
            </label>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              disabled={!!project}
              className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-60"
            >
              <option value="">Choose a client...</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company_name || c.client_name} ({c.email || c.phone})
                </option>
              ))}
            </select>
          </div>

          {/* Project Title */}
          <div>
            <label className="text-xs font-semibold text-foreground block mb-1">
              Project Name / Title *
            </label>
            <Input
              placeholder="e.g. Acme Corp Custom Web App & Portal"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-foreground block mb-1">
              Scope & Delivery Description
            </label>
            <textarea
              className="w-full h-20 rounded-md border border-input bg-background px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Brief summary of requirements, deliverables, and tech stack..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Priority, Status & PM */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-foreground block mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ProjectPriority)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="planning">Planning</option>
                <option value="in_progress">In Progress</option>
                <option value="client_review">Client Review</option>
                <option value="revision">Revision</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1">
                Project Manager
              </label>
              <select
                value={pmId}
                onChange={(e) => setPmId(e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">Unassigned</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.user_id || m.id}>
                    {m.full_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Target Delivery Date */}
          <div>
            <label className="text-xs font-semibold text-foreground block mb-1">
              Target Completion Date
            </label>
            <Input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="text-xs h-9"
            />
          </div>

          {/* Associate Visibility Toggle */}
          <div className="p-3 rounded-lg border border-border bg-muted/20 flex items-start space-x-3">
            <input
              type="checkbox"
              id="associateVisible"
              checked={associateVisible}
              onChange={(e) => setAssociateVisible(e.target.checked)}
              className="mt-0.5 rounded border-input accent-primary h-4 w-4"
            />
            <label htmlFor="associateVisible" className="text-xs cursor-pointer">
              <span className="font-semibold text-foreground block">
                Allow Referring Associate to View Status
              </span>
              <span className="text-muted-foreground text-[11px] block mt-0.5">
                When enabled, the associate who referred this client can monitor high-level delivery milestone progress (project name, status, target date). Internal tasks, developer assignments, and company financials remain completely hidden.
              </span>
            </label>
          </div>

          {/* Form Actions */}
          <div className="pt-2 flex items-center justify-end space-x-2 border-t border-border">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                  Saving...
                </>
              ) : project ? (
                'Save Changes'
              ) : (
                'Create Project'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
