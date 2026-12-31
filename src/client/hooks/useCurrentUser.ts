/**
 * @fileType hook
 * @domain auth
 * @pattern user-context
 * @ai-summary Fetches the authenticated user from `/api/users/me` — listens to the `auth:changed` window event (and re-reads quietly on `user-profile:changed`); returns `user: null` (never throws) when unauthenticated; do not use in server components.
 *
 * Gotcha: OAuth callback flows can briefly observe `user: null` before the auth change event fires, so callers should keep loading/anonymous states distinct.
 */

'use client'

import { USER_PROFILE_CHANGED_EVENT } from '@/client/utils/user-profile-signal'
import type { User } from '@/infra/types/content'
import { useCallback, useEffect, useState } from 'react'

interface UseCurrentUserReturn {
  user: User | null
  isLoading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

export function useCurrentUser(): UseCurrentUserReturn {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchUser = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/users/me', {
        credentials: 'include',
        cache: 'no-store',
      })
      if (response.ok) {
        const data = await response.json()
        setUser(data.user || null)
      } else {
        setUser(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch user'))
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Same user, new details: re-read in the background, without the loading
  // state (the header hides while loading) and keeping the user on a failure.
  const refreshUser = useCallback(async () => {
    try {
      const response = await fetch('/api/users/me', {
        credentials: 'include',
        cache: 'no-store',
      })
      if (response.ok) {
        const data = await response.json()
        setUser(data.user || null)
      }
    } catch {
      // Keep the user already shown; the next page load reads it again.
    }
  }, [])

  // Fetch on mount
  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  // Listen for auth changes (login/logout)
  useEffect(() => {
    const handleAuthChange = () => fetchUser()
    window.addEventListener('auth:changed', handleAuthChange)
    return () => window.removeEventListener('auth:changed', handleAuthChange)
  }, [fetchUser])

  useEffect(() => {
    const handleProfileChange = () => refreshUser()
    window.addEventListener(USER_PROFILE_CHANGED_EVENT, handleProfileChange)
    return () => window.removeEventListener(USER_PROFILE_CHANGED_EVENT, handleProfileChange)
  }, [refreshUser])

  return { user, isLoading, error, refetch: fetchUser }
}
