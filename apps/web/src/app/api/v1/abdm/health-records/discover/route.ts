/**
 * Health Records Discovery API Route
 * POST /api/v1/abdm/health-records/discover
 * 
 * Discovers available health records for a patient
 * Part of ABDM HIU (Health Information User) functionality
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { discoverHealthRecords } from '@/lib/abdm/adapter';

const discoverSchema = z.object({
  patient_id: z.string().uuid(),
  hip_id: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    const { data: userData } = await supabase
      .from('users')
      .select('tenant_id, role')
      .eq('id', user.id)
      .single();

    if (!userData?.tenant_id) {
      return NextResponse.json(
        { error: { code: 'TENANT_NOT_FOUND', message: 'Tenant not found' } },
        { status: 403 }
      );
    }

    // Only authorized staff can discover records
    if (!['staff', 'provider', 'admin'].includes(userData.role)) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validated = discoverSchema.parse(body);

    const result = await discoverHealthRecords(userData.tenant_id, validated);

    return NextResponse.json({
      data: result,
      error: null,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          error: { 
            code: 'VALIDATION_ERROR', 
            message: 'Invalid request data',
            details: error.issues 
          } 
        },
        { status: 400 }
      );
    }
    console.error('Health records discover error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
}
