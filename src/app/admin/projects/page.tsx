'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FolderKanban,
  Plus,
  Search,
  Filter,
  Layers,
  LayoutGrid,
  List,
  CheckCircle2,
  Clock,
  PlayCircle,
  AlertTriangle,
  RefreshCw,
  Eye,
  EyeOff,
  User,
  Calendar,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ProjectKanbanBoard } from '@/features/projects/components/project-kanban-board';
import { ProjectFormModal } from '@/features/projects/components/project-form-modal';
import { ProjectDetailDrawer } from '@/features/projects/components/project-detail-drawer';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { cn } from '@/lib/utils/cn';
import type { Project, Client, TeamMember, ProjectStatus } from '@/types/database';

export default function AdminProjectsPage() {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // View state
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modals & Drawers
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Clients & Team Maps
  const clientsMap = useMemo(() => {
    const map: Record<string, Client> = {};
    for (const c of clients) map[c.id] = c;
    return map;
  }, [clients]);

  const teamMap = useMemo(() => {
    const map: Record<string, TeamMember> = {};
    for (const t of teamMembers) {
      if (t.user_id) map[t.user_id] = t;
      map[t.id] = t;
    }
    return map;
  }, [teamMembers]);

  // Load projects, clients and team
  const loadData = useCallback(async () => {
    if (!supabase) return;
    setIsLoading(true);

    try {
      const [projRes, clnRes, teamRes] = await Promise.all([
        supabase.from('projects').select('*').order('created_at', { ascending: false }),
        supabase.from('clients').select('*').order('created_at', { ascending: false }),
        supabase.from('team_members').select('*'),
      ]);

      if (projRes.data) setProjects(projRes.data);
      if (clnRes.data) setClients(clnRes.data);
      if (teamRes.data) setTeamMembers(teamRes.data);
    } catch (err) {
      console.error('Failed to load project operations data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Realtime subscription
  useEffect(() => {
    if (!supabase) return;

    const channel = supabase
      .channel('projects_realtime_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setProjects((prev) => [payload.new as Project, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          const updated = payload.new as Project;
          setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
          setSelectedProject((curr) => (curr?.id === updated.id ? updated : curr));
        } else if (payload.eventType === 'DELETE') {
          setProjects((prev) => prev.filter((p) => p.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  // Filtered projects
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const client = clientsMap[p.client_id];
      const clientName = (client?.company_name || client?.client_name || '').toLowerCase();
      const title = p.name.toLowerCase();
      const num = p.project_number.toLowerCase();
      const query = searchQuery.toLowerCase().trim();

      const matchesSearch = !query || title.includes(query) || num.includes(query) || clientName.includes(query);
      if (!matchesSearch) return false;

      if (statusFilter !== 'all' && p.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [projects, clientsMap, searchQuery, statusFilter]);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: projects.length,
      inProgress: projects.filter((p) => p.status === 'in_progress').length,
      review: projects.filter((p) => ['client_review', 'revision'].includes(p.status)).length,
      completed: projects.filter((p) => p.status === 'completed').length,
    };
  }, [projects]);

  const handleCreateNew = () => {
    setEditingProject(null);
    setIsFormOpen(true);
  };

  const handleEdit = (p: Project) => {
    setEditingProject(p);
    setIsFormOpen(true);
  };

  const getProjectProgress = (p: Project) => {
    switch (p.status) {
      case 'completed':
        return 100;
      case 'client_review':
        return 85;
      case 'revision':
        return 70;
      case 'in_progress':
        return 50;
      case 'planning':
        return 20;
      case 'on_hold':
        return 35;
      case 'cancelled':
        return 0;
      default:
        return 25;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center space-x-2">
            <FolderKanban className="h-6 w-6 text-primary" />
            <span>Project Delivery Operations</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track client software engineering sprints, website builds, marketing campaigns and milestones.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={loadData} disabled={isLoading} className="h-9">
            <RefreshCw className={`h-4 w-4 mr-1.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button size="sm" onClick={handleCreateNew} className="h-9">
            <Plus className="h-4 w-4 mr-1.5" />
            New Project
          </Button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-border bg-card">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Projects
          </span>
          <p className="text-2xl font-bold text-foreground mt-1">{stats.total}</p>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Active Development
          </span>
          <p className="text-2xl font-bold text-blue-600 mt-1">{stats.inProgress}</p>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Client Review / QA
          </span>
          <p className="text-2xl font-bold text-purple-600 mt-1">{stats.review}</p>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Completed & Delivered
          </span>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.completed}</p>
        </div>
      </div>

      {/* Filter & View Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-border bg-card">
        <div className="flex items-center space-x-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by project number, client or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="planning">Planning</option>
            <option value="in_progress">In Progress</option>
            <option value="client_review">Client Review</option>
            <option value="revision">Revision</option>
            <option value="on_hold">On Hold</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center space-x-1 border border-border rounded-lg p-0.5 bg-muted/40">
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`p-1.5 rounded-md text-xs font-medium flex items-center space-x-1.5 transition-colors ${
              viewMode === 'kanban' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Kanban</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-md text-xs font-medium flex items-center space-x-1.5 transition-colors ${
              viewMode === 'table' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Table</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'kanban' ? (
        <ProjectKanbanBoard
          projects={filteredProjects}
          clientsMap={clientsMap}
          teamMap={teamMap}
          onSelectProject={(p) => setSelectedProject(p)}
          onNewProject={handleCreateNew}
        />
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold uppercase">
                <tr>
                  <th className="p-3">Project</th>
                  <th className="p-3">Client</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Progress</th>
                  <th className="p-3">Target Date</th>
                  <th className="p-3">Associate Visible</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredProjects.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-muted-foreground">
                      No projects found matching the criteria.
                    </td>
                  </tr>
                ) : (
                  filteredProjects.map((p) => {
                    const client = clientsMap[p.client_id];
                    return (
                      <tr
                        key={p.id}
                        onClick={() => setSelectedProject(p)}
                        className="hover:bg-muted/30 cursor-pointer transition-colors"
                      >
                        <td className="p-3">
                          <p className="font-semibold text-foreground">{p.name}</p>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            {p.project_number}
                          </span>
                        </td>
                        <td className="p-3">
                          <p className="font-medium text-foreground">
                            {client?.company_name || client?.client_name || 'N/A'}
                          </p>
                          <span className="text-[10px] text-muted-foreground">{client?.email}</span>
                        </td>
                        <td className="p-3">
                          <Badge variant="outline" className="capitalize text-[10px]">
                            {p.status.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <Badge
                            variant={p.priority === 'urgent' ? 'destructive' : 'outline'}
                            className="capitalize text-[10px]"
                          >
                            {p.priority}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <div className="w-24">
                            <div className="flex justify-between text-[10px] mb-0.5 font-mono">
                              <span className="font-semibold text-foreground">{getProjectProgress(p)}%</span>
                            </div>
                            <div className="w-full bg-muted/60 rounded-full h-1.5 overflow-hidden">
                              <div
                                className={cn(
                                  "h-1.5 rounded-full transition-all duration-300",
                                  p.status === 'completed'
                                    ? 'bg-emerald-500'
                                    : p.status === 'client_review' || p.status === 'revision'
                                    ? 'bg-amber-500'
                                    : 'bg-primary'
                                )}
                                style={{ width: `${getProjectProgress(p)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="p-3 text-muted-foreground">
                          {p.expected_completion_date
                            ? new Date(p.expected_completion_date).toLocaleDateString([], {
                                month: 'short',
                                day: 'numeric',
                              })
                            : '—'}
                        </td>
                        <td className="p-3">
                          {p.associate_visible ? (
                            <span className="flex items-center text-emerald-600 text-[11px] gap-1">
                              <Eye className="h-3.5 w-3.5" /> Visible
                            </span>
                          ) : (
                            <span className="flex items-center text-muted-foreground text-[11px] gap-1">
                              <EyeOff className="h-3.5 w-3.5" /> Hidden
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(p);
                            }}
                            className="h-7 text-xs"
                          >
                            Edit
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Project Form Modal (Create / Edit) */}
      <ProjectFormModal
        isOpen={isFormOpen}
        project={editingProject}
        clients={clients}
        teamMembers={teamMembers}
        onClose={() => setIsFormOpen(false)}
        onSuccess={loadData}
      />

      {/* Project Detail Drawer */}
      <ProjectDetailDrawer
        project={selectedProject}
        client={selectedProject ? clientsMap[selectedProject.client_id] : null}
        teamMembers={teamMembers}
        onClose={() => setSelectedProject(null)}
        onEdit={(p) => {
          setSelectedProject(null);
          handleEdit(p);
        }}
        onProjectUpdated={loadData}
      />
    </div>
  );
}
