import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  handleAdminDeleteAssociate,
  type DeleteAssociatePayload,
} from '@/lib/admin/delete-associate';

export async function POST(req: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: 'Supabase credentials are not configured on server.' },
        { status: 500 }
      );
    }

    const body = (await req.json()) as DeleteAssociatePayload;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const result = await handleAdminDeleteAssociate(
      adminClient,
      req.headers.get('authorization'),
      body
    );

    return NextResponse.json(result.body, { status: result.status });
  } catch (err: any) {
    console.error('Error in /api/admin/delete-associate:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to delete associate.' },
      { status: 500 }
    );
  }
}
