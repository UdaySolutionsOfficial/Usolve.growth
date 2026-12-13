// ==============================================================================
// USolve Growth Platform — Cloudflare Pages Functions API Router
// Powers /api/* endpoints alongside Next.js static export (out/) on Cloudflare Pages.
// ==============================================================================

import { createClient } from '@supabase/supabase-js';
import {
  getApplicationReceivedTemplate,
  getInterviewInvitationTemplate,
  getOnboardingInvitationTemplate,
  getPasswordResetOtpTemplate,
} from '../../src/lib/email/templates';
import {
  buildAssociateEventEmail,
  type AssociateEventEmailPayload,
} from '../../src/lib/email/associate-events';
import {
  handleAdminDeleteAssociate,
  type DeleteAssociatePayload,
} from '../../src/lib/admin/delete-associate';

interface Env {
  NEXT_PUBLIC_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  RESEND_REPLY_TO?: string;
  TURNSTILE_SECRET_KEY?: string;
  CLOUDFLARE_TURNSTILE_SECRET_KEY?: string;
  NEXTAUTH_SECRET?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const CLOUDFLARE_SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });
}

async function dispatchResendEmail(
  env: Env,
  opts: { to: string | string[]; subject: string; html: string }
) {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.RESEND_FROM_EMAIL?.trim() || 'USolve Team <team@usolve.in>';
  const replyTo = env.RESEND_REPLY_TO?.trim();
  const recipients = Array.isArray(opts.to) ? opts.to : [opts.to];

  if (!apiKey) {
    return { success: true, simulated: true, messageId: `sim_${Date.now()}` };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: recipients,
        subject: opts.subject,
        html: opts.html,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });

    const data = (await res.json()) as { id?: string; message?: string };
    if (!res.ok) {
      return {
        success: false,
        simulated: false,
        error: data?.message || 'Failed to dispatch email via Resend.',
      };
    }
    return { success: true, simulated: false, messageId: data.id };
  } catch (err: any) {
    return { success: false, simulated: false, error: err?.message || 'Network error during email dispatch.' };
  }
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function handleTurnstileVerify(request: Request, env: Env): Promise<Response> {
  const body = (await request.json()) as { token?: string; action?: string };
  const { token, action } = body;

  if (!token || typeof token !== 'string' || !token.trim()) {
    return json(
      {
        success: false,
        error: 'Missing Cloudflare Turnstile verification token. Please complete the security check.',
      },
      400
    );
  }

  const secretKey = env.TURNSTILE_SECRET_KEY?.trim() || env.CLOUDFLARE_TURNSTILE_SECRET_KEY?.trim();
  if (!secretKey) {
    return json({ success: true, simulated: true });
  }

  const remoteIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    undefined;

  const formData = new URLSearchParams({
    secret: secretKey,
    response: token.trim(),
  });
  if (remoteIp) formData.set('remoteip', remoteIp);

  const verifyRes = await fetch(CLOUDFLARE_SITEVERIFY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData,
  });

  const verifyData = (await verifyRes.json()) as {
    success: boolean;
    hostname?: string;
    action?: string;
    challenge_ts?: string;
    'error-codes'?: string[];
  };

  if (!verifyData.success) {
    return json(
      {
        success: false,
        error: 'Security challenge failed or expired. Please verify again before submitting.',
        errorCodes: verifyData['error-codes'] || [],
      },
      403
    );
  }

  if (action && verifyData.action && verifyData.action !== action) {
    return json(
      {
        success: false,
        error: 'Security challenge action mismatch. Please refresh and try again.',
      },
      403
    );
  }

  return json({
    success: true,
    hostname: verifyData.hostname,
    action: verifyData.action,
    challenge_ts: verifyData.challenge_ts,
  });
}

