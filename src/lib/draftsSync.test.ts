import { describe, expect, it } from 'vitest'
import { newDraft } from '../store'
import { diffDrafts, mergeDrafts } from './draftsSync'

const at = (d: ReturnType<typeof newDraft>, updatedAt: string, title = d.title) => ({ ...d, updatedAt, title })

describe('mergeDrafts', () => {
  it('keeps the newer copy of a draft and everything that exists on one side only', () => {
    const a = newDraft(), b = newDraft(), c = newDraft()
    const local = [at(a, '2026-10-15T10:00:00Z', 'local-old'), at(b, '2026-10-15T12:00:00Z', 'local-new')]
    const remote = [at(a, '2026-10-15T11:00:00Z', 'remote-new'), at(b, '2026-10-15T09:00:00Z', 'remote-old'), at(c, '2026-10-15T08:00:00Z', 'remote-only')]
    const merged = mergeDrafts(local, remote)
    expect(merged.map((d) => d.title).sort()).toEqual(['local-new', 'remote-new', 'remote-only'])
  })
})

describe('diffDrafts', () => {
  it('reports changed drafts by updatedAt and removed ids', () => {
    const a = newDraft(), b = newDraft(), c = newDraft()
    const prev = [at(a, '1'), at(b, '1')]
    const next = [at(a, '2'), at(c, '1')]
    const { changed, removed } = diffDrafts(prev, next)
    expect(changed.map((d) => d.id)).toEqual([a.id, c.id])
    expect(removed).toEqual([b.id])
  })
})
