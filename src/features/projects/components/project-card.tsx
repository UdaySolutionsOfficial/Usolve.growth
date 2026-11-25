'use client';

import React from 'react';
import { Calendar, User, Eye, EyeOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Project, ProjectPriority, ProjectStatus } from '@/types/database';

interface ProjectCardProps {
  project: Project;
  clientName?: string;
  pmName?: string;
  onClick: () => void;
}

export function ProjectCard({ project, clientName, pmName, onClick }: ProjectCardProps) {
  const getPriorityBadge = (priority: ProjectPriority) => {
    switch (priority) {
      case 'urgent':
        return <Badge variant="destructive" className="text-[10px] uppercase font-bold">Urgent</Badge>;
      case 'high':
        return <Badge variant="destructive" className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[10px] uppercase font-bold">High</Badge>;
      case 'medium':
        return <Badge variant="outline" className="text-sky-600 border-sky-500/30 bg-sky-500/10 text-[10px]">Medium</Badge>;
      default:
        return <Badge variant="outline" className="text-muted-foreground text-[10px]">Low</Badge>;
    }
  };

  const formattedDate = project.expected_completion_date
    ? new Date(project.expected_completion_date).toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'No deadline';

  return (
    <div
      onClick={onClick}
      className="p-4 rounded-xl border border-border bg-card hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between space-y-3"
    >
      <div>
        {/* Top identifiers */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-mono text-muted-foreground font-semibold">
            {project.project_number}
          </span>
          <div className="flex items-center space-x-1.5">
            {project.associate_visible ? (
              <span title="Visible to referring associate" className="text-muted-foreground/70">
                <Eye className="h-3.5 w-3.5" />
              </span>
            ) : (
              <span title="Hidden from associate" className="text-muted-foreground/40">
                <EyeOff className="h-3.5 w-3.5" />
              </span>
            )}
            {getPriorityBadge(project.priority)}
          </div>
        </div>

        {/* Title & Client */}
        <h4 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
          {project.name}
        </h4>
        <p className="text-xs text-muted-foreground mt-0.5 font-medium line-clamp-1">
          {clientName || 'Assigned Client'}
        </p>

        {project.description && (
          <p className="text-xs text-muted-foreground/80 mt-2 line-clamp-2 leading-relaxed">
            {project.description}
          </p>
        )}
      </div>

      {/* Progress & Meta */}
      <div className="space-y-2 pt-2 border-t border-border/50 text-xs text-muted-foreground">
        <div className="flex items-center justify-between pt-1 text-[11px]">
          <div className="flex items-center space-x-1 text-muted-foreground truncate max-w-[130px]">
            <User className="h-3 w-3 shrink-0" />
            <span className="truncate">{pmName || 'PM Unassigned'}</span>
          </div>
          <div className="flex items-center space-x-1 text-muted-foreground shrink-0">
            <Calendar className="h-3 w-3" />
            <span>{formattedDate}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
