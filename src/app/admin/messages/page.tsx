'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquare, Shield, Users, AlertCircle, RefreshCw, Plus } from 'lucide-react';
import { ConversationList } from '@/features/messaging/components/conversation-list';
import { ChatPanel } from '@/features/messaging/components/chat-panel';
import { StartConversationModal } from '@/features/messaging/components/start-conversation-modal';
import { Button } from '@/components/ui/button';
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
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);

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
          .select('*, role:roles(name, slug)')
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
              prev.map((c) => {
                if (c.id === updatedConv.id) {
                  const isOpen = selectedConversation?.id === updatedConv.id;
                  return isOpen ? { ...updatedConv, admin_unread_count: 0 } : updatedConv;
                }
                return c;
              })
            );
            setSelectedConversation((curr) => {
              if (curr?.id === updatedConv.id) {
                return { ...updatedConv, admin_unread_count: 0 };
              }
              return curr;
            });
          } else if (payload.eventType === 'DELETE') {
            setConversations((prev) => prev.filter((c) => c.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, selectedConversation?.id]);

  const handleMarkAsRead = useCallback((convId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, admin_unread_count: 0 } : c))
    );
    setSelectedConversation((curr) =>
      curr?.id === convId ? { ...curr, admin_unread_count: 0 } : curr
    );
  }, []);

  const handleSelect = (conv: Conversation) => {
    handleMarkAsRead(conv.id);
    setSelectedConversation({ ...conv, admin_unread_count: 0 });
    setMobileShowChat(true);

    if (supabase && user && conv.admin_unread_count > 0) {
      supabase.rpc('mark_conversation_read', {
        p_conversation_id: conv.id,
        p_user_id: user.id,
      });
    }
  };

  const handleStartConversation = async (associate: TeamMember) => {
    if (!supabase || !associate.user_id) return;

    try {
      // 1. Get or create conversation via stored procedure
      const { data: convResult, error: rpcErr } = await supabase.rpc(
        'get_or_create_associate_conversation',
        { p_associate_id: associate.user_id }
      );

      if (rpcErr) throw rpcErr;
      if (!convResult) throw new Error('Failed to start conversation.');

      const targetId = typeof convResult === 'string' ? convResult : (convResult as any)?.id;

      let convData: Conversation | null = null;
      if (typeof convResult === 'object' && convResult !== null && (convResult as any).id) {
        convData = convResult as Conversation;
      } else {
        const { data, error } = await supabase
          .from('conversations')
          .select('*')
          .eq('id', targetId)
          .single();

        if (error) throw error;
        convData = data;
      }

      if (convData) {
        setConversations((prev) => {
          const exists = prev.some((c) => c.id === convData!.id);
          return exists ? prev : [convData!, ...prev];
        });

        setAssociatesMap((prev) => ({
          ...prev,
          [associate.user_id!]: associate,
        }));

        setSelectedConversation(convData);
        setMobileShowChat(true);
      }
    } catch (err: any) {
      console.error('Error starting associate conversation:', err);
      alert(err?.message || 'Failed to start conversation with associate.');
    }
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
            <h1 className="text-base font-bold text-foreground">USolve Connect — Associate Support Hub</h1>
            <p className="text-xs text-muted-foreground">
              Direct, private, end-to-end audit logged communications with registered Growth Associates.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            size="sm"
            onClick={() => setIsNewChatOpen(true)}
            className="h-8 gap-1.5 text-xs font-semibold shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Start Conversation</span>
          </Button>

          <div className="hidden sm:flex items-center space-x-4 text-xs text-muted-foreground pl-2 border-l border-border">
            <div className="flex items-center space-x-1.5">
              <Users className="h-3.5 w-3.5 text-primary" />
              <span>{conversations.length} Active Threads</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Shield className="h-3.5 w-3.5 text-emerald-500" />
              <span>RLS Isolated</span>
            </div>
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
            onStartNewChat={() => setIsNewChatOpen(true)}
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
              onMarkAsRead={handleMarkAsRead}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-muted/10">
              <div className="h-16 w-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <MessageSquare className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Select an Associate Conversation</h3>
              <p className="text-sm text-muted-foreground max-w-sm mb-5">
                Choose an associate from the left panel or click below to message any registered Growth Associate.
              </p>
              <Button
                onClick={() => setIsNewChatOpen(true)}
                className="gap-2 mb-6 text-xs font-semibold"
              >
                <Plus className="h-4 w-4" />
                <span>Start Conversation with Associate</span>
              </Button>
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

      {/* Start Conversation Modal */}
      <StartConversationModal
        isOpen={isNewChatOpen}
        onClose={() => setIsNewChatOpen(false)}
        onSelectAssociate={handleStartConversation}
        existingAssociateIds={conversations.map((c) => c.associate_id).filter(Boolean)}
      />
    </div>
  );
}
