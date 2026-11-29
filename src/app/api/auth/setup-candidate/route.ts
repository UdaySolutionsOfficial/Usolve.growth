import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, employeeId, password } = body;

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

    // 1. Verify candidate exists in team_members with pending invitation
    // Use service role if available, or anon client with public search
    const client = createClient(supabaseUrl, serviceRoleKey || anonKey);

    const { data: member, error: memberError } = await client
      .from('team_members')
      .select('id, employee_id, full_name, email, role_id, account_status')
      .eq('email', email.trim().toLowerCase())
      .maybeSingle();

    if (memberError || !member) {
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

    let authUserId: string | null = null;

    // 2. Provision or update Auth User in Supabase
    if (serviceRoleKey) {
      const adminClient = createClient(supabaseUrl, serviceRoleKey);

      // Check if user already exists in auth.users
      const { data: { users } } = await adminClient.auth.admin.listUsers();
      const existingUser = users.find((u) => u.email?.toLowerCase() === email.trim().toLowerCase());

      if (existingUser) {
        // Update password and confirm
        const { error: updateErr } = await adminClient.auth.admin.updateUserById(existingUser.id, {
          password,
          email_confirm: true,
          user_metadata: {
            full_name: member.full_name,
            employee_id: member.employee_id,
          },
        });
        if (updateErr) throw updateErr;
        authUserId = existingUser.id;
      } else {
        // Create new user
        const { data: newUser, error: createErr } = await adminClient.auth.admin.createUser({
          email: email.trim().toLowerCase(),
          password,
          email_confirm: true,
          user_metadata: {
            full_name: member.full_name,
            employee_id: member.employee_id,
          },
        });
        if (createErr) throw createErr;
        authUserId = newUser.user.id;
      }

      // Assign Growth Associate role if needed
      if (authUserId) {
        const { data: roleData } = await adminClient
          .from('roles')
          .select('id')
          .eq('slug', 'growth_associate')
          .single();

        if (roleData?.id) {
          await adminClient.from('user_roles').insert({
            user_id: authUserId,
            role_id: roleData.id,
          }).select().maybeSingle();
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
          .update({
            account_status: 'active',
          })
          .eq('id', authUserId);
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
