'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Send,
  Paperclip,
  Smile,
  Sparkles,
  Calendar,
  Briefcase,
  Layers,
  ChevronDown,
  X,
  Loader2,
  FileText,
  AlertCircle,
  Clock,
  User,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { MessageItem } from './message-item';
import type {
  Conversation,
  Message,
  MessageAttachment,
  QuickMessageTemplate,
  TeamMember,
  Prospect,
  CrmMeeting,
} from '@/types/database';
import { playNotificationSound } from '@/lib/sound';

interface ChatPanelProps {
  conversation: Conversation;
  associateProfile?: TeamMember | null;
  isAdminView?: boolean;
  onBack?: () => void;
  onMarkAsRead?: (conversationId: string) => void;
}

export function ChatPanel({
  conversation,
  associateProfile,
  isAdminView = false,
  onBack,
  onMarkAsRead,
}: ChatPanelProps) {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [messages, setMessages] = useState<Array<Message & { attachments?: MessageAttachment[] }>>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  // Modals & Popovers for structured messages
  const [templates, setTemplates] = useState<QuickMessageTemplate[]>([]);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [isProspectsOpen, setIsProspectsOpen] = useState(false);
  const [meetings, setMeetings] = useState<CrmMeeting[]>([]);
  const [isMeetingsOpen, setIsMeetingsOpen] = useState(false);

  // Attachment state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 1. Fetch historical messages
  const fetchMessages = useCallback(async () => {
    if (!supabase || !conversation.id) return;
    setIsLoading(true);

    try {
      const { data: msgsData, error: msgErr } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversation.id)
        .order('created_at', { ascending: true });

      if (msgErr) throw msgErr;

      // Fetch attachments for these messages
      const msgIds = (msgsData || []).map(m => m.id);
      let attachmentsMap = new Map<string, MessageAttachment[]>();

      if (msgIds.length > 0) {
        const { data: attData } = await supabase
          .from('message_attachments')
          .select('*')
          .in('message_id', msgIds);

        if (attData) {
          for (const att of attData) {
            const list = attachmentsMap.get(att.message_id) || [];
            list.push(att);
            attachmentsMap.set(att.message_id, list);
          }
        }
      }

      const combined = (msgsData || []).map(m => ({
        ...m,
        attachments: attachmentsMap.get(m.id) || [],
      }));

      setMessages(combined);

      // Mark conversation as read
      if (user) {
        await supabase.rpc('mark_conversation_read', {
          p_conversation_id: conversation.id,
          p_user_id: user.id,
        });
        onMarkAsRead?.(conversation.id);
      }
    } catch (err) {
      console.error('Failed to load conversation messages:', err);
    } finally {
      setIsLoading(false);
      setTimeout(scrollToBottom, 100);
    }
  }, [supabase, conversation.id, user, onMarkAsRead]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // 2. Realtime Subscription
  useEffect(() => {
    if (!supabase || !conversation.id) return;

    const channel = supabase
      .channel(`realtime:messages:${conversation.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversation.id}`,
        },
        payload => {
          const newMsg = payload.new as Message;
          setMessages(prev => {
            if (prev.some(m => m.id === newMsg.id)) return prev;
            return [...prev, { ...newMsg, attachments: [] }];
          });

          // Mark as read and play signature sound if user is viewing
          if (user && newMsg.sender_id !== user.id) {
            playNotificationSound();
            supabase.rpc('mark_conversation_read', {
              p_conversation_id: conversation.id,
              p_user_id: user.id,
            });
            onMarkAsRead?.(conversation.id);
          }

          setTimeout(scrollToBottom, 100);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, conversation.id, user, onMarkAsRead]);

  // 3. Load quick templates and CRM items for admin
  useEffect(() => {
    if (!isAdminView || !supabase) return;

    async function loadAdminContext() {
      if (!supabase) return;
      try {
        const [tplRes, prsRes, mtgRes] = await Promise.all([
          supabase.from('quick_message_templates').select('*').eq('is_active', true).order('display_order'),
          supabase.from('prospects').select('*').eq('referrer_id', conversation.associate_id).order('created_at', { ascending: false }).limit(5),
          supabase.from('crm_meetings').select('*').order('meeting_date', { ascending: false }).limit(5),
        ]);

        if (tplRes.data) setTemplates(tplRes.data);
        if (prsRes.data) setProspects(prsRes.data);
        if (mtgRes.data) setMeetings(mtgRes.data);
      } catch (err) {
        console.error('Failed to load admin messaging context:', err);
      }
    }

    loadAdminContext();
  }, [isAdminView, supabase, conversation.associate_id]);

  // 4. Send Message Handler
  const handleSendMessage = async (
    customText?: string,
    messageType: 'text' | 'quick_template' | 'referral_card' | 'meeting_card' = 'text',
    metadata: Record<string, any> = {}
  ) => {
    const textToSend = (customText !== undefined ? customText : inputText).trim();
    if ((!textToSend && !selectedFile) || !user || !supabase) return;

    setIsSending(true);
    try {
      // 1. Call atomic send procedure
      const { data, error } = await supabase.rpc('send_usolve_message', {
        p_conversation_id: conversation.id,
        p_sender_id: user.id,
        p_content: textToSend || (selectedFile ? `Attachment: ${selectedFile.name}` : ''),
        p_message_type: messageType,
        p_metadata: metadata,
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error || 'Failed to deliver message.');

      const messageId = data.message_id;

      // 2. Handle File Attachment upload if present
      if (selectedFile && messageId) {
        const fileExt = selectedFile.name.split('.').pop();
        const safeName = `${conversation.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { data: uploadData, error: uploadErr } = await supabase.storage
          .from('message-attachments')
          .upload(safeName, selectedFile, {
            cacheControl: '3600',
            upsert: false,
          });

        let storageUrl = '';
        if (!uploadErr && uploadData) {
          const { data: urlData } = await supabase.storage
            .from('message-attachments')
            .createSignedUrl(uploadData.path, 86400); // 24-hour signed URL
          storageUrl = urlData?.signedUrl || uploadData.path;
        } else {
          // Fallback object URL
          storageUrl = URL.createObjectURL(selectedFile);
        }

        await supabase.from('message_attachments').insert({
          message_id: messageId,
          file_name: selectedFile.name,
          file_size: selectedFile.size,
          mime_type: selectedFile.type || 'application/octet-stream',
          storage_path: storageUrl,
        });

        setSelectedFile(null);
      }

      // 3. Dispatch real-time in-app notification to the recipient
      const previewText = textToSend || (selectedFile ? `Attachment: ${selectedFile.name}` : 'Sent a file');
      fetch('/api/notifications/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'new_message',
          conversationId: conversation.id,
          senderId: user.id,
          senderType: isAdminView ? 'admin' : 'associate',
          associateId: conversation.associate_id,
          preview: previewText,
        }),
      }).catch((dispatchErr) => {
        console.warn('Background notification dispatch notice:', dispatchErr);
      });

      setInputText('');
      fetchMessages();
    } catch (err: any) {
      console.error('Error sending message:', err);
      alert(`Could not send message: ${err.message || 'Network error'}`);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-background rounded-xl border border-border/80 overflow-hidden shadow-xs">
      {/* Active Conversation Topbar */}
      <div className="h-16 px-4 py-3 border-b border-border/80 bg-card flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          {onBack && (
            <Button variant="ghost" size="sm" onClick={onBack} className="sm:hidden -ml-2 h-8 px-2 text-xs">
              Back
            </Button>
          )}

          <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0 border border-primary/20">
            {isAdminView
              ? associateProfile?.full_name?.charAt(0).toUpperCase() || 'GA'
              : 'US'}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-foreground">
                {isAdminView ? associateProfile?.full_name || 'Growth Associate' : 'USolve Management & Desk'}
              </h3>
              {isAdminView && associateProfile?.employee_id && (
                <Badge variant="outline" className="text-[10px] font-mono">
                  {associateProfile.employee_id}
                </Badge>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
              <span>Direct Secure Channel</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-primary inline" />
                Private & RLS Isolated
              </span>
            </p>
          </div>
        </div>

        {/* Topbar Actions */}
        <div className="flex items-center gap-2">
          {isAdminView && (
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsTemplatesOpen(!isTemplatesOpen)}
                className="gap-1.5 text-xs h-8"
              >
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                Templates
              </Button>

              {/* Quick Templates Dropdown */}
              {isTemplatesOpen && (
                <div className="absolute right-0 top-10 z-50 w-72 rounded-xl border border-border bg-card p-2 shadow-xl space-y-1 animate-in fade-in">
                  <div className="flex items-center justify-between px-2 py-1 text-xs font-semibold text-muted-foreground">
                    <span>Quick Templates</span>
                    <button onClick={() => setIsTemplatesOpen(false)}>
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="max-h-60 overflow-y-auto space-y-1 text-xs">
                    {templates.map(tpl => (
                      <button
                        key={tpl.id}
                        onClick={() => {
                          setInputText(tpl.content);
                          setIsTemplatesOpen(false);
                        }}
                        className="w-full text-left p-2 rounded-lg hover:bg-muted transition-colors"
                      >
                        <p className="font-medium text-foreground">{tpl.title}</p>
                        <p className="text-[11px] text-muted-foreground line-clamp-1">{tpl.content}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Message Stream Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-1 bg-muted/10">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin text-primary mb-2" />
            <p className="text-xs">Loading secure message history...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto p-6 text-muted-foreground">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">USolve Connect Private Chat</h4>
            <p className="text-xs mt-1 leading-relaxed">
              This channel is dedicated strictly between you and USolve leadership. Message history is private and protected by database Row-Level Security.
            </p>
          </div>
        ) : (
          messages.map(msg => (
            <MessageItem
              key={msg.id}
              message={msg}
              isCurrentUser={msg.sender_id === user?.id}
              senderName={msg.sender_type === 'admin' ? 'USolve Admin' : associateProfile?.full_name}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Attachment Preview Chip */}
      {selectedFile && (
        <div className="px-4 py-2 bg-muted/40 border-t border-border/80 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 truncate">
            <Paperclip className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="font-medium truncate">{selectedFile.name}</span>
            <span className="text-[10px] text-muted-foreground shrink-0">
              ({Math.round(selectedFile.size / 1024)} KB)
            </span>
          </div>
          <button
            onClick={() => setSelectedFile(null)}
            className="p-1 rounded text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Structured Ingestion Tray (Admin Only) */}
      {isAdminView && (
        <div className="px-4 py-1.5 bg-card border-t border-border/60 flex items-center gap-2 text-xs">
          <span className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wider">
            Insert Card:
          </span>

          {/* Referral Card Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsProspectsOpen(!isProspectsOpen);
                setIsMeetingsOpen(false);
              }}
              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md border border-border hover:bg-muted font-medium text-foreground transition-all"
            >
              <Briefcase className="h-3 w-3 text-indigo-500" />
              Referral Status
              <ChevronDown className="h-3 w-3" />
            </button>

            {isProspectsOpen && (
              <div className="absolute left-0 bottom-8 z-50 w-72 rounded-xl border border-border bg-card p-2 shadow-2xl space-y-1">
                <p className="text-[11px] font-semibold text-muted-foreground px-2 py-1">
                  Select Referred Client Lead
                </p>
                {prospects.length === 0 ? (
                  <p className="text-[11px] text-muted-foreground p-2">No active prospects found for this associate.</p>
                ) : (
                  prospects.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        handleSendMessage(
                          `Regarding your referred client: ${p.customer_name}`,
                          'referral_card',
                          {
                            prospect_id: p.id,
                            referral_number: p.referral_number,
                            customer_name: p.customer_name,
                            company_name: p.company_name,
                            status: p.status,
                          }
                        );
                        setIsProspectsOpen(false);
                      }}
                      className="w-full text-left p-2 rounded-lg hover:bg-muted text-xs transition-colors"
                    >
                      <p className="font-semibold text-foreground">{p.customer_name}</p>
                      <p className="text-[10px] text-muted-foreground font-mono">
                        {p.referral_number || 'Lead'} • {p.status.toUpperCase()}
                      </p>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Meeting Card Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsMeetingsOpen(!isMeetingsOpen);
                setIsProspectsOpen(false);
              }}
              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md border border-border hover:bg-muted font-medium text-foreground transition-all"
            >
              <Calendar className="h-3 w-3 text-emerald-500" />
              Meeting Invite
              <ChevronDown className="h-3 w-3" />
            </button>

            {isMeetingsOpen && (
              <div className="absolute left-0 bottom-8 z-50 w-72 rounded-xl border border-border bg-card p-2 shadow-2xl space-y-1">
                <p className="text-[11px] font-semibold text-muted-foreground px-2 py-1">
                  Select Scheduled Meeting
                </p>
                {meetings.length === 0 ? (
                  <p className="text-[11px] text-muted-foreground p-2">No meetings found in CRM.</p>
                ) : (
                  meetings.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        handleSendMessage(
                          `Discovery call scheduled: ${m.title}`,
                          'meeting_card',
                          {
                            meeting_id: m.id,
                            title: m.title,
                            meeting_date: m.meeting_date,
                            meeting_mode: m.meeting_mode,
                            meeting_url: m.meeting_url,
                          }
                        );
                        setIsMeetingsOpen(false);
                      }}
                      className="w-full text-left p-2 rounded-lg hover:bg-muted text-xs transition-colors"
                    >
                      <p className="font-semibold text-foreground">{m.title}</p>
                      <p className="text-[10px] text-muted-foreground font-mono">
                        {new Date(m.meeting_date).toLocaleDateString()} • {m.meeting_mode}
                      </p>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Reply Box */}
      <div className="p-3 border-t border-border/80 bg-card">
        <form
          onSubmit={e => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={e => {
              if (e.target.files && e.target.files[0]) {
                setSelectedFile(e.target.files[0]);
              }
            }}
            className="hidden"
          />

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="h-9 w-9 p-0 text-muted-foreground hover:text-foreground shrink-0"
            title="Attach file or screenshot"
          >
            <Paperclip className="h-4 w-4" />
          </Button>

          <Input
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isAdminView
                ? 'Reply to associate as USolve Admin...'
                : 'Message USolve management (questions, deal notes, documents)...'
            }
            className="h-9 text-xs flex-1"
          />

          <Button
            type="submit"
            size="sm"
            disabled={(!inputText.trim() && !selectedFile) || isSending}
            className="h-9 px-3 gap-1.5 text-xs bg-primary hover:bg-primary/90 text-primary-foreground shrink-0"
          >
            {isSending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Send</span>
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
