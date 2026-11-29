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

// ─────────────────────────────────────────────────────────────
// HTML EMAIL TEMPLATES (Professional, Dark/Light Compatible)
// ─────────────────────────────────────────────────────────────

export function getApplicationReceivedTemplate({
  candidateName,
  applicationNumber,
}: {
  candidateName: string;
  applicationNumber: string;
}) {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #ffffff; color: #1e293b; border: 1px solid #e2e8f0; border-radius: 12px;">
      <div style="border-bottom: 2px solid #2563eb; padding-bottom: 16px; margin-bottom: 24px;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px;">USolve</h1>
        <p style="margin: 4px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: 600; color: #64748b; letter-spacing: 0.5px;">Growth Associate Network</p>
      </div>

      <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0;">Application Received, ${candidateName}!</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        Thank you for applying to become a <strong>USolve Growth Associate</strong>. We have received your profile and registered it into our review system.
      </p>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px; margin: 24px 0;">
        <p style="margin: 0 0 6px 0; font-size: 11px; text-transform: uppercase; font-weight: 600; color: #64748b;">Your Official Tracking Number</p>
        <p style="margin: 0; font-size: 22px; font-weight: 800; font-family: monospace; color: #2563eb;">${applicationNumber}</p>
      </div>

      <h3 style="font-size: 14px; font-weight: 700; color: #0f172a; margin-bottom: 8px;">What Happens Next?</h3>
      <ol style="font-size: 13px; line-height: 1.7; color: #475569; padding-left: 20px; margin: 0 0 24px 0;">
        <li>Our partnership directors review applications within <strong>24 to 48 hours</strong>.</li>
        <li>Shortlisted candidates receive an email invitation to schedule a brief 15-minute selection briefing.</li>
        <li>Upon acceptance, you receive your official sequential Employee ID and single-use link to activate your Associate Portal.</li>
      </ol>

      <p style="font-size: 13px; line-height: 1.6; color: #475569;">
        If you have any questions or additional materials to share, please reply directly to this email or reach us at <a href="mailto:support@usolve.in" style="color: #2563eb; text-decoration: none; font-weight: 600;">support@usolve.in</a>.
      </p>

      <div style="margin-top: 36px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center;">
        © ${new Date().getFullYear()} USolve Business Solutions • India Infrastructure
      </div>
    </div>
  `;
}

export function getInterviewInvitationTemplate({
  candidateName,
  applicationNumber,
  scheduledAt,
  meetingMode,
  meetingUrl,
  timezone,
  instructions,
}: {
  candidateName: string;
  applicationNumber: string;
  scheduledAt: string;
  meetingMode: string;
  meetingUrl: string;
  timezone: string;
  instructions?: string;
}) {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #ffffff; color: #1e293b; border: 1px solid #e2e8f0; border-radius: 12px;">
      <div style="border-bottom: 2px solid #2563eb; padding-bottom: 16px; margin-bottom: 24px;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px;">USolve</h1>
        <p style="margin: 4px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: 600; color: #64748b; letter-spacing: 0.5px;">Partner Selection Meeting</p>
      </div>

      <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0;">You're Invited to an Interview, ${candidateName}!</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        Congratulations! Following review of your application (<strong>${applicationNumber}</strong>), the USolve team has selected you for a virtual introductory meeting.
      </p>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px; margin: 24px 0;">
        <p style="margin: 0 0 4px 0; font-size: 11px; text-transform: uppercase; font-weight: 600; color: #64748b;">Scheduled Meeting Details</p>
        <p style="margin: 0 0 12px 0; font-size: 18px; font-weight: 700; color: #0f172a;">${scheduledAt} (${timezone})</p>

        <p style="margin: 0 0 4px 0; font-size: 12px; color: #475569;"><strong>Format:</strong> ${meetingMode.replace('_', ' ').toUpperCase()}</p>
        <p style="margin: 0; font-size: 12px; color: #475569;"><strong>Meeting Link:</strong> <a href="${meetingUrl}" style="color: #2563eb; font-weight: 600;">${meetingUrl}</a></p>
      </div>

      <div style="text-align: center; margin: 28px 0;">
        <a href="${meetingUrl}" style="background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">
          Join Video Meeting →
        </a>
      </div>

      ${
        instructions
          ? `
        <div style="background-color: #eff6ff; border-left: 3px solid #2563eb; padding: 14px 18px; margin: 20px 0; border-radius: 0 8px 8px 0;">
          <p style="margin: 0; font-size: 13px; color: #1e40af; line-height: 1.5;"><strong>Instructions:</strong> ${instructions}</p>
        </div>
      `
          : ''
      }

      <p style="font-size: 13px; line-height: 1.6; color: #475569;">
        Please ensure you join from a quiet environment with a working microphone. If you need to reschedule, notify us at least 4 hours in advance at <a href="mailto:support@usolve.in" style="color: #2563eb; text-decoration: none;">support@usolve.in</a>.
      </p>

      <div style="margin-top: 36px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center;">
        © ${new Date().getFullYear()} USolve Business Solutions • All rights reserved
      </div>
    </div>
  `;
}

export function getOnboardingInvitationTemplate({
  candidateName,
  employeeId,
  email,
  invitationLink,
}: {
  candidateName: string;
  employeeId: string;
  email: string;
  invitationLink: string;
}) {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #ffffff; color: #1e293b; border: 1px solid #e2e8f0; border-radius: 12px;">
      <div style="border-bottom: 2px solid #2563eb; padding-bottom: 16px; margin-bottom: 24px;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px;">USolve</h1>
        <p style="margin: 4px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: 600; color: #64748b; letter-spacing: 0.5px;">Official Associate Invitation</p>
      </div>

      <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0;">Welcome to USolve, ${candidateName}!</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        You have been officially accepted as an authorized <strong>Growth Associate</strong> on the USolve platform.
      </p>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px; margin: 24px 0;">
        <p style="margin: 0 0 4px 0; font-size: 11px; text-transform: uppercase; font-weight: 600; color: #64748b;">Your Assigned Associate ID</p>
        <p style="margin: 0 0 14px 0; font-size: 22px; font-weight: 800; font-family: monospace; color: #2563eb;">${employeeId}</p>

        <p style="margin: 0 0 4px 0; font-size: 12px; color: #475569;"><strong>Authorized Email:</strong> ${email}</p>
        <p style="margin: 0; font-size: 12px; color: #475569;"><strong>Role:</strong> Growth Associate (Commission Referral Partner)</p>
      </div>

      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        Please click the button below to establish your secure password and activate your Associate Portal:
      </p>

      <div style="text-align: center; margin: 32px 0;">
        <a href="${invitationLink}" style="background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">
          Set Password & Activate Portal →
        </a>
      </div>

      <p style="font-size: 12px; color: #64748b; line-height: 1.5;">
        For your security, this single-use onboarding link will expire in 48 hours. If you need any assistance, contact <a href="mailto:support@usolve.in" style="color: #2563eb;">support@usolve.in</a>.
      </p>

      <div style="margin-top: 36px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center;">
        © ${new Date().getFullYear()} USolve Business Solutions • India Infrastructure
      </div>
    </div>
  `;
}
