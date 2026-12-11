import { NextResponse } from 'next/server';
import crypto from 'crypto';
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

    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const tokenSecret = process.env.NEXTAUTH_SECRET || serviceRoleKey || 'usolve_secure_onboarding_token_key';
    const token = crypto
      .createHmac('sha256', tokenSecret)
      .update(`${candidateEmail}:${employeeId}`)
      .digest('hex');

    // Always use the direct HMAC-signed setup-account URL so email security scanners
    // and Supabase Site URL settings can never consume or redirect the 1st-time link to localhost.
    const invitationLink = `${origin}/setup-account/?email=${encodeURIComponent(
      candidateEmail
    )}&employeeId=${encodeURIComponent(employeeId)}&token=${token}`;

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
