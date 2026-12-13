import type { SupabaseClient } from '@supabase/supabase-js';

export interface DeleteAssociatePayload {
  teamMemberId?: string;
  mode?: 'delete' | 'offboard';
}

export interface DeleteAssociateResult {
  status: number;
  body: Record<string, unknown>;
}

async function findAuthUserIdByEmail(
  adminClient: SupabaseClient,
  email: string
): Promise<string | null> {
  const normalized = email.trim().toLowerCase();
  let page = 1;
  while (true) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: 200 });
    if (error) break;
    const batch = data?.users || [];
    const match = batch.find((u) => u.email?.toLowerCase() === normalized);
    if (match) return match.id;
    if (batch.length < 200) break;
    page += 1;
  }
  return null;
}

export async function handleAdminDeleteAssociate(
  adminClient: SupabaseClient,
  authHeader: string | null,
  payload: DeleteAssociatePayload
): Promise<DeleteAssociateResult> {
  const token = authHeader?.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return { status: 401, body: { error: 'Missing admin authorization token.' } };
  }

  const { data: callerData, error: callerErr } = await adminClient.auth.getUser(token);
  if (callerErr || !callerData?.user) {
    return { status: 401, body: { error: 'Invalid or expired admin session.' } };
  }
  const callerId = callerData.user.id;

  // Verify caller is super_admin or admin
  const { data: adminRoles } = await adminClient
    .from('roles')
    .select('id')
    .in('slug', ['super_admin', 'admin']);
  const adminRoleIds = (adminRoles || []).map((r: any) => r.id).filter(Boolean);

  if (adminRoleIds.length === 0) {
    return { status: 403, body: { error: 'Admin roles not configured.' } };
  }

  const { data: callerRole } = await adminClient
    .from('user_roles')
    .select('role_id')
    .eq('user_id', callerId)
    .in('role_id', adminRoleIds)
    .limit(1)
    .maybeSingle();

  if (!callerRole) {
    return { status: 403, body: { error: 'Only admins can delete or offboard associates.' } };
  }

  const { teamMemberId, mode = 'delete' } = payload;
  if (!teamMemberId) {
    return { status: 400, body: { error: 'teamMemberId is required.' } };
  }

  const { data: member } = await adminClient
    .from('team_members')
    .select('id, user_id, email, full_name, employee_id, account_status')
    .eq('id', teamMemberId)
    .maybeSingle();

  if (!member) {
    return { status: 404, body: { error: 'Associate record not found.' } };
  }

  let targetUserId: string | null = member.user_id || null;
  if (!targetUserId && member.email) {
    targetUserId = await findAuthUserIdByEmail(adminClient, member.email);
  }

  if (targetUserId && targetUserId === callerId) {
    return { status: 400, body: { error: 'You cannot delete your own admin account.' } };
  }

  // Count protected business & financial records
  let clientsCount = 0;
  let commissionsCount = 0;
  let payoutsCount = 0;

  if (targetUserId) {
    const [clientsRes, entRes, ledRes, reqRes, batchRes, bonusRes] = await Promise.all([
      adminClient
        .from('clients')
        .select('id', { count: 'exact', head: true })
        .or(`referrer_id.eq.${targetUserId},referrer_team_member_id.eq.${member.id}`),
      adminClient
        .from('commission_entitlements')
        .select('id', { count: 'exact', head: true })
        .eq('associate_id', targetUserId),
      adminClient
        .from('commission_ledger_entries')
        .select('id', { count: 'exact', head: true })
        .eq('associate_id', targetUserId),
      adminClient
        .from('payout_requests')
        .select('id', { count: 'exact', head: true })
        .eq('associate_id', targetUserId),
      adminClient
        .from('payout_batch_items')
        .select('id', { count: 'exact', head: true })
        .eq('associate_id', targetUserId),
      adminClient
        .from('special_bonuses')
        .select('id', { count: 'exact', head: true })
        .eq('associate_id', targetUserId),
    ]);

    clientsCount = clientsRes.count || 0;
    commissionsCount = (entRes.count || 0) + (ledRes.count || 0) + (bonusRes.count || 0);
    payoutsCount = (reqRes.count || 0) + (batchRes.count || 0);
  } else {
    const { count } = await adminClient
      .from('clients')
      .select('id', { count: 'exact', head: true })
      .eq('referrer_team_member_id', member.id);
    clientsCount = count || 0;
  }

  const hasProtectedBusinessData = clientsCount > 0 || commissionsCount > 0 || payoutsCount > 0;

  if (mode === 'delete' && hasProtectedBusinessData) {
    return {
      status: 409,
      body: {
        requiresOffboard: true,
        clientsCount,
        commissionsCount,
        payoutsCount,
        error: `This associate has ${clientsCount} referred client(s), ${commissionsCount} commission/ledger record(s), and ${payoutsCount} payout record(s). Hard-deleting is blocked to protect client & accounting history. Use "Offboard & Revoke Access" instead.`,
      },
    };
  }

  if (mode === 'offboard') {
    if (targetUserId) {
      await adminClient.auth.admin.updateUserById(targetUserId, {
        ban_duration: '876000h', // ~100 years permanent ban
      });
      await adminClient.auth.admin.signOut(targetUserId).catch(() => {});
      await adminClient.from('notifications').delete().eq('recipient_id', targetUserId);
      await adminClient
        .from('conversations')
        .update({ status: 'closed' })
        .eq('associate_id', targetUserId);
      await adminClient
        .from('profiles')
        .update({ account_status: 'inactive', updated_at: new Date().toISOString() })
        .eq('id', targetUserId);
    }

    await adminClient
      .from('team_members')
      .update({ account_status: 'inactive', updated_at: new Date().toISOString() })
      .eq('id', member.id);

    return {
      status: 200,
      body: {
        success: true,
        mode: 'offboard',
        message: `${member.full_name} has been offboarded: login & chat access revoked permanently while preserving all ${clientsCount} client(s) and financial records.`,
      },
    };
  }

  // Clean hard delete (0 clients, 0 commissions, 0 payouts)
  if (targetUserId) {
    // Delete chat messages & conversations first (messages.sender_id has ON DELETE RESTRICT)
    const { data: convs } = await adminClient
      .from('conversations')
      .select('id')
      .eq('associate_id', targetUserId);
    const convIds = (convs || []).map((c: any) => c.id).filter(Boolean);
    if (convIds.length > 0) {
      await adminClient.from('messages').delete().in('conversation_id', convIds);
      await adminClient.from('conversations').delete().in('id', convIds);
    }
    await adminClient.from('messages').delete().eq('sender_id', targetUserId);

    // Delete non-converted prospects (prospects.referrer_id has ON DELETE RESTRICT)
    await adminClient.from('prospects').delete().eq('referrer_id', targetUserId);

    // Delete remaining user-owned records
    await adminClient.from('notifications').delete().eq('recipient_id', targetUserId);
    await adminClient.from('profile_change_requests').delete().eq('user_id', targetUserId);
    await adminClient.from('associate_payout_methods').delete().eq('associate_id', targetUserId);
    await adminClient.from('associate_commission_assignments').delete().eq('associate_id', targetUserId);
    await adminClient.from('project_members').delete().eq('user_id', targetUserId);
    await adminClient.from('user_roles').delete().eq('user_id', targetUserId);
    await adminClient.from('profiles').delete().eq('id', targetUserId);
  }

  await adminClient.from('team_members').delete().eq('id', member.id);

  if (targetUserId) {
    const { error: authDelErr } = await adminClient.auth.admin.deleteUser(targetUserId);
    if (authDelErr) {
      return {
        status: 500,
        body: {
          error: `Profile deleted, but Supabase Auth deletion returned: ${authDelErr.message}`,
        },
      };
    }
  }

  return {
    status: 200,
    body: {
      success: true,
      mode: 'delete',
      message: `${member.full_name} (${member.employee_id}) and their login account have been permanently deleted.`,
    },
  };
}
