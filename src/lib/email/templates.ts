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

function wrapAssociateEmailLayout(subtitle: string, bodyHtml: string): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #ffffff; color: #1e293b; border: 1px solid #e2e8f0; border-radius: 12px;">
      <div style="border-bottom: 2px solid #2563eb; padding-bottom: 16px; margin-bottom: 24px;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px;">USolve</h1>
        <p style="margin: 4px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: 600; color: #64748b; letter-spacing: 0.5px;">${subtitle}</p>
      </div>
      ${bodyHtml}
      <div style="margin-top: 36px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center;">
        © ${new Date().getFullYear()} USolve Business Solutions • Growth Associate Network
      </div>
    </div>
  `;
}

export function getClientApprovedTemplate({
  associateName,
  clientName,
  referralNumber,
  expectedRewardText,
  portalUrl,
}: {
  associateName: string;
  clientName: string;
  referralNumber?: string;
  expectedRewardText: string;
  portalUrl: string;
}) {
  return wrapAssociateEmailLayout(
    'Client Approval & Reward Ahead',
    `
      <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0;">Great News, ${associateName}!</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        Your referred client <strong>${clientName}</strong>${referralNumber ? ` (<span style="font-family: monospace;">${referralNumber}</span>)` : ''} has been officially <strong>Approved & Onboarded</strong> by USolve management.
      </p>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px; margin: 24px 0;">
        <p style="margin: 0 0 6px 0; font-size: 11px; text-transform: uppercase; font-weight: 600; color: #64748b;">Upcoming Referral Reward</p>
        <p style="margin: 0 0 10px 0; font-size: 24px; font-weight: 800; font-family: monospace; color: #059669;">${expectedRewardText}</p>
        <span style="display: inline-block; background-color: #fef3c7; color: #92400e; border: 1px solid #fcd34d; padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 600;">
          Reward Ahead • Credited Upon Client Payment
        </span>
      </div>

      <p style="font-size: 13px; line-height: 1.6; color: #475569;">
        Everything is safely recorded in your Associate Portal. As soon as <strong>${clientName}</strong> completes their qualifying 50% project invoice payment, your commission will automatically credit to your <strong>Available Balance</strong> and you will receive an instant confirmation email.
      </p>

      <div style="text-align: center; margin: 28px 0;">
        <a href="${portalUrl}/portal/earnings" style="background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">
          View Reward Status in Portal →
        </a>
      </div>
    `
  );
}

export function getClientRejectedTemplate({
  associateName,
  clientName,
  referralNumber,
  reasonNotes,
  portalUrl,
}: {
  associateName: string;
  clientName: string;
  referralNumber?: string;
  reasonNotes?: string;
  portalUrl: string;
}) {
  return wrapAssociateEmailLayout(
    'Referral Review Update',
    `
      <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0;">Referral Review Update, ${associateName}</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        Thank you for submitting <strong>${clientName}</strong>${referralNumber ? ` (<span style="font-family: monospace;">${referralNumber}</span>)` : ''}. Following a careful review by the USolve commercial team, this referral has been marked as <strong>Not Approved (Rejected)</strong> and will not proceed to onboarding at this time.
      </p>

      ${
        reasonNotes
          ? `
        <div style="background-color: #fef2f2; border-left: 3px solid #ef4444; padding: 14px 18px; margin: 20px 0; border-radius: 0 8px 8px 0;">
          <p style="margin: 0; font-size: 13px; color: #991b1b; line-height: 1.5;"><strong>Review Note:</strong> ${reasonNotes}</p>
        </div>
      `
          : ''
      }

      <p style="font-size: 13px; line-height: 1.6; color: #475569;">
        Your submission remains logged in your Associate Portal for full transparency. We appreciate your effort and encourage you to keep introducing qualified businesses that match USolve's service offerings.
      </p>

      <div style="text-align: center; margin: 28px 0;">
        <a href="${portalUrl}/portal/prospects" style="background-color: #0f172a; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">
          View Prospects History →
        </a>
      </div>
    `
  );
}

export function getCommissionCreditedTemplate({
  associateName,
  clientName,
  amountText,
  milestoneUnlocked,
  portalUrl,
}: {
  associateName: string;
  clientName: string;
  amountText: string;
  milestoneUnlocked?: boolean;
  portalUrl: string;
}) {
  return wrapAssociateEmailLayout(
    'Commission Credited to Wallet',
    `
      <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0;">Commission Credited, ${associateName}!</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        Great news! Verified payments from your referred client <strong>${clientName}</strong> have reached the 50% qualifying threshold. Your referral commission is now officially credited to your Associate Wallet.
      </p>

      <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; padding: 20px; margin: 24px 0;">
        <p style="margin: 0 0 6px 0; font-size: 11px; text-transform: uppercase; font-weight: 600; color: #065f46;">Credited to Available Balance</p>
        <p style="margin: 0; font-size: 26px; font-weight: 800; font-family: monospace; color: #059669;">+${amountText}</p>
        ${
          milestoneUnlocked
            ? `<p style="margin: 10px 0 0 0; font-size: 12px; font-weight: 700; color: #b45309;">★ 5-Client Growth Milestone Unlocked! Retrospective bonus credits applied.</p>`
            : ''
        }
      </div>

      <p style="font-size: 13px; line-height: 1.6; color: #475569;">
        This balance is now eligible for our automated <strong>Friday Weekly Batch Settlement</strong> or an on-demand payout request directly from your Earnings page.
      </p>

      <div style="text-align: center; margin: 28px 0;">
        <a href="${portalUrl}/portal/earnings" style="background-color: #059669; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">
          Open Earnings & Request Payout →
        </a>
      </div>
    `
  );
}

export function getPayoutSettledTemplate({
  associateName,
  payoutType,
  amountText,
  utrReference,
  batchNumber,
  methodLabel,
  notes,
  portalUrl,
}: {
  associateName: string;
  payoutType: 'weekly_batch' | 'emergency_withdrawal' | 'direct_settlement';
  amountText: string;
  utrReference: string;
  batchNumber?: string;
  methodLabel?: string;
  notes?: string;
  portalUrl: string;
}) {
  const typeLabel =
    payoutType === 'weekly_batch'
      ? `Weekly Batch Settlement${batchNumber ? ` (${batchNumber})` : ''}`
      : payoutType === 'emergency_withdrawal'
      ? 'Emergency Withdrawal Request'
      : 'Direct Commission Settlement';

  return wrapAssociateEmailLayout(
    'Payout Settlement Confirmation',
    `
      <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0;">Payout Settled, ${associateName}!</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        Your payout via <strong>${typeLabel}</strong> has been processed and transferred by USolve Finance. Please find your official settlement receipt details below:
      </p>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px; margin: 24px 0;">
        <p style="margin: 0 0 4px 0; font-size: 11px; text-transform: uppercase; font-weight: 600; color: #64748b;">Amount Settled</p>
        <p style="margin: 0 0 14px 0; font-size: 24px; font-weight: 800; font-family: monospace; color: #2563eb;">${amountText}</p>
        <p style="margin: 0 0 6px 0; font-size: 12px; color: #334155;"><strong>Settlement Type:</strong> ${typeLabel}</p>
        <p style="margin: 0 0 6px 0; font-size: 12px; color: #334155;"><strong>UTR / Transaction Reference:</strong> <span style="font-family: monospace;">${utrReference}</span></p>
        ${methodLabel ? `<p style="margin: 0; font-size: 12px; color: #334155;"><strong>Destination:</strong> ${methodLabel}</p>` : ''}
      </div>

      ${
        notes
          ? `
        <div style="background-color: #eff6ff; border-left: 3px solid #2563eb; padding: 14px 18px; margin: 20px 0; border-radius: 0 8px 8px 0;">
          <p style="margin: 0; font-size: 13px; color: #1e40af; line-height: 1.5;"><strong>Finance Note:</strong> ${notes}</p>
        </div>
      `
          : ''
      }

      <div style="text-align: center; margin: 28px 0;">
        <a href="${portalUrl}/portal/earnings" style="background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">
          View Settlement History →
        </a>
      </div>
    `
  );
}

export function getPasswordResetOtpTemplate({
  otpCode,
  email,
}: {
  otpCode: string;
  email: string;
}) {
  return wrapAssociateEmailLayout(
    'Account Security • Password Reset OTP',
    `
      <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0;">Password Reset Verification Code</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        We received a request to reset the password for your USolve Growth Platform account (<strong>${email}</strong>). Enter the ${otpCode.length}-digit verification code below on the sign-in page to continue:
      </p>

      <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 22px; margin: 24px 0; text-align: center;">
        <p style="margin: 0 0 8px 0; font-size: 11px; text-transform: uppercase; font-weight: 600; color: #64748b; letter-spacing: 0.8px;">One-Time Verification Code</p>
        <p style="margin: 0; font-size: 32px; font-weight: 800; font-family: monospace; letter-spacing: 6px; color: #2563eb;">${otpCode}</p>
      </div>

      <p style="font-size: 12px; line-height: 1.6; color: #64748b;">
        This verification code is valid for a limited time and can only be used once. If you did not request a password reset, you can safely ignore this email — your account remains secure.
      </p>
    `
  );
}
