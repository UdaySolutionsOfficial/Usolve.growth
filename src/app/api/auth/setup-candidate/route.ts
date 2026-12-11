import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, employeeId, password, token } = body;

    if (!email || !password || password.length < 8) {
      return NextResponse.json(
        { error: 'Valid email and password (minimum 8 characters) are required.' },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';

    if (!supabaseUrl) {
      return NextResponse.json(
        { error: 'Supabase URL is not configured.' },
        { status: 500 }
      );
    }

    if (!serviceRoleKey) {
      return NextResponse.json(
        {
          error:
            'Missing SUPABASE_SERVICE_ROLE_KEY in .env.local. To securely activate candidate accounts, copy your "service_role" secret key from Supabase Dashboard (Settings -> API) and add SUPABASE_SERVICE_ROLE_KEY=your_key to .env.local.',
        },
        { status: 500 }
      );
    }

    // 1. Verify candidate exists in team_members with pending invitation
    // Use service role client to securely bypass RLS on server
    const client = createClient(supabaseUrl, serviceRoleKey);

    let member: {
      id: string;
      user_id: string | null;
      employee_id: string;
      full_name: string;
      email: string;
      role_id: string;
      account_status: string;
    } | null = null;
    const { data: memberByEmail } = await client
      .from('team_members')
      .select('id, user_id, employee_id, full_name, email, role_id, account_status')
      .ilike('email', email.trim())
      .maybeSingle();

    if (memberByEmail) {
      member = memberByEmail;
    } else if (employeeId) {
      const { data: memberById } = await client
        .from('team_members')
        .select('id, user_id, employee_id, full_name, email, role_id, account_status')
        .eq('employee_id', employeeId.trim())
        .maybeSingle();
      if (memberById) {
        member = memberById;
      }
    }

    if (!member) {
      return NextResponse.json(
        { error: 'No associate invitation record found for this email address.' },
        { status: 404 }
      );
    }

    if (member.account_status === 'active') {
      return NextResponse.json(
        { error: 'This account has already been activated. Please sign in directly.' },
        { status: 400 }
      );
    }

    // Strictly verify the HMAC invitation token so unactivated accounts cannot be hijacked by guessing an email.
    const tokenSecret = process.env.NEXTAUTH_SECRET || serviceRoleKey || 'usolve_secure_onboarding_token_key';
    const expectedCandidates = [
      crypto.createHmac('sha256', tokenSecret).update(`${member.email}:${member.employee_id}`).digest('hex'),
      crypto
        .createHmac('sha256', tokenSecret)
        .update(`${member.email.trim().toLowerCase()}:${member.employee_id.trim()}`)
        .digest('hex'),
      crypto
        .createHmac('sha256', tokenSecret)
        .update(`${email.trim()}:${(employeeId || member.employee_id).trim()}`)
        .digest('hex'),
    ];
    if (!token || !expectedCandidates.includes(String(token).trim())) {
      return NextResponse.json(
        { error: 'Invalid or missing activation token. Please use the official invitation link from your email.' },
        { status: 403 }
      );
    }

    let authUserId: string | null = member.user_id || null;

    // 2. Provision or update Auth User in Supabase
    if (serviceRoleKey) {
      const adminClient = createClient(supabaseUrl, serviceRoleKey);

      if (authUserId) {
        const { error: updateErr } = await adminClient.auth.admin.updateUserById(authUserId, {
          password,
          email_confirm: true,
          user_metadata: {
            full_name: member.full_name,
            employee_id: member.employee_id,
          },
        });
        if (updateErr) throw updateErr;
      } else {
        const { data: newUser, error: createErr } = await adminClient.auth.admin.createUser({
          email: member.email.trim().toLowerCase(),
          password,
          email_confirm: true,
          user_metadata: {
            full_name: member.full_name,
            employee_id: member.employee_id,
          },
        });
        if (!createErr && newUser?.user) {
          authUserId = newUser.user.id;
        } else if (createErr && /already|exists|registered/i.test(createErr.message || '')) {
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
            user_metadata: {
              full_name: member.full_name,
              employee_id: member.employee_id,
            },
          });
          if (updateErr) throw updateErr;
        } else if (createErr) {
          throw createErr;
        }
      }

      // Assign Growth Associate role if needed
      if (authUserId) {
        const { data: roleData } = await adminClient
          .from('roles')
          .select('id')
          .eq('slug', 'growth_associate')
          .single();

        if (roleData?.id) {
          await adminClient.from('user_roles').upsert(
            {
              user_id: authUserId,
              role_id: roleData.id,
            },
            { onConflict: 'user_id,role_id' }
          );
        }

        // Update team_members and profiles
        const now = new Date().toISOString();
        await adminClient
          .from('team_members')
          .update({
            account_status: 'active',
            date_of_joining: now,
            user_id: authUserId,
          })
          .eq('id', member.id);

        await adminClient
          .from('profiles')
          .upsert(
            {
              id: authUserId,
              full_name: member.full_name,
              display_name: member.full_name.split(' ')[0],
              account_status: 'active',
            },
            { onConflict: 'id' }
          );
      }
    } else {
      // Fallback: Sign up via anon client
      const { data: signUpData, error: signUpError } = await client.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: member.full_name,
            employee_id: member.employee_id,
          },
        },
      });

      if (signUpError && !signUpError.message.includes('already registered')) {
        throw signUpError;
      }

      const now = new Date().toISOString();
      await client
        .from('team_members')
        .update({
          account_status: 'active',
          date_of_joining: now,
        })
        .eq('id', member.id);
    }

    return NextResponse.json({
      success: true,
      message: 'Account activated successfully! You may now sign in to your Associate Portal.',
    });
  } catch (err: any) {
    console.error('API /api/auth/setup-candidate error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to activate candidate account.' },
      { status: 500 }
    );
  }
}
