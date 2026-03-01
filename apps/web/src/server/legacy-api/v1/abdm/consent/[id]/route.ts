import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { grantConsent } from '@/lib/compliance/consent/consent-manager'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: consentId } = await params
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 })
    }

    // Patient grants consent
    const consent = await grantConsent(consentId, user.id)

    return NextResponse.json({ success: true, consent })
  } catch (error) {
    console.error('Consent grant error:', error)
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } }, { status: 500 })
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: consentId } = await params
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 })
    }

    const { data: consent, error } = await supabase
      .from('consent_artifacts')
      .select('*')
      .eq('id', consentId)
      .or(`patient_id.eq.${user.id},requester_id.eq.${user.id}`)
      .single()

    if (error || !consent) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Consent not found' } }, { status: 404 })
    }

    return NextResponse.json({ data: consent })
  } catch (error) {
    console.error('Consent get error:', error)
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } }, { status: 500 })
  }
}
