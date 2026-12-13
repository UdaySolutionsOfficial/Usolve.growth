import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendEmail, getPasswordResetOtpTemplate } from '@/lib/email/service';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string };
    const normalizedEmail = body?.email?.trim().toLowerCase() || '';

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: 'Authentication service is not configured on server.' },
        { status: 500 }
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: linkData, error: linkErr } = await adminClient.auth.admin.generateLink({
      type: 'recovery',
      email: normalizedEmail,
    });

    const otpCode = linkData?.properties?.email_otp;
    if (!linkErr && otpCode) {
      const html = getPasswordResetOtpTemplate({
        otpCode,
        email: normalizedEmail,
      });

      await sendEmail({
        to: normalizedEmail,
        subject: `${otpCode} is your USolve Password Reset Code`,
        html,
      });
    }

    // Always return generic success to prevent account email enumeration
    return NextResponse.json({
      success: true,
      message: 'If an account exists for this email, a verification code has been sent.',
    });
  } catch (err: any) {
    console.error('Error in /api/auth/forgot-password:', err);
    return NextResponse.json(
      { error: err?.message || 'Unable to process password reset request.' },
      { status: 500 }
    );
  }
}
