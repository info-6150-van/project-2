import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { clsx } from 'clsx'
import { ShieldCheck, Sparkles, FileCheck2 } from 'lucide-react'
import { useT } from '../i18n'
import { useAppStore } from '../store'
import { authEnabled } from '../lib/supabase'
import { sendPasswordReset, signIn, signUp, updatePassword } from '../lib/auth'
import { Logo, Field, Input, Toggle, Button, Badge, LinkButton, Callout } from '../components/ui'

type Tab = 'login' | 'register'

const bullets = [
  { icon: Sparkles, zh: 'AI 自动匹配管辖法院与格式规范', en: 'AI resolves the competent court and formatting rules' },
  { icon: FileCheck2, zh: '严格遵循最高法示范文本', en: 'Follows the SPC model complaint text' },
  authEnabled ? { icon: ShieldCheck, zh: '案件数据按账户隔离，仅本人可见', en: 'Case data is isolated per account and visible only to you' } : { icon: ShieldCheck, zh: '数据仅存储于您的浏览器', en: 'Your data stays in your browser' },
]

function SupabaseLogin() {
  const { t } = useT()
  const nav = useNavigate()
  const toast = useAppStore((s) => s.toast)
  const recovery = useAppStore((s) => s.recovery)
  const [tab, setTab] = useState<Tab>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmSentTo, setConfirmSentTo] = useState('')
  const registering = !recovery && tab === 'register'
  // The password field is shared by both tabs and shows only dots, so switching tabs must not carry a half-typed value over.
  const switchTab = (next: Tab) => { setTab(next); setPassword('') }
  const newPassword = recovery || registering
  const failed = (err: unknown) => {
    const head = t(registering ? 'auth.registerFailed' : 'auth.signInFailed')
    toast(err instanceof Error ? `${head}：${err.message}` : head, 'error')
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      if (recovery) { await updatePassword(password); toast(t('auth.passwordUpdated')) }
      else if (registering) {
        const live = await signUp(email.trim(), password)
        if (!live) { setConfirmSentTo(email.trim()); return }
        toast(t('auth.signedIn'))
      } else { await signIn(email.trim(), password); toast(t('auth.signedIn')) }
      nav('/dashboard')
    } catch (err) { failed(err) } finally { setBusy(false) }
  }
  async function forgot() {
    if (!email.trim()) { toast(t('auth.enterEmailFirst'), 'error'); return }
    try { await sendPasswordReset(email.trim()); toast(t('auth.resetSent')) } catch (err) { failed(err) }
  }

  if (confirmSentTo) {
    return (
      <>
        <h1 className="text-2xl font-semibold">{t('auth.checkEmail')}</h1>
        <p className="mt-1.5 text-[14px] text-ink-500">{t('auth.confirmSent', { email: confirmSentTo })}</p>
        <div className="mt-6"><Button variant="outline" className="w-full" onClick={() => { setConfirmSentTo(''); switchTab('login') }}>{t('auth.backToLogin')}</Button></div>
      </>
    )
  }

  const tabClass = (active: boolean) => clsx('h-9 rounded-lg px-4 text-[13px] font-medium transition', active ? 'bg-ink-900 text-white' : 'text-ink-600 hover:bg-paper-100')
  return (
    <>
      <h1 className="text-2xl font-semibold">{recovery ? t('auth.setPassword') : registering ? t('auth.register') : t('auth.welcome')}</h1>
      <p className="mt-1.5 text-[14px] text-ink-500">{recovery ? t('auth.setPasswordDesc') : registering ? t('auth.registerDesc') : t('auth.welcomeDescReal')}</p>
      {!recovery && (
        <div className="mt-6 inline-flex rounded-xl border hairline p-1">
          <button type="button" onClick={() => switchTab('login')} className={tabClass(tab === 'login')}>{t('auth.login')}</button>
          <button type="button" onClick={() => switchTab('register')} className={tabClass(tab === 'register')}>{t('auth.register')}</button>
        </div>
      )}
      <form className="mt-6 space-y-4" onSubmit={submit}>
        {!recovery && <Field label={t('auth.email')} required><Input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>}
        <Field label={recovery ? t('auth.newPassword') : t('auth.password')} required hint={newPassword ? t('auth.passwordHint') : undefined}>
          <Input required type="password" autoComplete={newPassword ? 'new-password' : 'current-password'} minLength={newPassword ? 8 : undefined} value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {!recovery && !registering && <div className="flex justify-end"><button type="button" onClick={forgot} className="text-[13px] font-medium text-gold-700 hover:underline">{t('auth.forgot')}</button></div>}
        <Button type="submit" className="w-full" disabled={busy}>{recovery ? t('auth.setPassword') : registering ? t('auth.register') : t('auth.login')}</Button>
      </form>
      {!recovery && (
        <p className="mt-6 text-center text-[13px] text-ink-500">
          {registering ? t('auth.hasAccount') : t('auth.noAccount')}{' '}
          <button type="button" onClick={() => switchTab(registering ? 'login' : 'register')} className="font-medium text-gold-700 hover:underline">{registering ? t('auth.login') : t('auth.register')}</button>
        </p>
      )}
    </>
  )
}

