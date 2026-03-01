/**
 * Health Records Fetch API Route
 * POST /api/v1/abdm/health-records/fetch
 * 
 * Fetches health records with consent verification
 * Returns FHIR R4 Bundle containing Patient and Encounter resources
 * Part of ABDM HIU (Health Information User) functionality
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { fetchHealthRecords } from '@/lib/abdm/adapter';

const fetchSchema = z.object({
  patient_id: z.string().uuid(),
  consent_id: z.string().uuid(),
  date_from: z.string().datetime().optional(),
  date_to: z.string().datetime().optional(),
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

    // Only authorized staff can fetch records
    if (!['staff', 'provider', 'admin'].includes(userData.role)) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validated = fetchSchema.parse(body);

    const result = await fetchHealthRecords(
      userData.tenant_id,
      user.id,
      validated
    );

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
    if (error instanceof Error && error.message === 'Invalid or expired consent') {
      return NextResponse.json(
        { error: { code: 'CONSENT_REQUIRED', message: 'Valid consent required' } },
        { status: 403 }
      );
    }
    console.error('Health records fetch error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
}
