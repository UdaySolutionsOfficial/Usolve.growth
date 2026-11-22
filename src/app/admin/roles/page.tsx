'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Plus,
  Lock,
  Check,
  X,
  AlertCircle,
  Users,
  KeyRound,
  FileCheck,
  Briefcase,
  Layers,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { Role, Permission, RolePermission } from '@/types/database';

export default function RolesAndPermissionsPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingRole, setIsCreatingRole] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleSlug, setNewRoleSlug] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        // Fetch Roles
        const { data: rolesData } = await supabase.from('roles').select('*').order('created_at');
        if (rolesData) {
          setRoles(rolesData as Role[]);
          if (!selectedRoleId && rolesData.length > 0) {
            setSelectedRoleId(rolesData[0].id);
          }
        }

        // Fetch Permissions
        const { data: permsData } = await supabase.from('permissions').select('*').order('permission_key');
        if (permsData) {
          setPermissions(permsData as Permission[]);
        }

        // Fetch Role Permissions
        const { data: rpData } = await supabase.from('role_permissions').select('*');
        if (rpData) {
          setRolePermissions(rpData as RolePermission[]);
        }
      }
    } catch (err) {
      console.error('Failed to load RBAC data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedRoleId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const selectedRole = roles.find((r) => r.id === selectedRoleId);
  const isSuperAdminRole = selectedRole?.slug === 'super_admin';

  // Permission categories mapping
  const permissionCategories: Record<string, { label: string; icon: any; keys: string[] }> = {
    recruitment: {
      label: 'Recruitment & Candidates',
      icon: FileCheck,
      keys: ['applications.view', 'applications.review', 'applications.status_update', 'interviews.schedule'],
    },
    employees: {
      label: 'Employee Management',
      icon: Users,
      keys: ['employees.view', 'employees.create', 'employees.edit', 'employees.deactivate', 'employees.invite'],
    },
    roles: {
      label: 'Role & Security Administration',
      icon: ShieldCheck,
      keys: ['roles.manage', 'users.manage', 'audit.view', 'admin.access'],
    },
    inquiries: {
      label: 'Website Inquiries',
      icon: Layers,
      keys: ['inquiries.view', 'inquiries.update'],
    },
    associate: {
      label: 'Associate Portal Capabilities',
      icon: Sparkles,
      keys: ['associate.access', 'prospects.manage', 'earnings.view'],
    },
  };

  const hasPermission = (permId: string) => {
    if (isSuperAdminRole) return true; // Super admin has all permissions implicitly
    return rolePermissions.some((rp) => rp.role_id === selectedRoleId && rp.permission_id === permId);
  };

  const togglePermission = async (permId: string) => {
    if (isSuperAdminRole) {
      setFeedback({
        message: 'The Super Admin role is protected and possesses immutable global platform permissions.',
        type: 'error',
      });
      return;
    }

    try {
      const supabase = getSupabaseBrowserClient();
      const existing = rolePermissions.find(
        (rp) => rp.role_id === selectedRoleId && rp.permission_id === permId
      );

      if (existing) {
        // Remove permission
        if (supabase) {
          await supabase.from('role_permissions').delete().eq('id', existing.id);
        }
        setRolePermissions(rolePermissions.filter((rp) => rp.id !== existing.id));
        setFeedback({ message: 'Permission revoked successfully.', type: 'success' });
      } else {
        // Add permission
        if (supabase) {
          const { data } = await supabase
            .from('role_permissions')
            .insert({ role_id: selectedRoleId, permission_id: permId })
            .select()
            .single();

          if (data) {
            setRolePermissions([...rolePermissions, data as RolePermission]);
          }
        }
        setFeedback({ message: 'Permission granted successfully.', type: 'success' });
      }
    } catch (err: any) {
      setFeedback({ message: err.message || 'Failed to update permission.', type: 'error' });
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim() || !newRoleSlug.trim()) return;

    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('roles')
          .insert({
            name: newRoleName.trim(),
            slug: newRoleSlug.trim().toLowerCase().replace(/\s+/g, '_'),
            description: newRoleDesc.trim() || null,
            is_system: false,
            is_active: true,
          })
          .select()
          .single();

        if (error) throw new Error(error.message);

        if (data) {
          setRoles([...roles, data as Role]);
          setSelectedRoleId(data.id);
          setIsCreatingRole(false);
          setNewRoleName('');
          setNewRoleSlug('');
          setNewRoleDesc('');
          setFeedback({ message: `Role "${data.name}" created successfully.`, type: 'success' });
        }
      }
    } catch (err: any) {
      setFeedback({ message: err.message || 'Failed to create role.', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role & Permission Administration (RBAC)"
        description="Configure system roles, manage granular operational capabilities, and inspect PostgreSQL Row Level Security authorization matrices."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Role & Permissions' },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsCreatingRole(true)}
            className="gap-1.5 text-xs"
          >
            <Plus className="h-4 w-4" />
            Create Custom Role
          </Button>
        }
      />

      {feedback && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
              : 'bg-destructive/10 border-destructive/20 text-destructive'
          }`}
        >
          <span>{feedback.message}</span>
          <button onClick={() => setFeedback(null)} className="p-0.5 hover:opacity-75">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Role Selection Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {roles.map((r) => (
          <button
            key={r.id}
            onClick={() => setSelectedRoleId(r.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-medium transition-all ${
              selectedRoleId === r.id
                ? 'border-primary bg-primary text-primary-foreground font-semibold shadow-sm'
                : 'border-border bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground'
            }`}
          >
            {r.is_system && <Lock className="h-3 w-3 shrink-0" />}
            <span>{r.name}</span>
            {r.is_system && (
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-black/20 text-inherit font-mono">
                System
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Selected Role Overview & Permission Matrix */}
      {selectedRole && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Role Metadata Card */}
          <div className="lg:col-span-4 space-y-4">
            <Card className="border-border/80">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge variant={selectedRole.is_system ? 'secondary' : 'outline'} className="text-[10px]">
                    {selectedRole.is_system ? 'System Protected' : 'Custom Defined'}
                  </Badge>
                  <Badge variant={selectedRole.is_active ? 'success' : 'destructive'} className="text-[10px]">
                    {selectedRole.is_active ? 'Active' : 'Disabled'}
                  </Badge>
                </div>
                <CardTitle className="text-xl pt-2">{selectedRole.name}</CardTitle>
                <CardDescription className="text-xs font-mono">
                  slug: {selectedRole.slug}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <p className="text-muted-foreground leading-relaxed">
                  {selectedRole.description || 'No detailed description provided for this role.'}
                </p>

                {isSuperAdminRole ? (
                  <div className="p-3 rounded-lg border border-primary/20 bg-primary/5 text-primary space-y-1">
                    <span className="font-semibold flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5" />
                      Immutable Security Root
                    </span>
                    <p className="text-[11px] leading-relaxed">
                      Super Admin is protected by PostgreSQL functions and cannot be modified or deprived of capabilities.
                    </p>
                  </div>
                ) : (
                  <p className="text-[11px] text-muted-foreground italic border-t pt-2">
                    Toggle individual permissions on the right to customize operational access for associates assigned this role.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Granular Permission Matrix */}
          <div className="lg:col-span-8 space-y-6">
            {Object.entries(permissionCategories).map(([catKey, cat]) => {
              const CategoryIcon = cat.icon;
              const catPermissions = permissions.filter((p) => cat.keys.includes(p.permission_key));

              return (
                <Card key={catKey} className="border-border/80 overflow-hidden">
                  <div className="flex items-center gap-2.5 p-4 border-b border-border/60 bg-muted/20">
                    <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <CategoryIcon className="h-4 w-4" />
                    </div>
                    <h3 className="font-semibold text-xs text-foreground uppercase tracking-wider">
                      {cat.label}
                    </h3>
                  </div>

                  <CardContent className="p-0">
                    <Table>
                      <TableBody>
                        {catPermissions.map((perm) => {
                          const active = hasPermission(perm.id);
                          return (
                            <TableRow key={perm.id} className="hover:bg-muted/30">
                              <TableCell className="w-[45%]">
                                <div>
                                  <p className="text-xs font-semibold text-foreground">{perm.name}</p>
                                  <p className="text-[10px] font-mono text-muted-foreground">{perm.permission_key}</p>
                                </div>
                              </TableCell>
                              <TableCell className="text-xs text-muted-foreground">
                                {perm.description}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant={active ? 'default' : 'outline'}
                                  size="sm"
                                  onClick={() => togglePermission(perm.id)}
                                  disabled={isSuperAdminRole}
                                  className={`h-7 px-3 text-xs gap-1.5 ${
                                    active ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''
                                  }`}
                                >
                                  {active ? (
                                    <>
                                      <Check className="h-3 w-3" />
                                      Granted
                                    </>
                                  ) : (
                                    'Revoked'
                                  )}
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Create Role Modal */}
      {isCreatingRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in-50">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elevated space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <h3 className="font-bold text-base text-foreground">Create Custom Role</h3>
              <button onClick={() => setIsCreatingRole(false)} className="p-1 rounded text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRole} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Role Name *</label>
                <Input
                  required
                  placeholder="e.g. Senior Regional Recruiter"
                  value={newRoleName}
                  onChange={(e) => {
                    setNewRoleName(e.target.value);
                    if (!newRoleSlug) {
                      setNewRoleSlug(e.target.value.toLowerCase().replace(/\s+/g, '_'));
                    }
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">System Slug *</label>
                <Input
                  required
                  placeholder="e.g. regional_recruiter"
                  value={newRoleSlug}
                  onChange={(e) => setNewRoleSlug(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Description</label>
                <textarea
                  rows={2}
                  placeholder="Brief summary of duties and privileges..."
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  className="w-full rounded-md border border-input bg-background p-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsCreatingRole(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Create Role
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
