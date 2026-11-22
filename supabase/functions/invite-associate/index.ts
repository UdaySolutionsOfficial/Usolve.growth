// ==============================================================================
// USOLVE GROWTH PLATFORM — SUPABASE EDGE FUNCTION
// invite-associate: Admin-only endpoint generating Supabase Auth invite link
// and dispatching custom branded onboarding email via Resend
// ==============================================================================

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // 1. Verify Requesting Admin Auth
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization bearer token.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';

    // Verify user identity with anon client
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await userClient.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid authentication credentials.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Admin client for privileged operations
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // 2. Verify Super Admin or employees.invite permission
    const { data: hasPerm } = await adminClient.rpc('has_permission', {
      lookup_user_id: user.id,
      perm_key: 'employees.invite',
    });

    if (!hasPerm) {
      return new Response(JSON.stringify({ error: 'Access denied: Insufficient administrative privileges.' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const payload = await req.json();
    const { teamMemberId } = payload;

    if (!teamMemberId) {
      return new Response(JSON.stringify({ error: 'Missing required teamMemberId parameter.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 3. Fetch Team Member Record
    const { data: member, error: memberError } = await adminClient
      .from('team_members')
      .select('*, role:roles(*)')
      .eq('id', teamMemberId)
      .single();

    if (memberError || !member) {
      return new Response(JSON.stringify({ error: 'Associate record not found.' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const appBaseUrl = Deno.env.get('APP_BASE_URL') || 'https://usolve.in';
    const redirectUrl = `${appBaseUrl}/setup-account`;

    // 4. Generate Supabase Auth Invitation Link
    const { data: linkData, error: linkError } = await adminClient.auth.admin.generateLink({
      type: 'invite',
      email: member.email,
      options: {
        redirectTo: redirectUrl,
        data: {
          full_name: member.full_name,
          employee_id: member.employee_id,
        },
      },
    });

    if (linkError) {
      throw linkError;
    }

    const invitationActionLink = linkData.properties.action_link;

    // 5. Dispatch Custom Branded Invitation via Resend
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const fromEmail = Deno.env.get('RESEND_FROM_EMAIL') || 'onboarding@usolve.in';

    if (resendApiKey) {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `USolve Partnerships <${fromEmail}>`,
          to: [member.email],
          subject: 'Official Invitation: Set Up Your USolve Growth Associate Account',
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #1e293b; background: #ffffff;">
              <div style="margin-bottom: 24px; border-bottom: 2px solid #2563eb; padding-bottom: 16px;">
                <h1 style="font-size: 26px; font-weight: 800; color: #0f172a; margin: 0;">USolve</h1>
                <p style="font-size: 11px; text-transform: uppercase; font-weight: 600; color: #64748b; margin: 4px 0 0 0;">Growth Associate Network</p>
              </div>

              <h2 style="font-size: 20px; color: #0f172a; margin-top: 0;">Welcome to the USolve Team, ${member.full_name}!</h2>

              <p style="font-size: 14px; line-height: 1.6; color: #334155;">
                We are thrilled to officially welcome you as an authorized <strong>USolve Growth Associate</strong>.
              </p>

              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 24px 0;">
                <p style="margin: 0 0 8px 0; font-size: 12px; text-transform: uppercase; font-weight: 600; color: #64748b;">Your Assigned Identifier</p>
                <p style="margin: 0 0 16px 0; font-size: 20px; font-weight: 700; font-family: monospace; color: #2563eb;">${member.employee_id}</p>

                <p style="margin: 0 0 4px 0; font-size: 12px; color: #64748b;"><strong>Username:</strong> ${member.email}</p>
                <p style="margin: 0; font-size: 12px; color: #64748b;"><strong>Role:</strong> ${member.role?.name || 'Growth Associate'}</p>
              </div>

              <p style="font-size: 14px; line-height: 1.6; color: #334155;">
                Click the secure link below to set your password and access your private Associate Portal:
              </p>

              <div style="text-align: center; margin: 32px 0;">
                <a href="${invitationActionLink}" style="background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">
                  Activate Account & Set Password →
                </a>
              </div>

              <p style="font-size: 12px; color: #64748b; line-height: 1.5;">
                For your security, this invitation link is unique and time-limited. If you did not apply or expect this invitation, please contact us at support@usolve.in.
              </p>

              <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center;">
                © ${new Date().getFullYear()} USolve Business Solutions • Mumbai ap-south-1 Infrastructure
              </div>
            </div>
          `,
        }),
      });

      const emailData = await emailRes.json();

      // 6. Log email delivery audit (DO NOT store the action link)
      await adminClient.from('email_delivery_logs').insert({
        recipient_email: member.email,
        email_type: 'associate_onboarding_invitation',
        subject: 'Official Invitation: Set Up Your USolve Growth Associate Account',
        resend_id: emailData?.id || null,
        status: emailRes.ok ? 'sent' : 'failed',
        metadata: {
          employee_id: member.employee_id,
          team_member_id: member.id,
        },
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Invitation successfully dispatched to ${member.email}`,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    console.error('Invite associate error:', err);
    return new Response(JSON.stringify({ error: err.message || 'Internal server error.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
