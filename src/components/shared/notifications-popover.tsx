'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  CheckCircle2,
  Calendar,
  Sparkles,
  Info,
  Check,
  X,
  ExternalLink,
  MessageSquare,
  ChevronRight,
  Volume2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { AppNotification } from '@/types/database';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { playNotificationSound } from '@/lib/sound';

export function NotificationsPopover() {
  const router = useRouter();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const supabase = getSupabaseBrowserClient();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('recipient_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (data) setNotifications(data as AppNotification[]);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [user]);

  // Realtime live subscription with signature USolve sound
  useEffect(() => {
    if (!supabase || !user) return;

    const channel = supabase
      .channel(`user_notifications_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `recipient_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newNotif = payload.new as AppNotification;
            setNotifications((prev) => [newNotif, ...prev]);
            playNotificationSound();
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as AppNotification;
            setNotifications((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
          } else if (payload.eventType === 'DELETE') {
            setNotifications((prev) => prev.filter((n) => n.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, user]);

  const markAllAsRead = async () => {
    if (!user) return;
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      await supabase
        .from('notifications')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('recipient_id', user.id)
        .eq('is_read', false);

      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (err) {
      console.error('Failed to mark notifications as read:', err);
    }
  };

  const markSingleAsRead = async (id: string) => {
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      await supabase
        .from('notifications')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('id', id);

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const getIcon = (type: string, title?: string) => {
    const lowerTitle = (title || '').toLowerCase();
    if (type === 'message' || lowerTitle.includes('message') || lowerTitle.includes('💬')) {
      return <MessageSquare className="h-4 w-4 text-blue-500 shrink-0" />;
    }
    switch (type) {
      case 'client_approved':
      case 'success':
      case 'payment_verified':
      case 'commission':
      case 'payout_settled':
        return <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />;
      case 'meeting_scheduled':
        return <Calendar className="h-4 w-4 text-primary shrink-0" />;
      case 'referral_status':
      case 'milestone':
        return <Sparkles className="h-4 w-4 text-amber-500 shrink-0" />;
      default:
        return <Info className="h-4 w-4 text-muted-foreground shrink-0" />;
    }
  };

  const handleNotificationClick = async (n: AppNotification) => {
    if (!n.is_read) {
      await markSingleAsRead(n.id);
    }
    setIsOpen(false);

    const title = (n.title || '').toLowerCase();
    const msg = (n.message || '').toLowerCase();
    const isAdmin = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

    // 1. Message notification -> open chat
    if (title.includes('message') || title.includes('💬') || msg.includes('usolve connect') || msg.includes('chat')) {
      if (isAdmin) {
        router.push('/admin/messages');
      } else {
        router.push('/portal/messages');
      }
      return;
    }

    // 2. Payout / Settlement / Emergency payout notification
    if (title.includes('payout') || title.includes('settled') || title.includes('batch') || title.includes('emergency')) {
      if (isAdmin) {
        router.push('/admin/finance/payouts');
      } else {
        router.push('/portal/earnings');
      }
      return;
    }

    // 3. Commission notification
    if (title.includes('commission')) {
      if (isAdmin) {
        router.push('/admin/finance/commissions');
      } else {
        router.push('/portal/earnings');
      }
      return;
    }

    // 4. Client payment verified
    if (title.includes('payment') || title.includes('verified')) {
      if (isAdmin) {
        router.push('/admin/finance/payments');
      } else {
        router.push('/portal/earnings');
      }
      return;
    }

    // 5. CRM / Prospect / Referral
    if (title.includes('referral') || title.includes('prospect') || title.includes('client') || title.includes('meeting')) {
      if (isAdmin) {
        router.push('/admin/crm');
      } else {
        router.push('/portal/prospects');
      }
      return;
    }
  };

  return (
    <div className="relative" ref={popoverRef}>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) fetchNotifications();
        }}
        className="h-9 w-9 text-muted-foreground hover:text-foreground relative"
        aria-label="View Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
          </span>
        )}
      </Button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-2xl z-50 animate-in fade-in-50 zoom-in-95">
          <div className="flex items-center justify-between pb-3 border-b border-border/60">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-foreground">Notifications</span>
              {unreadCount > 0 && (
                <Badge variant="default" className="text-[10px] py-0 px-1.5 h-4">
                  {unreadCount} new
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playNotificationSound();
                }}
                title="Test USolve notification chime"
                className="text-muted-foreground hover:text-primary transition-colors p-1 rounded-md hover:bg-muted/80 flex items-center gap-1 text-[11px]"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span className="text-[10px] hidden sm:inline">Chime</span>
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-[11px] text-primary hover:underline font-medium"
                >
                  Mark all read
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 space-y-2 max-h-72 overflow-y-auto">
            {isLoading ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No notifications right now.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className={`p-3 rounded-lg border text-xs transition-all flex items-start gap-2.5 cursor-pointer group ${
                    n.is_read
                      ? 'border-border/40 bg-background/50 text-muted-foreground hover:bg-muted/40 hover:border-border'
                      : 'border-primary/20 bg-primary/5 text-foreground font-medium hover:bg-primary/10 hover:border-primary/40'
                  }`}
                  title="Click to view details"
                >
                  <div className="mt-0.5">{getIcon(n.type, n.title)}</div>
                  <div className="flex-1 space-y-0.5 min-w-0">
                    <div className="text-[11px] font-semibold text-foreground flex items-center justify-between">
                      <span className="truncate">{n.title}</span>
                      <span className="text-[9px] text-muted-foreground font-normal shrink-0 ml-1">
                        {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-muted-foreground line-clamp-2">
                      {n.message}
                    </p>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-primary shrink-0 mt-1 transition-colors" />
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
