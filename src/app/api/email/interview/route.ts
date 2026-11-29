import { NextResponse } from 'next/server';
import {
  sendEmail,
  getInterviewInvitationTemplate,
} from '@/lib/email/service';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      candidateName,
      candidateEmail,
      applicationNumber,
      scheduledAt,
      meetingMode = 'google_meet',
      meetingUrl = 'https://meet.google.com/usolve-partner-session',
      timezone = 'Asia/Kolkata',
      instructions = '',
    } = body;

    if (!candidateEmail || !candidateName) {
      return NextResponse.json(
        { error: 'Candidate email and name are required.' },
        { status: 400 }
      );
    }

    const html = getInterviewInvitationTemplate({
      candidateName,
      applicationNumber: applicationNumber || 'APP-2026',
      scheduledAt: scheduledAt || 'Upcoming Session',
      meetingMode,
      meetingUrl,
      timezone,
      instructions,
    });

    const result = await sendEmail({
      to: candidateEmail,
      subject: `USolve Selection Meeting Invitation — ${candidateName}`,
      html,
    });

    return NextResponse.json({
      success: result.success,
      simulated: result.simulated,
      messageId: result.messageId,
      error: result.error,
    });
  } catch (err: any) {
    console.error('API /api/email/interview error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to dispatch interview email.' },
      { status: 500 }
    );
  }
}
