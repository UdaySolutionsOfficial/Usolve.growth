import { NextResponse } from 'next/server';

const CLOUDFLARE_SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { token, action } = body as { token?: string; action?: string };

    if (!token || typeof token !== 'string' || !token.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing Cloudflare Turnstile verification token. Please complete the security check.',
        },
        { status: 400 }
      );
    }

    const secretKey =
      process.env.TURNSTILE_SECRET_KEY?.trim() ||
      process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY?.trim();

    if (!secretKey) {
      // Development fallback only when no secret key is configured
      console.warn('[Turnstile] TURNSTILE_SECRET_KEY is not set; skipping remote siteverify.');
      return NextResponse.json({
        success: true,
        simulated: true,
      });
    }

    const remoteIp =
      req.headers.get('cf-connecting-ip') ||
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      undefined;

    const formData = new URLSearchParams({
      secret: secretKey,
      response: token.trim(),
    });

    if (remoteIp) {
      formData.set('remoteip', remoteIp);
    }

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
      console.warn('[Turnstile] Verification rejected:', verifyData['error-codes']);
      return NextResponse.json(
        {
          success: false,
          error: 'Security challenge failed or expired. Please verify again before submitting.',
          errorCodes: verifyData['error-codes'] || [],
        },
        { status: 403 }
      );
    }

    if (action && verifyData.action && verifyData.action !== action) {
      return NextResponse.json(
        {
          success: false,
          error: 'Security challenge action mismatch. Please refresh and try again.',
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      hostname: verifyData.hostname,
      action: verifyData.action,
      challenge_ts: verifyData.challenge_ts,
    });
  } catch (err: any) {
    console.error('API /api/turnstile/verify error:', err);
    return NextResponse.json(
      {
        success: false,
        error: err?.message || 'Unable to verify Cloudflare Turnstile challenge.',
      },
      { status: 500 }
    );
  }
}
