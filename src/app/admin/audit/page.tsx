'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  ScrollText,
  Search,
  Filter,
  Download,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Eye,
  Calendar,
  User,
  Clock,
  Layers,
  FileSpreadsheet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type { AuditLog } from '@/types/database';

export default function AdminAuditPage() {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const fetchLogs = useCallback(async () => {
    if (!supabase) return;
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      if (error) throw error;
      if (data) setLogs(data as AuditLog[]);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Realtime subscription for audit logs
  useEffect(() => {
    if (!supabase) return;

    const channel = supabase
      .channel('admin_audit_logs_channel')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'audit_logs' }, (payload) => {
        setLogs((prev) => [payload.new as AuditLog, ...prev]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const filteredLogs = logs.filter((log) => {
    const actor = (log.actor_email || log.actor_id || '').toLowerCase();
    const action = log.action.toLowerCase();
    const entityId = (log.entity_id || '').toLowerCase();
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch = !query || actor.includes(query) || action.includes(query) || entityId.includes(query);
    if (!matchesSearch) return false;

    if (entityFilter !== 'all' && log.entity_type !== entityFilter) return false;
    if (statusFilter !== 'all' && log.status !== statusFilter) return false;
    return true;
  });

  const exportToCSV = () => {
    if (filteredLogs.length === 0) return;

    const headers = ['Timestamp', 'Actor Email', 'Role', 'Action', 'Entity Type', 'Entity ID', 'Status', 'IP Address'];
    const rows = filteredLogs.map((l) => [
      `"${new Date(l.created_at).toISOString()}"`,
      `"${l.actor_email || 'N/A'}"`,
      `"${l.actor_role || 'N/A'}"`,
      `"${l.action}"`,
      `"${l.entity_type}"`,
      `"${l.entity_id || 'N/A'}"`,
      `"${l.status}"`,
      `"${l.ip_address || 'N/A'}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `usolve_audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getEntityBadge = (type: string) => {
    switch (type) {
      case 'finance':
        return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px]">Finance</Badge>;
      case 'messaging':
        return <Badge className="bg-sky-500/10 text-sky-600 border-sky-500/20 text-[10px]">Messaging</Badge>;
      case 'project':
        return <Badge className="bg-purple-500/10 text-purple-600 border-purple-500/20 text-[10px]">Project</Badge>;
      case 'crm':
        return <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20 text-[10px]">CRM</Badge>;
      case 'recruitment':
        return <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[10px]">Recruitment</Badge>;
      default:
        return <Badge variant="outline" className="text-muted-foreground text-[10px]">{type}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center space-x-2">
            <ScrollText className="h-6 w-6 text-primary" />
            <span>Audit Trail & Security Telemetry</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Immutable, append-only security logs recording financial approvals, payouts, permissions and operations.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={fetchLogs} disabled={isLoading} className="h-9 text-xs">
            <RefreshCw className={`h-4 w-4 mr-1.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportToCSV} disabled={filteredLogs.length === 0} className="h-9 text-xs">
            <Download className="h-4 w-4 mr-1.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-border bg-card">
        <div className="flex flex-wrap items-center gap-2 flex-1 max-w-2xl">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by actor email, action or entity ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs"
            />
          </div>

          <select
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 text-xs"
          >
            <option value="all">All Modules</option>
            <option value="finance">Finance</option>
            <option value="crm">CRM & Clients</option>
            <option value="messaging">Messaging</option>
            <option value="project">Projects</option>
            <option value="recruitment">Recruitment</option>
            <option value="employee">Employees</option>
            <option value="system">System</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="success">Success</option>
            <option value="failure">Failure</option>
          </select>
        </div>

        <span className="text-xs text-muted-foreground">
          Showing {filteredLogs.length} events
        </span>
      </div>

      {/* Audit Logs Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold uppercase">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Actor</th>
                <th className="p-3">Action</th>
                <th className="p-3">Module</th>
                <th className="p-3">Entity Reference</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && logs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-muted-foreground">
                    <RefreshCw className="h-6 w-6 animate-spin mx-auto text-primary mb-2" />
                    Loading audit records...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-muted-foreground">
                    No audit records match your filters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono text-[11px] text-muted-foreground whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="p-3">
                      <p className="font-semibold text-foreground truncate max-w-[160px]">
                        {log.actor_email || 'System Trigger'}
                      </p>
                      <span className="text-[10px] text-muted-foreground">{log.actor_role || 'System'}</span>
                    </td>
                    <td className="p-3">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3">{getEntityBadge(log.entity_type)}</td>
                    <td className="p-3 font-mono text-[10px] text-muted-foreground truncate max-w-[140px]">
                      {log.entity_id || '—'}
                    </td>
                    <td className="p-3">
                      {log.status === 'success' ? (
                        <span className="flex items-center text-emerald-600 text-[11px] gap-1">
                          <ShieldCheck className="h-3.5 w-3.5" /> OK
                        </span>
                      ) : (
                        <span className="flex items-center text-destructive text-[11px] gap-1">
                          <ShieldAlert className="h-3.5 w-3.5" /> FAILED
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedLog(log)}
                        className="h-7 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5 mr-1" />
                        Inspect
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* JSON Inspection Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
          <div className="relative w-full max-w-xl rounded-xl border border-border bg-card shadow-xl overflow-hidden p-5 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <span className="text-xs font-mono text-muted-foreground">ID: {selectedLog.id}</span>
                <h3 className="text-base font-bold text-foreground">
                  Audit Event: {selectedLog.action}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-muted/30 border border-border">
                <div>
                  <span className="text-muted-foreground block text-[10px]">Actor Email</span>
                  <span className="font-semibold text-foreground">{selectedLog.actor_email || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px]">Actor Role</span>
                  <span className="font-semibold text-foreground">{selectedLog.actor_role || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px]">Module</span>
                  <span className="font-semibold text-foreground uppercase">{selectedLog.entity_type}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px]">IP Address</span>
                  <span className="font-mono text-foreground">{selectedLog.ip_address || 'Internal/Client'}</span>
                </div>
              </div>

              <div>
                <span className="font-semibold text-foreground block mb-1">Payload & Change Delta (Metadata)</span>
                <pre className="p-3 rounded-lg bg-muted/50 border border-border text-[11px] font-mono text-foreground overflow-x-auto whitespace-pre-wrap max-h-60">
                  {JSON.stringify(selectedLog.metadata, null, 2)}
                </pre>
              </div>
            </div>

            <div className="pt-2 border-t border-border flex justify-end">
              <Button size="sm" variant="outline" onClick={() => setSelectedLog(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
