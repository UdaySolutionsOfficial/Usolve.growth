'use client';

import React from 'react';
import { ProjectCard } from './project-card';
import { Plus, FolderKanban, CheckCircle, Clock, PlayCircle, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Project, Client, TeamMember } from '@/types/database';

interface ProjectKanbanBoardProps {
  projects: Project[];
  clientsMap: Record<string, Client>;
  teamMap: Record<string, TeamMember>;
  onSelectProject: (p: Project) => void;
  onNewProject: () => void;
}

interface ColumnConfig {
  id: string;
  title: string;
  statuses: string[];
  icon: React.ElementType;
  color: string;
}

const COLUMNS: ColumnConfig[] = [
  {
    id: 'planning',
    title: 'Planning & Design',
    statuses: ['not_started', 'planning'],
    icon: Clock,
    color: 'text-amber-500 border-amber-500/20 bg-amber-500/5',
  },
  {
    id: 'in_progress',
    title: 'Active Development',
    statuses: ['in_progress'],
    icon: PlayCircle,
    color: 'text-blue-500 border-blue-500/20 bg-blue-500/5',
  },
  {
    id: 'review',
    title: 'Client Review & QA',
    statuses: ['client_review', 'revision', 'on_hold'],
    icon: Eye,
    color: 'text-purple-500 border-purple-500/20 bg-purple-500/5',
  },
  {
    id: 'completed',
    title: 'Completed & Delivered',
    statuses: ['completed'],
    icon: CheckCircle,
    color: 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5',
  },
];

export function ProjectKanbanBoard({
  projects,
  clientsMap,
  teamMap,
  onSelectProject,
  onNewProject,
}: ProjectKanbanBoardProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 min-h-[500px]">
      {COLUMNS.map((col) => {
        const columnProjects = projects.filter((p) => col.statuses.includes(p.status));
        const Icon = col.icon;

        return (
          <div
            key={col.id}
            className="flex flex-col bg-muted/30 rounded-xl border border-border/80 overflow-hidden"
          >
            {/* Column Header */}
            <div className={`p-3.5 border-b border-border flex items-center justify-between ${col.color}`}>
              <div className="flex items-center space-x-2">
                <Icon className="h-4 w-4" />
                <span className="font-semibold text-xs tracking-wide uppercase text-foreground">
                  {col.title}
                </span>
              </div>
              <span className="h-5 min-w-[20px] px-1.5 rounded-full bg-background border border-border text-[11px] font-bold text-foreground flex items-center justify-center">
                {columnProjects.length}
              </span>
            </div>

            {/* Cards container */}
            <div className="p-3 space-y-3 flex-1 overflow-y-auto max-h-[calc(100vh-16rem)]">
              {columnProjects.length === 0 ? (
                <div className="h-32 flex flex-col items-center justify-center text-center p-4 border border-dashed border-border/60 rounded-lg text-muted-foreground">
                  <p className="text-xs">No projects in this stage</p>
                </div>
              ) : (
                columnProjects.map((p) => (
                  <ProjectCard
                    key={p.id}
                    project={p}
                    clientName={clientsMap[p.client_id]?.company_name || clientsMap[p.client_id]?.client_name}
                    pmName={teamMap[p.project_manager_id || '']?.full_name}
                    onClick={() => onSelectProject(p)}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