export default function Login() {
  const { t, b } = useT()
  const nav = useNavigate()
  const user = useAppStore((s) => s.user)
  const recovery = useAppStore((s) => s.recovery)
  const login = useAppStore((s) => s.login)
  const logout = useAppStore((s) => s.logout)
  const toast = useAppStore((s) => s.toast)
  const [tab, setTab] = useState<Tab>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [remember, setRemember] = useState(true)

  function submit(e: FormEvent) {
    e.preventDefault()
    login(email, tab === 'register' ? name : undefined)
    toast(b({ zh: '登录成功', en: 'Signed in' }))
    nav('/dashboard')
  }
  function demoLogin(demoName: string, demoEmail: string) {
    login(demoEmail, demoName)
    toast(b({ zh: '登录成功', en: 'Signed in' }))
    nav('/dashboard')
  }

  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink-950 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 grid-bg" />
        <div className="relative"><Logo light /></div>
        <div className="relative">
          <p className="max-w-sm font-serif text-2xl leading-snug text-white">{t('brand.slogan')}</p>
          <ul className="mt-8 space-y-4">
            {bullets.map((it, i) => (
              <li key={i} className="flex items-start gap-3 text-[14px] text-ink-200">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-gold-400"><it.icon size={14} /></span>
                {b({ zh: it.zh, en: it.en })}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur">
          <div className="font-display text-3xl leading-none text-gold-500">“</div>
          <blockquote className="mt-2 text-[14px] leading-relaxed text-ink-200">{b({ zh: '德润智诉把管辖判断和格式规范都自动化了，节省了我们律所大量的行政时间。', en: 'Derun Legal AI automated jurisdiction and formatting checks, saving our firm significant administrative time.' })}</blockquote>
          <div className="mt-4 text-[13px] font-medium text-white">{b({ zh: '陈律师 · 德润律师事务所', en: 'Lawyer Chen · Derun Law Firm' })}</div>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-16 sm:px-8">
        <div className="w-full max-w-sm">
          {user && !recovery ? (
            <div className="card p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink-900 font-serif text-[16px] font-bold text-gold-400">{user.name.slice(0, 1)}</span>
                <div>
                  <div className="text-[16px] font-semibold">{user.name}</div>
                  <div className="text-[13px] text-ink-400">{user.email}</div>
                </div>
              </div>
              <div className="mt-4"><Badge tone="gold">{t('auth.plan')}: {user.plan}</Badge></div>
              <div className="mt-7 flex gap-2">
                <LinkButton to="/dashboard" className="flex-1">{t('nav.dashboard')}</LinkButton>
                <Button variant="outline" onClick={logout}>{t('nav.logout')}</Button>
              </div>
            </div>
          ) : authEnabled ? (
            <SupabaseLogin />
          ) : (
            <>
              <h1 className="text-2xl font-semibold">{t('auth.welcome')}</h1>
              <p className="mt-1.5 text-[14px] text-ink-500">{t('auth.welcomeDesc')}</p>

              <div className="mt-6 inline-flex rounded-xl border hairline p-1">
                <button type="button" onClick={() => setTab('login')} className={clsx('h-9 rounded-lg px-4 text-[13px] font-medium transition', tab === 'login' ? 'bg-ink-900 text-white' : 'text-ink-600 hover:bg-paper-100')}>{t('auth.login')}</button>
                <button type="button" onClick={() => setTab('register')} className={clsx('h-9 rounded-lg px-4 text-[13px] font-medium transition', tab === 'register' ? 'bg-ink-900 text-white' : 'text-ink-600 hover:bg-paper-100')}>{t('auth.register')}</button>
              </div>

              <form className="mt-6 space-y-4" onSubmit={submit}>
                {tab === 'register' && <Field label={t('gen.fullName')} required><Input required value={name} onChange={(e) => setName(e.target.value)} /></Field>}
                <Field label={t('auth.email')} required><Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
                <Field label={t('auth.password')} required><Input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
                <div className="flex items-center justify-between">
                  <Toggle checked={remember} onChange={setRemember} label={t('auth.remember')} />
                  <button type="button" className="text-[13px] font-medium text-gold-700 hover:underline">{t('auth.forgot')}</button>
                </div>
                <Button type="submit" className="w-full">{t(tab === 'login' ? 'auth.login' : 'auth.register')}</Button>
              </form>

              <div className="my-6 flex items-center gap-3 text-[12px] text-ink-400"><span className="h-px flex-1 bg-paper-300" />{t('auth.loginWith')}<span className="h-px flex-1 bg-paper-300" /></div>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={() => demoLogin('王建国', 'demo-wechat@derun-legal.cn')}>{t('auth.wechat')}</Button>
                <Button variant="outline" onClick={() => demoLogin('王建国', 'demo-phone@derun-legal.cn')}>{t('auth.phone')}</Button>
              </div>

              <div className="mt-6"><Callout>{t('auth.demoHint')}</Callout></div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
