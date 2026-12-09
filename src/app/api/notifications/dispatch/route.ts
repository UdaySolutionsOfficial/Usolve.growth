import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { type, conversationId, senderId, senderType, associateId, preview } = body;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: 'Supabase credentials are not configured on server.' },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    if (type === 'new_message') {
      const cleanPreview = (preview || 'Sent an attachment').trim().substring(0, 120);

      if (senderType === 'associate') {
        // Associate sent message -> Notify Admin team
        let senderName = 'Growth Associate';
        if (senderId) {
          const { data: member } = await supabase
            .from('team_members')
            .select('full_name')
            .eq('user_id', senderId)
            .maybeSingle();

          if (member?.full_name) {
            senderName = member.full_name;
          }
        }

        // Fetch only genuine admin and super_admin role IDs first (avoids PostgREST left-join leak)
        const { data: targetRoles } = await supabase
          .from('roles')
          .select('id')
          .in('slug', ['super_admin', 'admin']);

        const targetRoleIds = (targetRoles || []).map((r: any) => r.id).filter(Boolean);
        let adminUserIds: string[] = [];

        if (targetRoleIds.length > 0) {
          const { data: adminRoles } = await supabase
            .from('user_roles')
            .select('user_id')
            .in('role_id', targetRoleIds);

          adminUserIds = Array.from(
            new Set(
              (adminRoles || [])
                .map((r: any) => r.user_id)
                .filter((uid: string) => uid && uid !== senderId)
            )
          );
        }

        if (adminUserIds.length > 0) {
          const notifs = adminUserIds.map((adminId) => ({
            recipient_id: adminId,
            title: `💬 New Message from ${senderName}`,
            message: `"${cleanPreview}"`,
            type: 'system',
          }));

          await supabase.from('notifications').insert(notifs);
        }
      } else {
        // Admin sent message -> Notify Associate
        if (associateId && associateId !== senderId) {
          await supabase.from('notifications').insert({
            recipient_id: associateId,
            title: '💬 New Message from USolve Operations',
            message: `"${cleanPreview}"`,
            type: 'system',
          });
        }
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unsupported notification type.' }, { status: 400 });
  } catch (err: any) {
    console.error('Failed to dispatch notification:', err);
    return NextResponse.json(
      { error: err?.message || 'Notification dispatch failed.' },
      { status: 500 }
    );
  }
}
