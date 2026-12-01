import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '../lib/supabase'
import type { Draft, Lang, Party } from '../types'

export interface User { name: string; email: string; plan: 'free' | 'pro' | 'enterprise' }
interface Toast { id: number; message: string; kind: 'success' | 'info' | 'error' }

interface AppState {
  lang: Lang
  setLang: (l: Lang) => void
  toggleLang: () => void
  user: User | null
  /** True while the user arrived through a password-reset link and must set a new password. */
  recovery: boolean
  login: (email: string, name?: string) => void
  logout: () => void
  setSessionUser: (user: User | null) => void
  setRecovery: (recovery: boolean) => void
  toasts: Toast[]
  toast: (message: string, kind?: Toast['kind']) => void
  dismissToast: (id: number) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      lang: 'zh',
      setLang: (lang) => { set({ lang }); document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en' },
      toggleLang: () => get().setLang(get().lang === 'zh' ? 'en' : 'zh'),
      user: null,
      login: (email, name) => set({ user: { email, name: name || email.split('@')[0], plan: 'pro' } }),
      logout: () => { if (supabase) void supabase.auth.signOut(); set({ user: null, recovery: false }) },
      recovery: false,
      setSessionUser: (user) => set({ user }),
      setRecovery: (recovery) => set({ recovery }),
      toasts: [],
      toast: (message, kind = 'success') => {
        const id = Date.now() + Math.random()
        set((s) => ({ toasts: [...s.toasts, { id, message, kind }] }))
        setTimeout(() => get().dismissToast(id), 2800)
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    }),
    { name: 'derun-app', partialize: (s) => ({ lang: s.lang, user: supabase ? null : s.user }) },
  ),
)

export const uid = () => Math.random().toString(36).slice(2, 10)

export function newParty(role: Party['role'], kind: Party['kind'] = 'natural'): Party {
  return { id: uid(), role, kind, name: '', address: '' }
}

export function newDraft(caseTypeId = ''): Draft {
  const now = new Date().toISOString()
  return {
    id: uid(), title: '', caseTypeId,
    parties: [newParty('plaintiff'), newParty('defendant')],
    region: { province: '', city: '', district: '' }, courtId: '',
    claims: [], amount: 0, facts: '', timeline: [], evidence: [], statuteIds: [],
    status: 'draft', createdAt: now, updatedAt: now, step: 0,
  }
}

interface DraftState {
  drafts: Draft[]
  currentId: string | null
  seeded: boolean
  create: (caseTypeId?: string) => Draft
  update: (id: string, patch: Partial<Draft>) => void
  remove: (id: string) => void
  duplicate: (id: string) => Draft | undefined
  setCurrent: (id: string | null) => void
  seed: (drafts: Draft[]) => void
  replaceAll: (drafts: Draft[]) => void
}

export const useDraftStore = create<DraftState>()(
  persist(
    (set, get) => ({
      drafts: [], currentId: null, seeded: false,
      create: (caseTypeId) => {
        const d = newDraft(caseTypeId)
        set((s) => ({ drafts: [d, ...s.drafts], currentId: d.id }))
        return d
      },
      update: (id, patch) => set((s) => ({
        drafts: s.drafts.map((d) => (d.id === id ? { ...d, ...patch, updatedAt: new Date().toISOString() } : d)),
      })),
      remove: (id) => set((s) => ({ drafts: s.drafts.filter((d) => d.id !== id), currentId: s.currentId === id ? null : s.currentId })),
      duplicate: (id) => {
        const src = get().drafts.find((d) => d.id === id)
        if (!src) return undefined
        const now = new Date().toISOString()
        const copy: Draft = { ...src, id: uid(), title: src.title + '（副本）', status: 'draft', createdAt: now, updatedAt: now,
          parties: src.parties.map((p) => ({ ...p, id: uid() })), timeline: src.timeline.map((e) => ({ ...e, id: uid() })), evidence: src.evidence.map((e) => ({ ...e, id: uid() })) }
        set((s) => ({ drafts: [copy, ...s.drafts] }))
        return copy
      },
      setCurrent: (id) => set({ currentId: id }),
      seed: (drafts) => set((s) => (s.seeded ? {} : { drafts: [...s.drafts, ...drafts], seeded: true })),
      replaceAll: (drafts) => set({ drafts }),
    }),
    { name: 'derun-drafts' },
  ),
)
