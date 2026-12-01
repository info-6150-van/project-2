import { useDraftStore } from '../store'
import { supabase } from './supabase'
import type { Draft } from '../types'

/** Newest `updatedAt` wins per draft id; drafts that exist on one side only are kept. */
export function mergeDrafts(local: Draft[], remote: Draft[]): Draft[] {
  const byId = new Map(local.map((d) => [d.id, d]))
  for (const r of remote) {
    const l = byId.get(r.id)
    if (!l || r.updatedAt > l.updatedAt) byId.set(r.id, r)
  }
  return [...byId.values()]
}

/** Drafts whose `updatedAt` changed since the last push, plus ids that disappeared. */
export function diffDrafts(prev: Draft[], next: Draft[]): { changed: Draft[]; removed: string[] } {
  const before = new Map(prev.map((d) => [d.id, d.updatedAt]))
  const changed = next.filter((d) => before.get(d.id) !== d.updatedAt)
  const after = new Set(next.map((d) => d.id))
  const removed = prev.filter((d) => !after.has(d.id)).map((d) => d.id)
  return { changed, removed }
}

interface DraftRow { id: string; data: Draft }

/** Keeps the signed-in user's drafts mirrored in Supabase: pull on sign-in, push changes debounced. */
export function initDraftsSync(): void {
  const client = supabase
  if (!client) return
  let userId: string | null = null
  let lastPushed: Draft[] = []
  let timer: number | undefined

  const push = async () => {
    if (!userId) return
    const now = useDraftStore.getState().drafts
    const { changed, removed } = diffDrafts(lastPushed, now)
    lastPushed = now
    if (changed.length) {
      const rows = changed.map((d) => ({ user_id: userId, id: d.id, title: d.title, case_type_id: d.caseTypeId, status: d.status, data: { ...d, ownerId: userId }, updated_at: d.updatedAt }))
      const { error } = await client.from('drafts').upsert(rows)
      if (error) console.warn('draft sync (push) failed:', error.message)
    }
    if (removed.length) {
      const { error } = await client.from('drafts').delete().eq('user_id', userId).in('id', removed)
      if (error) console.warn('draft sync (delete) failed:', error.message)
    }
  }
  const schedule = () => { window.clearTimeout(timer); timer = window.setTimeout(() => void push(), 1500) }

  const pull = async (uid: string) => {
    const { data, error } = await client.from('drafts').select('id, data').eq('user_id', uid)
    if (error) { console.warn('draft sync (pull) failed:', error.message); return }
    const remote = ((data ?? []) as DraftRow[]).map((r) => ({ ...r.data, ownerId: uid }))
    // Drafts made while signed out are claimed by this account; drafts of another account never cross over.
    const local = useDraftStore.getState().drafts.filter((d) => !d.ownerId || d.ownerId === uid).map((d) => ({ ...d, ownerId: uid }))
    const merged = mergeDrafts(local, remote)
    useDraftStore.getState().replaceAll(merged)
    lastPushed = remote
    schedule()
  }

  client.auth.onAuthStateChange((_event, session) => {
    const uid = session?.user.id ?? null
    if (uid && uid !== userId) { userId = uid; void pull(uid) }
    if (!uid && userId) { userId = null; lastPushed = []; window.clearTimeout(timer); useDraftStore.getState().replaceAll([]) }
    else if (!uid) userId = null
  })
  useDraftStore.subscribe((state, prev) => { if (userId && state.drafts !== prev.drafts) schedule() })
}
