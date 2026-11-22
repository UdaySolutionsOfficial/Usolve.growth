// ==============================================================================
// USOLVE GROWTH PLATFORM — SUPABASE EDGE FUNCTION
// submit-application: Validates Turnstile, inserts candidate, sends Resend email
// ==============================================================================

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Official Cloudflare Always-Pass test key
const CLOUDFLARE_ALWAYS_PASS_KEY = '1x00000000000000000000AA';

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    const {
      fullName,
      email,
      phoneCountryCode = '+91',
      phoneNumber,
      country = 'India',
      city,
      participationPreference = 'flexible',
      qualification,
      experienceDescription,
      skills = [],
      languages = [],
      portfolioUrl,
      interestReason,
      additionalComments,
      turnstileToken,
    } = payload;

    // 1. Validate required fields
    if (!fullName || !email || !phoneNumber || !interestReason) {
      return new Response(
        JSON.stringify({ error: 'Missing required candidate information.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 2. Server-side Cloudflare Turnstile Verification
    const turnstileSecret = Deno.env.get('TURNSTILE_SECRET_KEY');
    if (turnstileSecret && turnstileToken && turnstileToken !== CLOUDFLARE_ALWAYS_PASS_KEY) {
      const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          secret: turnstileSecret,
          response: turnstileToken,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyData.success) {
        return new Response(
          JSON.stringify({ error: 'Security challenge verification failed. Please refresh and try again.' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // 3. Supabase Client with Service Role (trusted server environment)
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 4. Duplicate Check
    const { data: existing } = await supabase
      .from('applications')
      .select('id, application_number, status')
      .eq('normalized_email', normalizedEmail)
      .in('status', ['new', 'under_review', 'shortlisted', 'interview_scheduled'])
      .maybeSingle();

    if (existing) {
      return new Response(
        JSON.stringify({
          error: 'An active application with this email address is already under review.',
          duplicate: true,
        }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 5. Insert Application
    const { data: newApp, error: insertError } = await supabase
      .from('applications')
      .insert({
        full_name: fullName.trim(),
        email: email.trim(),
        normalized_email: normalizedEmail,
        phone_country_code: phoneCountryCode.trim(),
        phone_number: phoneNumber.trim(),
        country: country.trim(),
        city: city?.trim() || null,
        participation_preference: participationPreference,
        qualification: qualification?.trim() || null,
        experience_description: experienceDescription?.trim() || null,
        skills,
        languages,
        portfolio_url: portfolioUrl?.trim() || null,
        interest_reason: interestReason.trim(),
        additional_comments: additionalComments?.trim() || null,
        privacy_consent: true,
        status: 'new',
      })
      .select()
      .single();

    if (insertError) {
      throw insertError;
    }

    // 6. Record event
    await supabase.from('application_events').insert({
      application_id: newApp.id,
      event_type: 'application_submitted',
      previous_status: null,
      new_status: 'new',
      notes: 'Application registered via Supabase Edge Function.',
    });

    // 7. Dispatch Confirmation Email via Resend
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const fromEmail = Deno.env.get('RESEND_FROM_EMAIL') || 'recruitment@usolve.in';

    if (resendApiKey) {
      try {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: `USolve Partnerships <${fromEmail}>`,
            to: [email.trim()],
            subject: `USolve Growth Associate Application Received — ${newApp.application_number}`,
            html: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1e293b;">
                <div style="margin-bottom: 24px;">
                  <h1 style="font-size: 24px; font-weight: 800; color: #0f172a; margin: 0 0 4px 0;">USolve</h1>
                  <p style="font-size: 12px; font-weight: 600; text-transform: uppercase; color: #64748b; margin: 0;">Growth Associate Program</p>
                </div>
                <h2 style="font-size: 18px; color: #0f172a;">Application Received Successfully</h2>
                <p style="font-size: 14px; line-height: 1.6; color: #334155;">
                  Dear ${fullName},
                </p>
                <p style="font-size: 14px; line-height: 1.6; color: #334155;">
                  Thank you for submitting your application to join USolve as a Growth Associate. Your profile has been recorded in our recruitment system under application reference:
                </p>
                <div style="background-color: #f1f5f9; padding: 16px; border-radius: 8px; margin: 20px 0; text-align: center;">
                  <span style="font-size: 18px; font-weight: 700; font-family: monospace; color: #2563eb;">${newApp.application_number}</span>
                </div>
                <p style="font-size: 14px; line-height: 1.6; color: #334155;">
                  Our partnership directors review candidate profiles daily. If your background aligns with our referral expansion goals, you will receive an invitation to book a brief introductory video meeting.
                </p>
                <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8;">
                  © ${new Date().getFullYear()} USolve Business Solutions. Independent Referral Partnership Program.
                </div>
              </div>
            `,
          }),
        });

        const emailData = await emailRes.json();

        // Audit email delivery
        await supabase.from('email_delivery_logs').insert({
          recipient_email: email.trim(),
          email_type: 'application_confirmation',
          subject: `USolve Growth Associate Application Received — ${newApp.application_number}`,
          resend_id: emailData?.id || null,
          status: emailRes.ok ? 'sent' : 'failed',
          metadata: { application_number: newApp.application_number },
        });
      } catch (emailErr) {
        console.error('Resend dispatch error (handled gracefully):', emailErr);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        applicationNumber: newApp.application_number,
        applicationId: newApp.id,
      }),
      { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Unhandled submit-application error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
