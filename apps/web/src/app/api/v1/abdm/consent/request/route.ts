import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
import { requestConsent } from '@/lib/compliance/consent/consent-manager'

const consentRequestSchema = z.object({
  patient_id: z.string().uuid(),
  purpose: z.enum(['treatment', 'payment', 'research', 'public_health', 'healthcare_operations']),
  purpose_description: z.string().min(10).max(500),
  data_categories: z.array(z.enum(['demographic', 'clinical', 'diagnostic', 'prescription', 'financial', 'insurance'])),
  access_level: z.enum(['read', 'write', 'full']),
  valid_until: z.string().datetime(),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 })
    }

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('tenant_id, role')
      .eq('id', user.id)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ error: { code: 'USER_NOT_FOUND', message: 'User profile not found' } }, { status: 404 })
    }

    if (!userData.tenant_id) {
      return NextResponse.json({ error: { code: 'TENANT_NOT_FOUND', message: 'Tenant not found' } }, { status: 403 })
    }

    // Only providers, staff, and admins can create consent requests
    const allowedRoles = ['provider', 'staff', 'admin']
    if (!allowedRoles.includes(userData.role)) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Insufficient permissions to request consent' } },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validated = consentRequestSchema.parse(body)

    const consent = await requestConsent(
      userData.tenant_id,
      user.id,
      validated
    )

    return NextResponse.json({ success: true, consent_id: consent.id })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: error.errors } }, { status: 400 })
    }
    console.error('Consent request error:', error)
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } }, { status: 500 })
  }
}
