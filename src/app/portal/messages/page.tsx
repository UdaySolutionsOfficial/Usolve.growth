'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquare, Shield, HelpCircle, Loader2, Sparkles, PhoneCall, CheckCircle } from 'lucide-react';
import { ChatPanel } from '@/features/messaging/components/chat-panel';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Conversation, TeamMember } from '@/types/database';

export default function AssociateMessagesPage() {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [profile, setProfile] = useState<TeamMember | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const initConversation = useCallback(async () => {
    if (!supabase || !user) return;
    setIsLoading(true);
    setError(null);

    try {
      // 1. Get or create conversation via stored procedure
      const { data: convResult, error: rpcErr } = await supabase.rpc(
        'get_or_create_associate_conversation',
        { p_associate_id: user.id }
      );

      if (rpcErr) throw rpcErr;
      if (!convResult) throw new Error('Could not initialize conversation session.');

      const targetId = typeof convResult === 'string' ? convResult : (convResult as any)?.id;
      if (!targetId) throw new Error('Invalid conversation identifier received.');

      // 2. Fetch full conversation record (or use convResult if full)
      let convData: Conversation | null = null;
      if (typeof convResult === 'object' && convResult !== null && (convResult as any).id) {
        convData = convResult as Conversation;
      } else {
        const { data, error: convErr } = await supabase
          .from('conversations')
          .select('*')
          .eq('id', targetId)
          .single();

        if (convErr) throw convErr;
        convData = data;
      }

      setConversation(convData);

      // 3. Fetch associate profile
      const { data: teamData } = await supabase
        .from('team_members')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (teamData) {
        setProfile(teamData);
      }
    } catch (err: any) {
      console.error('Error initializing associate messaging:', err);
      const isSchemaCacheError = err?.message?.includes('schema cache') || err?.message?.includes('get_or_create_associate_conversation');
      setError(
        isSchemaCacheError
          ? 'Messaging service database migration is pending execution. Please ensure the Phase 5 messaging migration has been run in the Supabase SQL Editor.'
          : err?.message || 'Failed to connect to USolve support.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [supabase, user]);

  useEffect(() => {
    if (user) {
      initConversation();
    }
  }, [user, initConversation]);

  // Realtime subscription for updates to this conversation
  useEffect(() => {
    if (!supabase || !conversation?.id) return;

    const channel = supabase
      .channel(`associate_conv_${conversation.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'conversations',
          filter: `id=eq.${conversation.id}`,
        },
        (payload) => {
          setConversation(payload.new as Conversation);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, conversation?.id]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm font-medium text-muted-foreground">
          Connecting to USolve Operations line...
        </p>
      </div>
    );
  }

  if (error || !conversation) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 rounded-xl border border-destructive/30 bg-destructive/5 text-center space-y-4">
        <div className="h-12 w-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
          <MessageSquare className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-foreground">Messaging Unavailable</h3>
          <p className="text-xs text-muted-foreground mt-1">
            {error || 'Unable to establish secure chat connection with USolve Admin.'}
          </p>
        </div>
        <Button onClick={initConversation} size="sm" variant="outline">
          Retry Connection
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-5xl mx-auto rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-card border-b border-border px-5 py-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
            US
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-sm font-bold text-foreground">USolve Admin & Support Team</h1>
              <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-500/30 bg-emerald-500/10">
                Official Channel
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Direct, private support for prospect reviews, client inquiries, meeting assistance & commission help.
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center space-x-3 text-xs text-muted-foreground">
          <div className="flex items-center space-x-1">
            <Shield className="h-3.5 w-3.5 text-emerald-500" />
            <span>End-to-End Logged</span>
          </div>
        </div>
      </div>

      {/* Embedded Chat Panel */}
      <div className="flex-1 overflow-hidden">
        <ChatPanel
          conversation={conversation}
          associateProfile={profile}
          isAdminView={false}
        />
      </div>
    </div>
  );
}
