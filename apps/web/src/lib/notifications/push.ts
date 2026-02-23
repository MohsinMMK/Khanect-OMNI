import { createClient } from '@/lib/supabase/server'

export interface PushToken {
  id: string
  user_id: string
  tenant_id: string
  token: string
  platform: 'ios' | 'android' | 'web'
  device_info?: Record<string, string>
  is_active: boolean
  last_used_at: string
  invalid_at?: string
  created_at: string
}

export interface PushMessage {
  title: string
  body: string
  data?: Record<string, unknown>
  priority?: 'normal' | 'high'
}

// Register push token
export async function registerPushToken(
  userId: string,
  tenantId: string,
  token: string,
  platform: 'ios' | 'android' | 'web',
  deviceInfo?: Record<string, string>
): Promise<void> {
  const supabase = await createClient()

  // Deactivate old tokens for same device (if device_id provided)
  if (deviceInfo?.device_id) {
    const { error: deactivateError } = await supabase
      .from('push_tokens')
      .update({ is_active: false })
      .eq('user_id', userId)
      .eq('device_info->>device_id', deviceInfo.device_id)

    if (deactivateError) {
      console.error('Failed to deactivate old tokens:', deactivateError)
    }
  }

  const { error } = await supabase
    .from('push_tokens')
    .upsert(
      {
        user_id: userId,
        tenant_id: tenantId,
        token,
        platform,
        device_info: deviceInfo,
        is_active: true,
        last_used_at: new Date().toISOString(),
      },
      {
        onConflict: 'token',
      }
    )

  if (error) throw error
}

// Unregister push token
export async function unregisterPushToken(
  userId: string,
  token: string
): Promise<void> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('push_tokens')
    .update({ is_active: false })
    .eq('user_id', userId)
    .eq('token', token)

  if (error) throw error
}

// Send push notification (queues notifications for delivery)
export async function sendPushNotification(
  userId: string,
  message: PushMessage
): Promise<{ sent: number; failed: number }> {
  const supabase = await createClient()

  // Get active tokens
  const { data: tokens, error: tokensError } = await supabase
    .from('push_tokens')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)

  if (tokensError) throw tokensError

  if (!tokens?.length) {
    return { sent: 0, failed: 0 }
  }

  // Queue notifications for delivery
  const notifications = tokens.map((token) => ({
    user_id: userId,
    token: token.token,
    platform: token.platform,
    title: message.title,
    body: message.body,
    data: message.data,
    priority: message.priority || 'normal',
    status: 'pending',
    retry_count: 0,
  }))

  const { error } = await supabase
    .from('push_notification_queue')
    .insert(notifications)

  if (error) throw error

  return { sent: tokens.length, failed: 0 }
}

// Cleanup invalid tokens
export async function cleanupInvalidTokens(
  invalidTokens: string[]
): Promise<void> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('push_tokens')
    .update({
      is_active: false,
      invalid_at: new Date().toISOString(),
    })
    .in('token', invalidTokens)

  if (error) throw error
}
