import { NextResponse } from 'next/server';
import {
  sendEmail,
  getApplicationReceivedTemplate,
} from '@/lib/email/service';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { candidateName, candidateEmail, applicationNumber } = body;

    if (!candidateEmail || !candidateName || !applicationNumber) {
      return NextResponse.json(
        { error: 'Candidate email, name, and application number are required.' },
        { status: 400 }
      );
    }

    const html = getApplicationReceivedTemplate({
      candidateName,
      applicationNumber,
    });

    const result = await sendEmail({
      to: candidateEmail,
      subject: `Application Received: USolve Growth Associate Program (${applicationNumber})`,
      html,
    });

    return NextResponse.json({
      success: result.success,
      simulated: result.simulated,
      messageId: result.messageId,
    });
  } catch (err: any) {
    console.error('API /api/email/application-received error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to dispatch application confirmation email.' },
      { status: 500 }
    );
  }
}
