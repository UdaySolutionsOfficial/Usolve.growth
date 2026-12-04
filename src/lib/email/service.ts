/**
 * USolve Growth Platform — Transactional Email Service
 * Supports Resend API with graceful local development simulation.
 */

interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
}

interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  simulated?: boolean;
}

const DEFAULT_FROM = process.env.RESEND_FROM_EMAIL || 'USolve Team <onboarding@resend.dev>';

export async function sendEmail({
  to,
  subject,
  html,
  from = DEFAULT_FROM,
}: SendEmailOptions): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;

  const recipients = Array.isArray(to) ? to : [to];

  if (!apiKey) {
    console.info(`[Email Service - Simulated] To: ${recipients.join(', ')} | Subject: ${subject}`);
    return {
      success: true,
      simulated: true,
      messageId: `sim_${Date.now()}`,
    };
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
        subject,
        html,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error('Resend delivery failed:', data);
      return {
        success: false,
        error: data?.message || 'Failed to dispatch email via Resend.',
      };
    }

    return {
      success: true,
      messageId: data.id,
      simulated: false,
    };
  } catch (err: any) {
    console.error('Email dispatch error:', err);
    return {
      success: false,
      error: err.message || 'Network error during email dispatch.',
    };
  }
}

export {
  getApplicationReceivedTemplate,
  getInterviewInvitationTemplate,
  getOnboardingInvitationTemplate,
} from './templates';
