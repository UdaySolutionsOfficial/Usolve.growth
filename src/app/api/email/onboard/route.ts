import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import {
  sendEmail,
  getOnboardingInvitationTemplate,
} from '@/lib/email/service';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { candidateName, candidateEmail, employeeId, teamMemberId } = body;

    if (!candidateEmail || !candidateName || !employeeId) {
      return NextResponse.json(
        { error: 'Candidate email, name, and employee ID are required.' },
        { status: 400 }
      );
    }

    const host = req.headers.get('host') || 'localhost:3000';
    const proto = host.includes('localhost') ? 'http' : 'https';
    const origin = `${proto}://${host}`;

    let invitationLink = `${origin}/setup-account?email=${encodeURIComponent(candidateEmail)}&employeeId=${encodeURIComponent(employeeId)}`;

    // If Supabase Service Role Key is configured, use official Supabase Auth Admin generateLink
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && serviceRoleKey) {
      try {
        const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);
        const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
          type: 'invite',
          email: candidateEmail,
          options: {
            redirectTo: `${origin}/setup-account`,
            data: {
              full_name: candidateName,
              employee_id: employeeId,
            },
          },
        });

        if (!linkError && linkData?.properties?.action_link) {
          invitationLink = linkData.properties.action_link;
        }
      } catch (authAdminErr) {
        console.warn('Supabase Auth Admin generateLink skipped, using signed activation link:', authAdminErr);
      }
    }

    // Generate deterministic HMAC token for URL verification if direct token link
    const tokenSecret = process.env.NEXTAUTH_SECRET || serviceRoleKey || 'usolve_secure_onboarding_token_key';
    const token = crypto
      .createHmac('sha256', tokenSecret)
      .update(`${candidateEmail}:${employeeId}`)
      .digest('hex');

    if (!invitationLink.includes('token_hash') && !invitationLink.includes('access_token')) {
      invitationLink += `&token=${token}`;
    }

    const html = getOnboardingInvitationTemplate({
      candidateName,
      employeeId,
      email: candidateEmail,
      invitationLink,
    });

    const result = await sendEmail({
      to: candidateEmail,
      subject: 'Official Invitation: Set Up Your USolve Growth Associate Account',
      html,
    });

    return NextResponse.json({
      success: true,
      emailSent: result.success && !result.simulated,
      simulated: result.simulated,
      messageId: result.messageId,
      error: result.error,
      invitationLink,
    });
  } catch (err: any) {
    console.error('API /api/email/onboard error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to dispatch onboarding email.' },
      { status: 500 }
    );
  }
}
