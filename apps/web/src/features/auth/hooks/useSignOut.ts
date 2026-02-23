'use client'

import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { signOutUser } from '@/features/auth/services/clientAuthService'

export function useSignOut(redirectPath = '/login') {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const signOut = useCallback(async () => {
    setIsSigningOut(true)
    setError(null)

    try {
      await signOutUser()
      router.push(redirectPath)
      router.refresh()
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : 'Failed to sign out')
    } finally {
      setIsSigningOut(false)
    }
  }, [redirectPath, router])

  return {
    signOut,
    isSigningOut,
    error,
  }
}
