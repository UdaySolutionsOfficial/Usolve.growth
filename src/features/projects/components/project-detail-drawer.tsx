'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Calendar,
  User,
  Users,
  CheckCircle2,
  Clock,
  Plus,
  Layers,
  Edit2,
  ShieldCheck,
  ListTodo,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type {
  Project,
  ProjectService,
  ProjectMember,
  ProjectMilestone,
  ProjectTask,
  ProjectActivityLog,
  Client,
  TeamMember,
  TaskStatus,
  TaskPriority,
  ProjectRole,
} from '@/types/database';

interface ProjectDetailDrawerProps {
  project: Project | null;
  client?: Client | null;
  teamMembers: TeamMember[];
  onClose: () => void;
  onEdit: (p: Project) => void;
  onProjectUpdated: () => void;
}

export function ProjectDetailDrawer({
  project,
  client,
  teamMembers,
  onClose,
  onEdit,
  onProjectUpdated,
}: ProjectDetailDrawerProps) {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'milestones' | 'team' | 'logs'>('overview');

  // Sub-entity states
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [milestones, setMilestones] = useState<ProjectMilestone[]>([]);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [logs, setLogs] = useState<ProjectActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // New task inline form state
  const [showNewTask, setShowNewTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('medium');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');

  // New milestone form state
  const [showNewMilestone, setShowNewMilestone] = useState(false);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestoneDate, setNewMilestoneDate] = useState('');

  // New member form state
  const [showNewMember, setShowNewMember] = useState(false);
  const [newMemberUserId, setNewMemberUserId] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<ProjectRole>('developer');

  const teamMap = React.useMemo(() => {
    const map: Record<string, TeamMember> = {};
    for (const m of teamMembers) {
      if (m.user_id) map[m.user_id] = m;
      map[m.id] = m;
    }
    return map;
  }, [teamMembers]);

  // Load project sub-entities
  const loadSubEntities = useCallback(async () => {
    if (!supabase || !project?.id) return;
    setIsLoading(true);

    try {
      const [tskRes, mlsRes, mbrRes, logRes] = await Promise.all([
        supabase.from('project_tasks').select('*').eq('project_id', project.id).order('created_at', { ascending: false }),
        supabase.from('project_milestones').select('*').eq('project_id', project.id).order('display_order', { ascending: true }),
        supabase.from('project_members').select('*').eq('project_id', project.id),
        supabase.from('project_activity_logs').select('*').eq('project_id', project.id).order('created_at', { ascending: false }).limit(25),
      ]);

      if (tskRes.data) setTasks(tskRes.data);
      if (mlsRes.data) setMilestones(mlsRes.data);
      if (mbrRes.data) setMembers(mbrRes.data);
      if (logRes.data) setLogs(logRes.data);
    } catch (err) {
      console.error('Failed to load project details:', err);
    } finally {
      setIsLoading(false);
    }
  }, [supabase, project?.id]);

  useEffect(() => {
    if (project?.id) {
      loadSubEntities();
    }
  }, [project?.id, loadSubEntities]);

  if (!project) return null;

  // Task creation
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user || !newTaskTitle.trim()) return;

    try {
      const { data: tskNum } = await supabase.rpc('generate_task_number');
      const taskNumber = tskNum || `USV-TSK-${new Date().getFullYear()}-000001`;

      const { error: insErr } = await supabase.from('project_tasks').insert({
        project_id: project.id,
        task_number: taskNumber,
        title: newTaskTitle.trim(),
        assigned_to: newTaskAssignee || null,
        priority: newTaskPriority,
        status: 'todo',
        due_date: newTaskDueDate ? newTaskDueDate : null,
        created_by: user.id,
      });

      if (insErr) throw insErr;

      // Log activity
      await supabase.from('project_activity_logs').insert({
        project_id: project.id,
        actor_id: user.id,
        action_type: 'task_updated',
        description: `Created task "${newTaskTitle.trim()}" (${taskNumber})`,
        metadata: {},
      });

      setNewTaskTitle('');
      setNewTaskAssignee('');
      setNewTaskDueDate('');
      setShowNewTask(false);
      loadSubEntities();
    } catch (err: any) {
      alert(`Error creating task: ${err?.message || err}`);
    }
  };

  // Toggle task status
  const handleToggleTaskStatus = async (task: ProjectTask) => {
    if (!supabase || !user) return;
    const nextStatusMap: Record<TaskStatus, TaskStatus> = {
      todo: 'in_progress',
      in_progress: 'completed',
      review: 'completed',
      blocked: 'in_progress',
      completed: 'todo',
    };
    const nextStatus = nextStatusMap[task.status] || 'todo';

    try {
      await supabase
        .from('project_tasks')
        .update({
          status: nextStatus,
          completed_at: nextStatus === 'completed' ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', task.id);

      await supabase.from('project_activity_logs').insert({
        project_id: project.id,
        actor_id: user.id,
        action_type: 'task_updated',
        description: `Updated task "${task.title}" status to ${nextStatus}`,
        metadata: {},
      });

      loadSubEntities();
    } catch (err: any) {
      console.error('Error updating task:', err);
    }
  };

  // Milestone creation
  const handleCreateMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user || !newMilestoneTitle.trim()) return;

    try {
      const { error: insErr } = await supabase.from('project_milestones').insert({
        project_id: project.id,
        title: newMilestoneTitle.trim(),
        due_date: newMilestoneDate ? newMilestoneDate : null,
        status: 'pending',
        display_order: milestones.length + 1,
      });

      if (insErr) throw insErr;

      setNewMilestoneTitle('');
      setNewMilestoneDate('');
      setShowNewMilestone(false);
      loadSubEntities();
    } catch (err: any) {
      alert(`Error adding milestone: ${err?.message || err}`);
    }
  };

  // Toggle milestone status
  const handleToggleMilestone = async (m: ProjectMilestone) => {
    if (!supabase) return;
    const nextStatus = m.status === 'completed' ? 'pending' : 'completed';
    try {
      await supabase
        .from('project_milestones')
        .update({
          status: nextStatus,
          completion_date: nextStatus === 'completed' ? new Date().toISOString().split('T')[0] : null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', m.id);

      loadSubEntities();
    } catch (err) {
      console.error(err);
    }
  };

  // Team member assignment
  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user || !newMemberUserId) return;

    try {
      const { error: insErr } = await supabase.from('project_members').insert({
        project_id: project.id,
        user_id: newMemberUserId,
        role_in_project: newMemberRole,
        assigned_by: user.id,
      });

      if (insErr) throw insErr;
      setShowNewMember(false);
      setNewMemberUserId('');
      loadSubEntities();
    } catch (err: any) {
      alert(`Error assigning member: ${err?.message || err}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-background/80 backdrop-blur-sm animate-in fade-in-50">
      <div className="relative w-full max-w-2xl bg-card border-l border-border shadow-2xl h-full flex flex-col overflow-hidden">
        {/* Drawer Header */}
        <div className="p-5 border-b border-border bg-card">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
              {project.project_number}
            </span>
            <div className="flex items-center space-x-2">
              <Button size="sm" variant="outline" onClick={() => onEdit(project)} className="h-8 text-xs">
                <Edit2 className="h-3.5 w-3.5 mr-1.5" />
                Edit
              </Button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <h2 className="text-lg font-bold text-foreground">{project.name}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Client: <span className="font-semibold text-foreground">{client?.company_name || client?.client_name || 'N/A'}</span>
          </p>

          {/* Navigation Tabs */}
          <div className="flex items-center space-x-1 mt-4 border-b border-border text-xs">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-2 px-3 font-medium transition-colors border-b-2 ${
                activeTab === 'overview'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('tasks')}
              className={`pb-2 px-3 font-medium transition-colors border-b-2 flex items-center space-x-1 ${
                activeTab === 'tasks'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>Tasks</span>
              <span className="px-1.5 py-0.2 rounded-full bg-muted text-[10px] font-bold">
                {tasks.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('milestones')}
              className={`pb-2 px-3 font-medium transition-colors border-b-2 flex items-center space-x-1 ${
                activeTab === 'milestones'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>Milestones</span>
              <span className="px-1.5 py-0.2 rounded-full bg-muted text-[10px] font-bold">
                {milestones.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('team')}
              className={`pb-2 px-3 font-medium transition-colors border-b-2 flex items-center space-x-1 ${
                activeTab === 'team'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>Team</span>
              <span className="px-1.5 py-0.2 rounded-full bg-muted text-[10px] font-bold">
                {members.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`pb-2 px-3 font-medium transition-colors border-b-2 ${
                activeTab === 'logs'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Activity Log
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              {/* Description */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                  Scope & Deliverables
                </h4>
                <p className="text-sm text-foreground/90 bg-muted/20 p-3 rounded-lg border border-border leading-relaxed">
                  {project.description || project.scope_of_work || 'No description provided for this project.'}
                </p>
              </div>

              {/* Grid Information */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg border border-border bg-card space-y-1">
                  <span className="text-xs text-muted-foreground">Project Manager</span>
                  <p className="text-sm font-semibold text-foreground">
                    {teamMap[project.project_manager_id || '']?.full_name || 'Unassigned'}
                  </p>
                </div>

                <div className="p-3 rounded-lg border border-border bg-card space-y-1">
                  <span className="text-xs text-muted-foreground">Target Completion Date</span>
                  <p className="text-sm font-semibold text-foreground">
                    {project.expected_completion_date
                      ? new Date(project.expected_completion_date).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : 'TBD'}
                  </p>
                </div>
              </div>

              {/* Associate Visibility Notice */}
              <div className="p-3 rounded-lg border border-border bg-muted/20 flex items-start space-x-3 text-xs">
                <ShieldCheck className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold text-foreground block">Associate Visibility Status</span>
                  <p className="text-muted-foreground mt-0.5">
                    {project.associate_visible
                      ? 'Enabled: The referring associate can view high-level project milestones without seeing financials or developer assignments.'
                      : 'Disabled: This project is internal only and hidden from the associate portal.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB: TASKS */}
          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Engineering & Delivery Tasks
                </h4>
                <Button size="sm" onClick={() => setShowNewTask(true)} className="h-7 text-xs">
                  <Plus className="h-3 w-3 mr-1" />
                  Add Task
                </Button>
              </div>

              {/* Inline New Task Form */}
              {showNewTask && (
                <form
                  onSubmit={handleCreateTask}
                  className="p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-3 animate-in fade-in-50"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">New Project Task</span>
                    <button
                      type="button"
                      onClick={() => setShowNewTask(false)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <Input
                    placeholder="Task summary or user story..."
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    className="h-8 text-xs bg-background"
                    required
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={newTaskAssignee}
                      onChange={(e) => setNewTaskAssignee(e.target.value)}
                      className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                    >
                      <option value="">Assign to...</option>
                      {teamMembers.map((m) => (
                        <option key={m.id} value={m.user_id || m.id}>
                          {m.full_name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={newTaskPriority}
                      onChange={(e) => setNewTaskPriority(e.target.value as TaskPriority)}
                      className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                    <Input
                      type="date"
                      value={newTaskDueDate}
                      onChange={(e) => setNewTaskDueDate(e.target.value)}
                      className="h-8 text-xs bg-background"
                    />
                  </div>
                  <div className="flex justify-end space-x-2 pt-1">
                    <Button type="button" size="sm" variant="ghost" onClick={() => setShowNewTask(false)} className="h-7 text-xs">
                      Cancel
                    </Button>
                    <Button type="submit" size="sm" className="h-7 text-xs">
                      Create Task
                    </Button>
                  </div>
                </form>
              )}

              {/* Task list */}
              {tasks.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-border rounded-xl text-muted-foreground text-xs space-y-1">
                  <ListTodo className="h-6 w-6 mx-auto text-muted-foreground/60" />
                  <p className="font-medium text-foreground">No tasks created yet</p>
                  <p>Click &quot;Add Task&quot; above to organize delivery milestones into actionable items.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {tasks.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-lg border border-border bg-card flex items-center justify-between hover:border-border/80 transition-all"
                    >
                      <div className="flex items-center space-x-3 flex-1 min-w-0 pr-2">
                        <button
                          type="button"
                          onClick={() => handleToggleTaskStatus(t)}
                          className={`h-5 w-5 rounded border flex items-center justify-center transition-colors shrink-0 ${
                            t.status === 'completed'
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-muted-foreground/40 hover:border-primary'
                          }`}
                        >
                          {t.status === 'completed' && <CheckCircle2 className="h-4 w-4" />}
                        </button>
                        <div className="truncate">
                          <p
                            className={`text-xs font-semibold truncate ${
                              t.status === 'completed' ? 'line-through text-muted-foreground' : 'text-foreground'
                            }`}
                          >
                            {t.title}
                          </p>
                          <div className="flex items-center space-x-2 text-[10px] text-muted-foreground mt-0.5">
                            <span className="font-mono">{t.task_number}</span>
                            <span>•</span>
                            <span>{teamMap[t.assigned_to || '']?.full_name || 'Unassigned'}</span>
                            {t.due_date && (
                              <>
                                <span>•</span>
                                <span>Due {t.due_date}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <Badge
                        variant="outline"
                        onClick={() => handleToggleTaskStatus(t)}
                        className="text-[10px] capitalize cursor-pointer shrink-0"
                      >
                        {t.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: MILESTONES */}
          {activeTab === 'milestones' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Client Delivery Milestones
                </h4>
                <Button size="sm" onClick={() => setShowNewMilestone(true)} className="h-7 text-xs">
                  <Plus className="h-3 w-3 mr-1" />
                  Add Milestone
                </Button>
              </div>

              {showNewMilestone && (
                <form
                  onSubmit={handleCreateMilestone}
                  className="p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-3 animate-in fade-in-50"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">New Milestone</span>
                    <button
                      type="button"
                      onClick={() => setShowNewMilestone(false)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <Input
                    placeholder="e.g. Phase 1 UI Mockup Approval & Design Sign-off"
                    value={newMilestoneTitle}
                    onChange={(e) => setNewMilestoneTitle(e.target.value)}
                    className="h-8 text-xs bg-background"
                    required
                  />
                  <div>
                    <label className="text-[11px] text-muted-foreground block mb-1">Due Date</label>
                    <Input
                      type="date"
                      value={newMilestoneDate}
                      onChange={(e) => setNewMilestoneDate(e.target.value)}
                      className="h-8 text-xs bg-background"
                    />
                  </div>
                  <div className="flex justify-end space-x-2 pt-1">
                    <Button type="button" size="sm" variant="ghost" onClick={() => setShowNewMilestone(false)} className="h-7 text-xs">
                      Cancel
                    </Button>
                    <Button type="submit" size="sm" className="h-7 text-xs">
                      Save Milestone
                    </Button>
                  </div>
                </form>
              )}

              {milestones.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-border rounded-xl text-muted-foreground text-xs space-y-1">
                  <CheckCircle2 className="h-6 w-6 mx-auto text-muted-foreground/60" />
                  <p className="font-medium text-foreground">No milestones configured</p>
                  <p>Add key sign-off dates to track client deliverables.</p>
                </div>
              ) : (
                <div className="relative pl-6 border-l-2 border-border/80 space-y-4 ml-2">
                  {milestones.map((m) => (
                    <div key={m.id} className="relative group">
                      <div
                        onClick={() => handleToggleMilestone(m)}
                        className={`absolute -left-[31px] top-1 h-5 w-5 rounded-full border-2 bg-card flex items-center justify-center cursor-pointer transition-all ${
                          m.status === 'completed'
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-muted-foreground/50 hover:border-primary'
                        }`}
                      >
                        {m.status === 'completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                      </div>

                      <div className="p-3 rounded-lg border border-border bg-card">
                        <div className="flex items-center justify-between">
                          <h5
                            className={`text-xs font-semibold ${
                              m.status === 'completed' ? 'line-through text-muted-foreground' : 'text-foreground'
                            }`}
                          >
                            {m.title}
                          </h5>
                          <Badge variant="outline" className="text-[10px] capitalize">
                            {m.status}
                          </Badge>
                        </div>
                        {m.due_date && (
                          <div className="flex items-center space-x-1 text-[11px] text-muted-foreground mt-1">
                            <Calendar className="h-3 w-3" />
                            <span>
                              Due {new Date(m.due_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: TEAM */}
          {activeTab === 'team' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Assigned Project Engineers & Leads
                </h4>
                <Button size="sm" onClick={() => setShowNewMember(true)} className="h-7 text-xs">
                  <Plus className="h-3 w-3 mr-1" />
                  Assign Team Member
                </Button>
              </div>

              {showNewMember && (
                <form
                  onSubmit={handleAddMember}
                  className="p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-3 animate-in fade-in-50"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">Assign Staff Member</span>
                    <button
                      type="button"
                      onClick={() => setShowNewMember(false)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={newMemberUserId}
                      onChange={(e) => setNewMemberUserId(e.target.value)}
                      className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                      required
                    >
                      <option value="">Select Employee...</option>
                      {teamMembers.map((m) => (
                        <option key={m.id} value={m.user_id || m.id}>
                          {m.full_name} ({m.role?.name || 'Staff'})
                        </option>
                      ))}
                    </select>

                    <select
                      value={newMemberRole}
                      onChange={(e) => setNewMemberRole(e.target.value as ProjectRole)}
                      className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                    >
                      <option value="project_manager">Project Manager</option>
                      <option value="lead_developer">Lead Developer</option>
                      <option value="developer">Developer</option>
                      <option value="designer">UI/UX Designer</option>
                      <option value="qa_specialist">QA Specialist</option>
                      <option value="marketer">Marketer</option>
                      <option value="content_creator">Content Creator</option>
                    </select>
                  </div>
                  <div className="flex justify-end space-x-2 pt-1">
                    <Button type="button" size="sm" variant="ghost" onClick={() => setShowNewMember(false)} className="h-7 text-xs">
                      Cancel
                    </Button>
                    <Button type="submit" size="sm" className="h-7 text-xs">
                      Assign
                    </Button>
                  </div>
                </form>
              )}

              {members.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-border rounded-xl text-muted-foreground text-xs space-y-1">
                  <Users className="h-6 w-6 mx-auto text-muted-foreground/60" />
                  <p className="font-medium text-foreground">No team members assigned</p>
                  <p>Assign developers, designers, or QA staff to this project delivery.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {members.map((mbr) => {
                    const person = teamMap[mbr.user_id];
                    return (
                      <div
                        key={mbr.id}
                        className="p-3 rounded-lg border border-border bg-card flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="h-8 w-8 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center">
                            {person?.full_name ? person.full_name[0] : 'U'}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-foreground">
                              {person?.full_name || 'USolve Staff'}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {mbr.role_in_project.replace('_', ' ')}
                            </p>
                          </div>
                        </div>

                        <Badge variant="outline" className="text-[10px]">
                          Assigned {new Date(mbr.assigned_at).toLocaleDateString()}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB: ACTIVITY LOGS */}
          {activeTab === 'logs' && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Audit & Activity Timeline
              </h4>
              {logs.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No logged activity events yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="p-2.5 rounded-lg border border-border bg-muted/20 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span className="font-medium text-foreground capitalize">
                          {log.action_type.replace('_', ' ')}
                        </span>
                        <span>{new Date(log.created_at).toLocaleString()}</span>
                      </div>
                      <p className="text-foreground/90">{log.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
