import { del } from '@vercel/blob'
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { isBlobUrl } from './extract.js'
import { authorizeCredential } from './_lib/auth.js'
import { handle, HttpError, json, readJson } from './_lib/http.js'
import { requireUser } from './_lib/auth.js'

const ALLOWED = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png', 'image/webp']

export const POST = handle(async (request) => {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return json({ error: 'blob_disabled' }, 503)
  const body = (await request.json()) as HandleUploadBody
  const result = await handleUpload({
    body,
    request,
    onBeforeGenerateToken: async (_pathname, clientPayload) => {
      await authorizeCredential(clientPayload)
      return { allowedContentTypes: ALLOWED, maximumSizeInBytes: 25 * 1024 * 1024, addRandomSuffix: true, tokenPayload: '' }
    },
    onUploadCompleted: async () => undefined,
  })
  return json(result)
})

/** Deletes uploads the browser abandoned (cancelled or failed before extraction). */
export const DELETE = handle(async (request) => {
  await requireUser(request)
  if (!process.env.BLOB_READ_WRITE_TOKEN) return json({ deleted: 0 })
  const body = await readJson<{ urls?: unknown }>(request, 20_000)
  const urls = Array.isArray(body.urls) ? body.urls.filter((u): u is string => typeof u === 'string' && isBlobUrl(u)).slice(0, 20) : []
  if (!urls.length) throw new HttpError(400, '没有可删除的文件')
  try { await del(urls) } catch { throw new HttpError(400, '文件无法删除或不属于本站点') }
  return json({ deleted: urls.length })
})
