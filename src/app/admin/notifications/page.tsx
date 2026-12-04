'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Bell,
  CheckCircle2,
  Calendar,
  Sparkles,
  Info,
  Check,
  Search,
  RefreshCw,
  Send,
  AlertCircle,
  Clock,
  Filter,
  CheckCheck,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type { AppNotification } from '@/types/database';
import { playNotificationSound } from '@/lib/sound';

export default function AdminNotificationsPage() {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);

  // Broadcast state
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  const fetchNotifications = useCallback(async () => {
    if (!supabase || !user) return;
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      if (data) setNotifications(data as AppNotification[]);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setIsLoading(false);
    }
  }, [supabase, user]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Realtime subscription
  useEffect(() => {
    if (!supabase) return;

    const channel = supabase
      .channel('admin_notifications_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setNotifications((prev) => [payload.new as AppNotification, ...prev]);
          playNotificationSound();
        } else if (payload.eventType === 'UPDATE') {
          const updated = payload.new as AppNotification;
          setNotifications((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
        } else if (payload.eventType === 'DELETE') {
          setNotifications((prev) => prev.filter((n) => n.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const markAllAsRead = async () => {
    if (!supabase || !user) return;
    try {
      await supabase
        .from('notifications')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('recipient_id', user.id)
        .eq('is_read', false);

      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
    }
  };

  const markSingleAsRead = async (id: string) => {
    if (!supabase) return;
    try {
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

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user || !broadcastTitle.trim() || !broadcastMessage.trim()) return;

    setIsBroadcasting(true);
    try {
      // Get all active team members / associates
      const { data: members } = await supabase
        .from('team_members')
        .select('user_id')
        .not('user_id', 'is', null);

      if (members && members.length > 0) {
        const notifInserts = members.map((m) => ({
          recipient_id: m.user_id as string,
          title: broadcastTitle.trim(),
          message: broadcastMessage.trim(),
          type: 'system' as const,
        }));

        await supabase.from('notifications').insert(notifInserts);

        // Also log audit
        await supabase.rpc('log_audit_event', {
          p_actor_id: user.id,
          p_action: 'broadcast_announcement',
          p_entity_type: 'system',
          p_new_data: { title: broadcastTitle, recipient_count: members.length },
        });
      }

      setBroadcastTitle('');
      setBroadcastMessage('');
      setShowBroadcastModal(false);
      fetchNotifications();
    } catch (err) {
      console.error('Error broadcasting notification:', err);
    } finally {
      setIsBroadcasting(false);
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    const title = n.title.toLowerCase();
    const msg = n.message.toLowerCase();
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch = !query || title.includes(query) || msg.includes(query);
    if (!matchesSearch) return false;

    if (filterType === 'unread') return !n.is_read;
    if (filterType !== 'all') return n.type === filterType;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'client_approved':
      case 'success':
      case 'payment_verified':
      case 'commission':
      case 'payout_settled':
        return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      case 'meeting_scheduled':
        return <Calendar className="h-4 w-4 text-primary" />;
      case 'referral_status':
      case 'milestone':
        return <Sparkles className="h-4 w-4 text-amber-500" />;
      default:
        return <Info className="h-4 w-4 text-sky-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center space-x-2">
            <Bell className="h-6 w-6 text-primary" />
            <span>Unified Notifications & Alerts</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Realtime alerts across referral workflows, client conversions, commission milestones, and operations.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead} className="h-9 text-xs">
              <CheckCheck className="h-4 w-4 mr-1.5" />
              Mark All as Read
            </Button>
          )}
          <Button size="sm" onClick={() => setShowBroadcastModal(true)} className="h-9 text-xs">
            <Send className="h-4 w-4 mr-1.5" />
            Send Broadcast
          </Button>
        </div>
      </div>

      {/* Stats and Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-border bg-card">
        <div className="flex items-center space-x-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search notifications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs"
            />
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 text-xs"
          >
            <option value="all">All Categories</option>
            <option value="unread">Unread Only ({unreadCount})</option>
            <option value="client_approved">Client Approved</option>
            <option value="meeting_scheduled">Meeting Scheduled</option>
            <option value="referral_status">Referral Status</option>
            <option value="system">System Broadcasts</option>
          </select>
        </div>

        <Button variant="ghost" size="sm" onClick={fetchNotifications} disabled={isLoading} className="h-9 text-xs">
          <RefreshCw className={`h-4 w-4 mr-1.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Notifications List */}
      <div className="rounded-xl border border-border bg-card overflow-hidden divide-y divide-border">
        {isLoading && notifications.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground space-y-2">
            <RefreshCw className="h-6 w-6 animate-spin mx-auto text-primary" />
            <p className="text-sm">Loading notification stream...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground space-y-2">
            <Bell className="h-8 w-8 mx-auto text-muted-foreground/60" />
            <p className="text-sm font-medium text-foreground">No notifications found</p>
            <p className="text-xs">You are completely up to date.</p>
          </div>
        ) : (
          filteredNotifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.is_read && markSingleAsRead(n.id)}
              className={`p-4 flex items-start justify-between gap-4 transition-colors hover:bg-muted/30 cursor-pointer ${
                !n.is_read ? 'bg-primary/5 font-medium' : ''
              }`}
            >
              <div className="flex items-start space-x-3 flex-1">
                <div className="mt-0.5 p-2 rounded-lg bg-background border border-border shrink-0">
                  {getTypeIcon(n.type)}
                </div>
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <h4 className="text-sm text-foreground">{n.title}</h4>
                    {!n.is_read && (
                      <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                    )}
                    <Badge variant="outline" className="text-[10px] uppercase font-bold">
                      {n.type.replace('_', ' ')}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{n.message}</p>
                  <span className="text-[10px] text-muted-foreground/80 mt-1 block">
                    {new Date(n.created_at).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>

              {!n.is_read && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    markSingleAsRead(n.id);
                  }}
                  className="h-7 text-[11px]"
                >
                  Mark read
                </Button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Broadcast Modal */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in-50">
          <div className="relative w-full max-w-lg rounded-xl border border-border bg-card shadow-xl overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center space-x-2">
                <Send className="h-5 w-5 text-primary" />
                <h3 className="text-base font-bold text-foreground">Send Broadcast Announcement</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBroadcastModal(false)}
                className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-muted/50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleBroadcast} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">
                  Announcement Title *
                </label>
                <Input
                  placeholder="e.g. Weekly Associate Incentive Bonus Announcement"
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  className="text-xs"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">
                  Message Content *
                </label>
                <textarea
                  className="w-full h-24 rounded-md border border-input bg-background px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Write message details delivered directly into every associate's notification inbox..."
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  required
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowBroadcastModal(false)}
                  disabled={isBroadcasting}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={isBroadcasting}>
                  {isBroadcasting ? 'Broadcasting...' : 'Send Broadcast'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
