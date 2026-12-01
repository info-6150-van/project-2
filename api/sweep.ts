import { timingSafeEqual } from 'node:crypto'
import { del, list } from '@vercel/blob'
import { handle, HttpError, json } from './_lib/http.js'

const MAX_AGE_MS = 60 * 60 * 1000

/** Scheduled by vercel.json: deletes uploads older than an hour that no request got to delete. */
export const GET = handle(async (request) => {
  const secret = process.env.CRON_SECRET
  const given = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!secret) throw new HttpError(503, 'CRON_SECRET is not configured')
  const a = Buffer.from(given), b = Buffer.from(secret)
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new HttpError(401, 'unauthorized')
  if (!process.env.BLOB_READ_WRITE_TOKEN) return json({ scanned: 0, deleted: 0 })
  const cutoff = Date.now() - MAX_AGE_MS
  let cursor: string | undefined
  let scanned = 0
  const stale: string[] = []
  do {
    const page = await list({ cursor, limit: 1000 })
    scanned += page.blobs.length
    for (const blob of page.blobs) if (new Date(blob.uploadedAt).getTime() < cutoff) stale.push(blob.url)
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)
  for (let i = 0; i < stale.length; i += 100) await del(stale.slice(i, i + 100))
  return json({ scanned, deleted: stale.length })
})
