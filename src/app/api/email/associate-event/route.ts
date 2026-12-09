import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendEmail } from '@/lib/email/service';
import {
  buildAssociateEventEmail,
  type AssociateEventEmailPayload,
} from '@/lib/email/associate-events';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as AssociateEventEmailPayload;
    if (!body?.eventType) {
      return NextResponse.json({ error: 'eventType is required.' }, { status: 400 });
    }

    const host = req.headers.get('host') || 'localhost:3000';
    const proto = host.includes('localhost') ? 'http' : 'https';
    const origin = `${proto}://${host}`;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabaseAdmin =
      supabaseUrl && serviceRoleKey ? createClient(supabaseUrl, serviceRoleKey) : null;

    const built = await buildAssociateEventEmail(supabaseAdmin, body, origin);
    if ('error' in built) {
      return NextResponse.json({ error: built.error }, { status: built.status });
    }

    const result = await sendEmail({
      to: built.to,
      subject: built.subject,
      html: built.html,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      messageId: result.messageId,
      simulated: result.simulated,
    });
  } catch (err: any) {
    console.error('Error in /api/email/associate-event:', err);
    return NextResponse.json({ error: err?.message || 'Internal server error.' }, { status: 500 });
  }
}
