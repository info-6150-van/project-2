import type { Session } from '@supabase/supabase-js'
import { translate } from '../i18n'
import { useAppStore } from '../store'
import { supabase } from './supabase'

function sessionUser(session: Session | null) {
  if (!session) return null
  const meta = session.user.user_metadata as { display_name?: string } | undefined
  const email = session.user.email ?? ''
  return { name: meta?.display_name || email.split('@')[0] || '', email, plan: 'pro' as const }
}

/** Mirrors the Supabase session into the app store; call once at startup. */
export function initAuth(): void {
  if (!supabase) return
  const store = useAppStore.getState()
  // An invitation or recovery link signs the user in through the URL hash; they still have to choose a password.
  if (/[#&]type=(invite|recovery)\b/.test(window.location.hash)) store.setRecovery(true)
  const redirect = authRedirectResult()
  if (redirect.error) store.toast(redirect.error, 'error')
  else if (redirect.confirmed) store.toast(translate(store.lang, 'auth.emailConfirmed'))
  void supabase.auth.getSession().then(({ data }) => store.setSessionUser(sessionUser(data.session)))
  supabase.auth.onAuthStateChange((event, session) => {
    useAppStore.getState().setSessionUser(sessionUser(session))
    if (event === 'PASSWORD_RECOVERY') useAppStore.getState().setRecovery(true)
  })
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase!.auth.signInWithPassword({ email, password })
  if (error) throw new Error(error.message)
}

/** Registers an account; resolves true when the session is live, false when the user must confirm their email first. */
export async function signUp(email: string, password: string): Promise<boolean> {
  const { data, error } = await supabase!.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/login` } })
  if (error) throw new Error(error.message)
  return Boolean(data.session)
}

/** What an auth redirect in the URL hash reports: a confirmed sign-up, or the error of an expired or reused link. */
export function authRedirectResult(): { confirmed: boolean; error: string | null } {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  return { confirmed: params.get('type') === 'signup', error: params.get('error_description') }
}

export async function sendPasswordReset(email: string): Promise<void> {
  const { error } = await supabase!.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/login` })
  if (error) throw new Error(error.message)
}

export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase!.auth.updateUser({ password })
  if (error) throw new Error(error.message)
  useAppStore.getState().setRecovery(false)
}

/** The current access token for API calls, or null when signed out or in demo mode. */
export async function accessToken(): Promise<string | null> {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token ?? null
}
