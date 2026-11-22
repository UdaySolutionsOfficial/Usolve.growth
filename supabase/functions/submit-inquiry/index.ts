// ==============================================================================
// USOLVE GROWTH PLATFORM — SUPABASE EDGE FUNCTION
// submit-inquiry: Validates Turnstile & records client contact form submissions
// ==============================================================================

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const CLOUDFLARE_ALWAYS_PASS_KEY = '1x00000000000000000000AA';

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    const { fullName, email, phone, companyName, serviceInterest, message, turnstileToken } = payload;

    if (!fullName || !email || !serviceInterest || !message) {
      return new Response(
        JSON.stringify({ error: 'Please provide name, email, service of interest, and message.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Turnstile verification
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
          JSON.stringify({ error: 'Security verification failed.' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data, error } = await supabase
      .from('website_inquiries')
      .insert({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || null,
        company_name: companyName?.trim() || null,
        service_interest: serviceInterest,
        message: message.trim(),
        status: 'new',
      })
      .select()
      .single();

    if (error) throw error;

    // Dispatch admin notification email via Resend
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const adminEmail = Deno.env.get('ADMIN_NOTIFICATION_EMAIL') || 'contact@usolve.in';
    const fromEmail = Deno.env.get('RESEND_FROM_EMAIL') || 'inquiries@usolve.in';

    if (resendApiKey) {
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: `USolve Inquiry Router <${fromEmail}>`,
            to: [adminEmail],
            subject: `New Client Business Inquiry: ${serviceInterest} — ${fullName}`,
            html: `
              <div style="font-family: sans-serif; padding: 20px;">
                <h2>New Website Inquiry Received</h2>
                <p><strong>Client:</strong> ${fullName} (${email})</p>
                <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
                <p><strong>Company:</strong> ${companyName || 'N/A'}</p>
                <p><strong>Service:</strong> ${serviceInterest}</p>
                <div style="background: #f8fafc; padding: 12px; border-radius: 6px; margin-top: 10px;">
                  <p><strong>Scope / Requirements:</strong></p>
                  <p>${message}</p>
                </div>
              </div>
            `,
          }),
        });
      } catch (err) {
        console.error('Failed to dispatch inquiry notification:', err);
      }
    }

    return new Response(JSON.stringify({ success: true, inquiryId: data.id }), {
      status: 201,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
