import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AuthError, Session, User } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'

type AuthenticationContextValue = {
  session: Session | null
  user: User | null
  authId: string | null
  isAuthenticated: boolean
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signUp: (
    email: string,
    password: string,
  ) => Promise<{ error: AuthError | null; needsEmailConfirmation: boolean }>
  signOut: () => Promise<{ error: AuthError | null }>
}

const AuthenticationContext = createContext<AuthenticationContextValue | null>(null)

export function AuthenticationProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isCurrent = true

    void supabase.auth.getSession().then(({ data }) => {
      if (!isCurrent) return
      setSession(data.session)
      setIsLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isCurrent) return
      setSession(nextSession)
      setIsLoading(false)
    })

    return () => {
      isCurrent = false
      subscription.unsubscribe()
    }
  }, [])

  async function signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (!error) setSession(data.session)
    return { error }
  }

  async function signUp(email: string, password: string) {
    const redirectUrl = `http://nellyojay.github.io/owenstore/#/welcome`
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
      },
    })
    if (!error) setSession(data.session)
    return {
      error,
      needsEmailConfirmation: !error && data.session === null,
    }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (!error) setSession(null)
    return { error }
  }

  const value = useMemo<AuthenticationContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      authId: session?.user.id ?? null,
      isAuthenticated: Boolean(session?.user),
      isLoading,
      signIn,
      signUp,
      signOut,
    }),
    [session, isLoading],
  )

  return (
    <AuthenticationContext.Provider value={value}>
      {children}
    </AuthenticationContext.Provider>
  )
}

export function useAuthentication() {
  const context = useContext(AuthenticationContext)
  if (!context) {
    throw new Error('useAuthentication must be used within AuthenticationProvider.')
  }
  return context
}
