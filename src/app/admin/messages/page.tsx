'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquare, Shield, Users, AlertCircle, RefreshCw } from 'lucide-react';
import { ConversationList } from '@/features/messaging/components/conversation-list';
import { ChatPanel } from '@/features/messaging/components/chat-panel';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type { Conversation, TeamMember } from '@/types/database';

export default function AdminMessagesPage() {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [associatesMap, setAssociatesMap] = useState<Record<string, TeamMember>>({});
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'active'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileShowChat, setMobileShowChat] = useState(false);

  // 1. Fetch conversations & associate profiles
  const loadConversations = useCallback(async () => {
    if (!supabase) return;
    setIsLoading(true);

    try {
      const { data: convData, error: convErr } = await supabase
        .from('conversations')
        .select('*')
        .order('last_message_at', { ascending: false });

      if (convErr) throw convErr;
      const convList: Conversation[] = convData || [];
      setConversations(convList);

      // Fetch team member profile for each associate_id
      const associateIds = Array.from(new Set(convList.map((c) => c.associate_id).filter(Boolean)));
      if (associateIds.length > 0) {
        const { data: teamData } = await supabase
          .from('team_members')
          .select('*')
          .in('user_id', associateIds);

        if (teamData) {
          const map: Record<string, TeamMember> = {};
          for (const m of teamData) {
            if (m.user_id) {
              map[m.user_id] = m;
            }
          }
          setAssociatesMap(map);
        }
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // 2. Realtime subscription for conversation updates
  useEffect(() => {
    if (!supabase) return;

    const channel = supabase
      .channel('admin_conversations_channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'conversations' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newConv = payload.new as Conversation;
            setConversations((prev) => [newConv, ...prev.filter((c) => c.id !== newConv.id)]);
          } else if (payload.eventType === 'UPDATE') {
            const updatedConv = payload.new as Conversation;
            setConversations((prev) =>
              prev.map((c) => (c.id === updatedConv.id ? updatedConv : c))
            );
            setSelectedConversation((curr) => (curr?.id === updatedConv.id ? updatedConv : curr));
          } else if (payload.eventType === 'DELETE') {
            setConversations((prev) => prev.filter((c) => c.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const handleSelect = (conv: Conversation) => {
    setSelectedConversation(conv);
    setMobileShowChat(true);
  };

  const selectedAssociate = selectedConversation
    ? associatesMap[selectedConversation.associate_id] || null
    : null;

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden">
      {/* Top Banner */}
      <div className="bg-card border-b border-border px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-foreground">USolve Connect â€” Associate Support Hub</h1>
            <p className="text-xs text-muted-foreground">
              Direct, private, end-to-end audit logged communications with registered Growth Associates.
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center space-x-4 text-xs text-muted-foreground">
          <div className="flex items-center space-x-1.5">
            <Users className="h-3.5 w-3.5 text-primary" />
            <span>{conversations.length} Associates Connected</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Shield className="h-3.5 w-3.5 text-emerald-500" />
            <span>RLS Isolated</span>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Column: Conversation List */}
        <div
          className={`w-full md:w-80 lg:w-96 shrink-0 h-full ${
            mobileShowChat ? 'hidden md:block' : 'block'
          }`}
        >
          <ConversationList
            conversations={conversations}
            associatesMap={associatesMap}
            selectedId={selectedConversation?.id || null}
            onSelect={handleSelect}
            isLoading={isLoading}
            filter={filter}
            onFilterChange={setFilter}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onRefresh={loadConversations}
          />
        </div>

        {/* Right Column: Chat Panel */}
        <div
          className={`flex-1 h-full bg-background ${
            !mobileShowChat ? 'hidden md:flex' : 'flex'
          } flex-col`}
        >
          {selectedConversation ? (
            <ChatPanel
              conversation={selectedConversation}
              associateProfile={selectedAssociate}
              isAdminView={true}
              onBack={() => setMobileShowChat(false)}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-muted/10">
              <div className="h-16 w-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <MessageSquare className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Select an Associate Conversation</h3>
              <p className="text-sm text-muted-foreground max-w-sm mb-6">
                Choose an associate from the left panel to review client updates, verify prospect notes, schedule meetings, or answer operational inquiries.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left max-w-md w-full">
                <div className="p-3 rounded-lg border border-border bg-card text-xs space-y-1">
                  <span className="font-semibold text-foreground">Quick Templates</span>
                  <p className="text-muted-foreground">Send pre-approved updates on referral milestones and meetings with one click.</p>
                </div>
                <div className="p-3 rounded-lg border border-border bg-card text-xs space-y-1">
                  <span className="font-semibold text-foreground">Secure Context Cards</span>
                  <p className="text-muted-foreground">Directly embed live prospect statuses or meeting confirmations in the stream.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