async function handleSetupCandidate(request: Request, env: Env): Promise<Response> {
  const body = (await request.json()) as {
    email?: string;
    employeeId?: string;
    password?: string;
    token?: string;
  };
  const { email, employeeId, password, token } = body;

  if (!email || !password || password.length < 8) {
    return json({ error: 'Valid email and password (minimum 8 characters) are required.' }, 400);
  }

  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl) return json({ error: 'Supabase URL is not configured.' }, 500);
  if (!serviceRoleKey) {
    return json({ error: 'Missing SUPABASE_SERVICE_ROLE_KEY in environment variables.' }, 500);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  let member: {
    id: string;
    user_id: string | null;
    employee_id: string;
    full_name: string;
    email: string;
    role_id: string;
    account_status: string;
  } | null = null;

  const { data: memberByEmail } = await adminClient
    .from('team_members')
    .select('id, user_id, employee_id, full_name, email, role_id, account_status')
    .ilike('email', email.trim())
    .maybeSingle();

  if (memberByEmail) {
    member = memberByEmail;
  } else if (employeeId) {
    const { data: memberById } = await adminClient
      .from('team_members')
      .select('id, user_id, employee_id, full_name, email, role_id, account_status')
      .eq('employee_id', employeeId.trim())
      .maybeSingle();
    if (memberById) member = memberById;
  }

  if (!member) {
    return json({ error: 'No associate invitation record found for this email address.' }, 404);
  }
  if (member.account_status === 'active') {
    return json({ error: 'This account has already been activated. Please sign in directly.' }, 400);
  }

  // Strictly verify the HMAC invitation token so unactivated accounts cannot be hijacked by guessing an email.
  const tokenSecret = env.NEXTAUTH_SECRET || serviceRoleKey || 'usolve_secure_onboarding_token_key';
  const expectedCandidates = [
    await hmacSha256Hex(tokenSecret, `${member.email}:${member.employee_id}`),
    await hmacSha256Hex(tokenSecret, `${member.email.trim().toLowerCase()}:${member.employee_id.trim()}`),
    await hmacSha256Hex(tokenSecret, `${email.trim()}:${(employeeId || member.employee_id).trim()}`),
  ];
  if (!token || !expectedCandidates.includes(token.trim())) {
    return json(
      { error: 'Invalid or missing activation token. Please use the official invitation link from your email.' },
      403
    );
  }

  let authUserId: string | null = member.user_id || null;
  if (authUserId) {
    const { error: updateErr } = await adminClient.auth.admin.updateUserById(authUserId, {
      password,
      email_confirm: true,
      user_metadata: { full_name: member.full_name, employee_id: member.employee_id },
    });
    if (updateErr) throw updateErr;
  } else {
    const { data: newUser, error: createErr } = await adminClient.auth.admin.createUser({
      email: member.email.trim().toLowerCase(),
      password,
      email_confirm: true,
      user_metadata: { full_name: member.full_name, employee_id: member.employee_id },
    });
    if (!createErr && newUser?.user) {
      authUserId = newUser.user.id;
    } else if (createErr && /already|exists|registered/i.test(createErr.message || '')) {
      // Fallback for legacy pre-created auth users when member.user_id was not yet linked
      let page = 1;
      while (!authUserId) {
        const { data: listData } = await adminClient.auth.admin.listUsers({ page, perPage: 200 });
        const batch = listData?.users || [];
        const match = batch.find((u) => u.email?.toLowerCase() === member!.email.trim().toLowerCase());
        if (match) {
          authUserId = match.id;
          break;
        }
        if (batch.length < 200) break;
        page += 1;
      }
      if (!authUserId) throw createErr;
      const { error: updateErr } = await adminClient.auth.admin.updateUserById(authUserId, {
        password,
        email_confirm: true,
        user_metadata: { full_name: member.full_name, employee_id: member.employee_id },
      });
      if (updateErr) throw updateErr;
    } else if (createErr) {
      throw createErr;
    }
  }

  if (authUserId) {
    const { data: roleData } = await adminClient
      .from('roles')
      .select('id')
      .eq('slug', 'growth_associate')
      .single();

    if (roleData?.id) {
      await adminClient
        .from('user_roles')
        .upsert({ user_id: authUserId, role_id: roleData.id }, { onConflict: 'user_id,role_id' });
    }

    const now = new Date().toISOString();
    await adminClient
      .from('team_members')
      .update({ account_status: 'active', date_of_joining: now, user_id: authUserId })
      .eq('id', member.id);

    await adminClient.from('profiles').upsert(
      {
        id: authUserId,
        full_name: member.full_name,
        display_name: member.full_name.split(' ')[0],
        account_status: 'active',
      },
      { onConflict: 'id' }
    );
  }

  return json({
    success: true,
    message: 'Account activated successfully! You may now sign in to your Associate Portal.',
  });
}

async function handleEmailApplicationReceived(request: Request, env: Env): Promise<Response> {
  const { candidateName, candidateEmail, applicationNumber } = (await request.json()) as {
    candidateName?: string;
    candidateEmail?: string;
    applicationNumber?: string;
  };

  if (!candidateEmail || !candidateName || !applicationNumber) {
    return json({ error: 'Candidate email, name, and application number are required.' }, 400);
  }

  const html = getApplicationReceivedTemplate({ candidateName, applicationNumber });
  const result = await dispatchResendEmail(env, {
    to: candidateEmail,
    subject: `Application Received: USolve Growth Associate Program (${applicationNumber})`,
    html,
  });

  return json(result);
}

async function handleEmailInterview(request: Request, env: Env): Promise<Response> {
  const {
    candidateName,
    candidateEmail,
    applicationNumber = 'APP-2026',
    scheduledAt = 'Upcoming Session',
    meetingMode = 'google_meet',
    meetingUrl = 'https://meet.google.com/usolve-partner-session',
    timezone = 'Asia/Kolkata',
    instructions = '',
  } = (await request.json()) as Record<string, string>;

  if (!candidateEmail || !candidateName) {
    return json({ error: 'Candidate email and name are required.' }, 400);
  }

  const html = getInterviewInvitationTemplate({
    candidateName,
    applicationNumber,
    scheduledAt,
    meetingMode,
    meetingUrl,
    timezone,
    instructions,
  });

  const result = await dispatchResendEmail(env, {
    to: candidateEmail,
    subject: `USolve Selection Meeting Invitation — ${candidateName}`,
    html,
  });

  return json(result);
}

