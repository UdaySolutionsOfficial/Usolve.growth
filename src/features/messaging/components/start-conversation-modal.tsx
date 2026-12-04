'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  MessageSquare,
  UserCheck,
  Loader2,
  Mail,
  Shield,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { TeamMember } from '@/types/database';

interface StartConversationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAssociate: (associate: TeamMember) => Promise<void>;
  existingAssociateIds: string[];
}

export function StartConversationModal({
  isOpen,
  onClose,
  onSelectAssociate,
  existingAssociateIds,
}: StartConversationModalProps) {
  const supabase = getSupabaseBrowserClient();
  const [associates, setAssociates] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [connectingId, setConnectingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !supabase) return;

    const fetchAssociates = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('team_members')
          .select('*, role:roles(name, slug)')
          .order('full_name', { ascending: true });

        if (error) throw error;
        setAssociates(data || []);
      } catch (err) {
        console.error('Failed to load associates for messaging:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssociates();
    setSearchQuery('');
  }, [isOpen, supabase]);

  if (!isOpen) return null;

  const filteredAssociates = associates.filter((a) => {
    // Only display members who have a user_id
    if (!a.user_id) return false;

    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;

    const name = a.full_name?.toLowerCase() || '';
    const email = a.email?.toLowerCase() || '';
    const empId = a.employee_id?.toLowerCase() || '';
    const roleName = (a.role as any)?.name?.toLowerCase() || '';

    return (
      name.includes(query) ||
      email.includes(query) ||
      empId.includes(query) ||
      roleName.includes(query)
    );
  });

  const handleConnect = async (associate: TeamMember) => {
    if (!associate.user_id) return;
    setConnectingId(associate.id);
    try {
      await onSelectAssociate(associate);
      onClose();
    } catch (err) {
      console.error('Failed to connect with associate:', err);
    } finally {
      setConnectingId(null);
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'GA';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Start Associate Conversation</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Connect directly with registered Growth Associates to send updates or discuss deals.
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0 rounded-full text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Search Input */}
        <div className="py-4 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by associate name, email, or employee ID..."
              className="pl-9 h-9 text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
          </div>
        </div>

        {/* Associate List */}
        <div className="flex-1 overflow-y-auto py-2 space-y-2">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-muted-foreground space-y-2">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <p className="text-xs">Loading registered associates...</p>
            </div>
          ) : filteredAssociates.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground space-y-2">
              <UserCheck className="h-8 w-8 mx-auto text-muted-foreground/60" />
              <p className="text-sm font-medium">No associates found</p>
              <p className="text-xs max-w-xs mx-auto">
                {searchQuery
                  ? 'No registered team member matched your search query.'
                  : 'There are currently no active team members registered on the platform.'}
              </p>
            </div>
          ) : (
            filteredAssociates.map((associate) => {
              const hasExisting = associate.user_id
                ? existingAssociateIds.includes(associate.user_id)
                : false;
              const isConnecting = connectingId === associate.id;

              return (
                <div
                  key={associate.id}
                  className="p-3.5 rounded-xl border border-border/80 bg-background/50 hover:bg-muted/40 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="relative shrink-0">
                      <Avatar
                        src={null}
                        fallback={getInitials(associate.full_name)}
                        className="h-10 w-10 border border-border font-semibold text-primary"
                      />
                      {associate.account_status === 'active' && (
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-background" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-semibold text-foreground truncate">
                          {associate.full_name}
                        </span>
                        {associate.employee_id && (
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1.5 py-0 text-muted-foreground font-mono"
                          >
                            {associate.employee_id}
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center space-x-2 text-xs text-muted-foreground mt-0.5 truncate">
                        <span className="truncate">{associate.email}</span>
                        <span>•</span>
                        <span className="text-primary/90 font-medium shrink-0">
                          {(associate.role as any)?.name || 'Growth Associate'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant={hasExisting ? 'outline' : 'default'}
                    onClick={() => handleConnect(associate)}
                    disabled={isConnecting}
                    className="shrink-0 text-xs h-8 px-3 font-medium"
                  >
                    {isConnecting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : hasExisting ? (
                      <>
                        <span>Open Chat</span>
                        <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5 mr-1" />
                        <span>Start Chat</span>
                      </>
                    )}
                  </Button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center space-x-1.5">
            <Shield className="h-3.5 w-3.5 text-emerald-500" />
            <span>Private & Audit Logged Channel</span>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} className="text-xs h-7">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
