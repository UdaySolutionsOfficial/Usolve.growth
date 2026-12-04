'use client';

import React from 'react';
import { Search, MessageSquare, Filter, RefreshCw, UserCheck, Clock, Shield, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { cn } from '@/lib/utils/cn';
import type { Conversation, TeamMember } from '@/types/database';

interface ConversationListProps {
  conversations: Conversation[];
  associatesMap: Record<string, TeamMember>;
  selectedId: string | null;
  onSelect: (conv: Conversation) => void;
  isLoading: boolean;
  filter: 'all' | 'unread' | 'active';
  onFilterChange: (f: 'all' | 'unread' | 'active') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onRefresh: () => void;
  onStartNewChat?: () => void;
}

export function ConversationList({
  conversations,
  associatesMap,
  selectedId,
  onSelect,
  isLoading,
  filter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  onRefresh,
  onStartNewChat,
}: ConversationListProps) {
  // Filter logic
  const filteredConversations = conversations.filter((conv) => {
    const member = associatesMap[conv.associate_id];
    const name = member?.full_name?.toLowerCase() || '';
    const email = member?.email?.toLowerCase() || '';
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch = !query || name.includes(query) || email.includes(query);
    if (!matchesSearch) return false;

    if (filter === 'unread') return conv.id !== selectedId && (conv.admin_unread_count || 0) > 0;
    if (filter === 'active') return conv.status === 'active';
    return true;
  });

  const totalUnread = conversations.reduce(
    (acc, c) => acc + (c.id === selectedId ? 0 : (c.admin_unread_count || 0)),
    0
  );

  const formatTime = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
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
    <div className="flex flex-col h-full bg-card border-r border-border">
      {/* Header */}
      <div className="p-4 border-b border-border space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h2 className="text-lg font-bold tracking-tight text-foreground">USolve Connect</h2>
            {totalUnread > 0 && (
              <Badge variant="destructive" className="rounded-full px-2 py-0.5 text-xs font-semibold">
                {totalUnread} new
              </Badge>
            )}
          </div>
          <div className="flex items-center space-x-1.5">
            {onStartNewChat && (
              <Button
                variant="default"
                size="sm"
                onClick={onStartNewChat}
                className="h-8 px-2.5 text-xs font-semibold gap-1.5 shadow-sm"
                title="Start new conversation with associate"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Chat</span>
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onRefresh}
              disabled={isLoading}
              className="h-8 w-8 p-0"
              title="Refresh conversations"
            >
              <RefreshCw className={cn('h-4 w-4', isLoading && 'animate-spin')} />
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search associate name or email..."
            className="pl-9 h-9 text-sm"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-1.5 pt-1">
          <button
            type="button"
            onClick={() => onFilterChange('all')}
            className={cn(
              'px-2.5 py-1 text-xs font-medium rounded-full transition-colors',
              filter === 'all'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-muted/70 text-muted-foreground hover:bg-muted'
            )}
          >
            All ({conversations.length})
          </button>
          <button
            type="button"
            onClick={() => onFilterChange('unread')}
            className={cn(
              'px-2.5 py-1 text-xs font-medium rounded-full transition-colors flex items-center space-x-1',
              filter === 'unread'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-muted/70 text-muted-foreground hover:bg-muted'
            )}
          >
            <span>Unread</span>
            {totalUnread > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-destructive text-destructive-foreground rounded-full text-[10px]">
                {totalUnread}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => onFilterChange('active')}
            className={cn(
              'px-2.5 py-1 text-xs font-medium rounded-full transition-colors',
              filter === 'active'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-muted/70 text-muted-foreground hover:bg-muted'
            )}
          >
            Active
          </button>
        </div>
      </div>

      {/* Conversation Thread List */}
      <div className="flex-1 overflow-y-auto divide-y divide-border/60">
        {isLoading && conversations.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground space-y-2">
            <RefreshCw className="h-6 w-6 animate-spin mx-auto text-primary" />
            <p className="text-sm">Loading conversations...</p>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground space-y-3">
            <MessageSquare className="h-8 w-8 mx-auto text-muted-foreground/60" />
            <p className="text-sm font-semibold text-foreground">No conversations active</p>
            <p className="text-xs leading-relaxed max-w-xs mx-auto">
              {searchQuery
                ? 'No associate matches your search filter.'
                : 'Connect directly with any registered associate to discuss prospects, earnings, or operational updates.'}
            </p>
            {onStartNewChat && !searchQuery && (
              <Button
                size="sm"
                onClick={onStartNewChat}
                className="mt-2 text-xs font-semibold gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Connect with Associate</span>
              </Button>
            )}
          </div>
        ) : (
          filteredConversations.map((conv) => {
            const associate = associatesMap[conv.associate_id];
            const isSelected = conv.id === selectedId;
            const hasUnread = !isSelected && (conv.admin_unread_count || 0) > 0;

            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelect(conv)}
                className={cn(
                  'w-full text-left p-3.5 flex items-start space-x-3 transition-colors hover:bg-muted/50 focus:outline-none',
                  isSelected && 'bg-primary/10 border-l-4 border-primary',
                  hasUnread && !isSelected && 'bg-muted/20 font-medium'
                )}
              >
                {/* Avatar */}
                <div className="relative shrink-0 mt-0.5">
                  <Avatar
                    src={null}
                    fallback={getInitials(associate?.full_name)}
                    className="h-10 w-10 border border-border"
                  />
                  {associate?.account_status === 'active' && (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-background" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className={cn('text-sm truncate text-foreground', hasUnread ? 'font-semibold' : 'font-medium')}>
                      {associate?.full_name || 'Associate'}
                    </span>
                    <span className="text-[11px] text-muted-foreground shrink-0">
                      {formatTime(conv.last_message_at)}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground truncate mb-1">
                    {conv.last_message_preview || 'No messages yet'}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground/80 flex items-center gap-1">
                      <UserCheck className="h-3 w-3" />
                      {associate?.role?.name || associate?.engagement_model || 'Growth Associate'}
                    </span>

                    {hasUnread && (
                      <span className="h-4 min-w-[16px] px-1 bg-destructive text-destructive-foreground rounded-full text-[10px] font-bold flex items-center justify-center">
                        {conv.admin_unread_count}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