async function handleEmailOnboard(request: Request, env: Env): Promise<Response> {
  const { candidateName, candidateEmail, employeeId } = (await request.json()) as {
    candidateName?: string;
    candidateEmail?: string;
    employeeId?: string;
  };

  if (!candidateEmail || !candidateName || !employeeId) {
    return json({ error: 'Candidate email, name, and employee ID are required.' }, 400);
  }

  const reqUrl = new URL(request.url);
  const origin = reqUrl.origin;

  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;
  const tokenSecret = env.NEXTAUTH_SECRET || serviceRoleKey || 'usolve_secure_onboarding_token_key';
  const token = await hmacSha256Hex(tokenSecret, `${candidateEmail}:${employeeId}`);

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

  const result = await dispatchResendEmail(env, {
    to: candidateEmail,
    subject: 'Official Invitation: Set Up Your USolve Growth Associate Account',
    html,
  });

  return json({
    success: true,
    emailSent: result.success && !result.simulated,
    simulated: result.simulated,
    messageId: result.messageId,
    error: result.error,
    invitationLink,
  });
}

async function handleNotificationsDispatch(request: Request, env: Env): Promise<Response> {
  const { type, senderId, senderType, associateId, preview } = (await request.json()) as {
    type?: string;
    senderId?: string;
    senderType?: string;
    associateId?: string;
    preview?: string;
  };

  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return json({ error: 'Supabase credentials are not configured on server.' }, 500);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  if (type === 'new_message') {
    const cleanPreview = (preview || 'Sent an attachment').trim().substring(0, 120);

    if (senderType === 'associate') {
      let senderName = 'Growth Associate';
      if (senderId) {
        const { data: member } = await supabase
          .from('team_members')
          .select('full_name')
          .eq('user_id', senderId)
          .maybeSingle();
        if (member?.full_name) senderName = member.full_name;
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
    } else if (associateId && associateId !== senderId) {
      await supabase.from('notifications').insert({
        recipient_id: associateId,
        title: '💬 New Message from USolve Operations',
        message: `"${cleanPreview}"`,
        type: 'system',
      });
    }

    return json({ success: true });
  }

  return json({ error: 'Unsupported notification type.' }, 400);
}

async function handleEmailAssociateEvent(request: Request, env: Env): Promise<Response> {
  const body = (await request.json()) as AssociateEventEmailPayload;
  if (!body?.eventType) {
    return json({ error: 'eventType is required.' }, 400);
  }

  const origin = new URL(request.url).origin;
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseAdmin =
    supabaseUrl && serviceRoleKey ? createClient(supabaseUrl, serviceRoleKey) : null;

  const built = await buildAssociateEventEmail(supabaseAdmin, body, origin);
  if ('error' in built) {
    return json({ error: built.error }, built.status);
  }

  const result = await dispatchResendEmail(env, {
    to: built.to,
    subject: built.subject,
    html: built.html,
  });

  if (!result.success) {
    return json({ error: result.error }, 500);
  }

  return json({ success: true, messageId: result.messageId });
}

async function handleForgotPassword(request: Request, env: Env): Promise<Response> {
  const body = (await request.json()) as { email?: string };
  const normalizedEmail = body?.email?.trim().toLowerCase() || '';

  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return json({ error: 'Please enter a valid email address.' }, 400);
  }

  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return json({ error: 'Authentication service is not configured on server.' }, 500);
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

    await dispatchResendEmail(env, {
      to: normalizedEmail,
      subject: `${otpCode} is your USolve Password Reset Code`,
      html,
    });
  }

  return json({
    success: true,
    message: 'If an account exists for this email, a verification code has been sent.',
  });
}

async function handleDeleteAssociateRoute(request: Request, env: Env): Promise<Response> {
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return json({ error: 'Supabase credentials are not configured on server.' }, 500);
  }

  const body = (await request.json()) as DeleteAssociatePayload;
  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const result = await handleAdminDeleteAssociate(
    adminClient,
    request.headers.get('authorization'),
    body
  );

  return json(result.body, result.status);
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }

  try {
    const url = new URL(request.url);
    const normalizedPath = url.pathname.replace(/\/+$/, '');

    switch (normalizedPath) {
      case '/api/turnstile/verify':
        return await handleTurnstileVerify(request, env);
      case '/api/auth/setup-candidate':
        return await handleSetupCandidate(request, env);
      case '/api/auth/forgot-password':
        return await handleForgotPassword(request, env);
      case '/api/email/application-received':
        return await handleEmailApplicationReceived(request, env);
      case '/api/email/interview':
        return await handleEmailInterview(request, env);
      case '/api/email/onboard':
        return await handleEmailOnboard(request, env);
      case '/api/email/associate-event':
        return await handleEmailAssociateEvent(request, env);
      case '/api/admin/delete-associate':
        return await handleDeleteAssociateRoute(request, env);
      case '/api/notifications/dispatch':
        return await handleNotificationsDispatch(request, env);
      default:
        return json({ error: `Unknown API route: ${normalizedPath}` }, 404);
    }
  } catch (err: any) {
    console.error('Cloudflare Pages Function error:', err);
    return json({ error: err?.message || 'Internal server error.' }, 500);
  }
}
