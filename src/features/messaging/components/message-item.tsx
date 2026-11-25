'use client';

import React from 'react';
import {
  Check,
  CheckCheck,
  FileText,
  Image as ImageIcon,
  Calendar,
  Briefcase,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Message, MessageAttachment } from '@/types/database';

interface MessageItemProps {
  message: Message & { attachments?: MessageAttachment[] };
  isCurrentUser: boolean;
  senderName?: string;
}

export function MessageItem({ message, isCurrentUser, senderName }: MessageItemProps) {
  const formattedTime = new Date(message.created_at).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const isSystem = message.sender_type === 'system';

  if (isSystem) {
    return (
      <div className="flex justify-center my-3">
        <div className="rounded-full bg-muted/60 border border-border px-3.5 py-1 text-[11px] text-muted-foreground flex items-center gap-1.5 shadow-xs">
          <Sparkles className="h-3 w-3 text-primary" />
          <span>{message.content}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col ${isCurrentUser ? 'items-end' : 'items-start'} my-2`}>
      {/* Sender label for admin view if needed */}
      {!isCurrentUser && senderName && (
        <span className="text-[10px] text-muted-foreground font-medium mb-1 px-1">
          {senderName}
        </span>
      )}

      <div
        className={`relative max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-xs shadow-xs space-y-2 transition-all ${
          isCurrentUser
            ? 'bg-primary text-primary-foreground rounded-br-xs'
            : 'bg-card border border-border/80 text-foreground rounded-bl-xs'
        }`}
      >
        {/* Structured Referral Card */}
        {message.message_type === 'referral_card' && message.metadata && (
          <div
            className={`rounded-xl p-3 border space-y-2 ${
              isCurrentUser
                ? 'bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground'
                : 'bg-muted/40 border-border text-foreground'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5" />
                Referral Update
              </span>
              <Badge variant="outline" className="text-[10px] uppercase font-mono">
                {message.metadata.referral_number || 'Lead'}
              </Badge>
            </div>
            <div>
              <p className="font-bold text-sm">{message.metadata.customer_name || 'Client Lead'}</p>
              {message.metadata.company_name && (
                <p className="text-[11px] opacity-80">{message.metadata.company_name}</p>
              )}
            </div>
            {message.metadata.status && (
              <div className="flex items-center gap-2 pt-1 border-t border-current/10">
                <span className="text-[10px] opacity-80">Stage:</span>
                <span className="font-semibold uppercase tracking-wider text-[10px]">
                  {message.metadata.status.replace('_', ' ')}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Structured Meeting Card */}
        {message.message_type === 'meeting_card' && message.metadata && (
          <div
            className={`rounded-xl p-3 border space-y-2 ${
              isCurrentUser
                ? 'bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground'
                : 'bg-muted/40 border-border text-foreground'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                Client Meeting
              </span>
              <Badge variant="outline" className="text-[10px] uppercase">
                {message.metadata.meeting_mode || 'Video Call'}
              </Badge>
            </div>
            <div>
              <p className="font-bold text-sm">{message.metadata.title || 'Discovery Call'}</p>
              {message.metadata.meeting_date && (
                <p className="text-[11px] font-mono mt-0.5">
                  {new Date(message.metadata.meeting_date).toLocaleString()}
                </p>
              )}
            </div>
            {message.metadata.meeting_url && (
              <a
                href={message.metadata.meeting_url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1 text-[11px] font-medium underline mt-1 ${
                  isCurrentUser ? 'text-primary-foreground' : 'text-primary'
                }`}
              >
                Join Meeting Link
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}

        {/* Regular Message Text */}
        <p className="whitespace-pre-wrap leading-relaxed break-words font-sans">
          {message.content}
        </p>

        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="space-y-1.5 pt-1">
            {message.attachments.map(att => (
              <a
                key={att.id}
                href={att.storage_path}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-2 p-2 rounded-lg border transition-all ${
                  isCurrentUser
                    ? 'bg-primary-foreground/10 border-primary-foreground/20 hover:bg-primary-foreground/20'
                    : 'bg-background border-border hover:bg-muted/50'
                }`}
              >
                {att.mime_type.startsWith('image/') ? (
                  <ImageIcon className="h-4 w-4 shrink-0" />
                ) : (
                  <FileText className="h-4 w-4 shrink-0" />
                )}
                <div className="min-w-0 flex-1 truncate">
                  <p className="font-medium truncate">{att.file_name}</p>
                  <p className="text-[10px] opacity-70">
                    {Math.round(att.file_size / 1024)} KB
                  </p>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* Message Footer: Timestamp & Read Status */}
        <div
          className={`flex items-center justify-end gap-1 text-[10px] mt-1 ${
            isCurrentUser ? 'text-primary-foreground/80' : 'text-muted-foreground'
          }`}
        >
          <span>{formattedTime}</span>
          {isCurrentUser && (
            <span>
              {message.is_read ? (
                <span title="Read">
                  <CheckCheck className="h-3.5 w-3.5 text-sky-300 inline" />
                </span>
              ) : (
                <span title="Sent">
                  <Check className="h-3.5 w-3.5 inline" />
                </span>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
