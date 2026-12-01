import type Anthropic from '@anthropic-ai/sdk'
import { del, get } from '@vercel/blob'
import mammoth from 'mammoth'
import { contractFactsSchema, documentKindSchema, type DocumentKind } from '../src/lib/schema/index.js'
import { callStructured } from './_lib/anthropic.js'
import { requireUser } from './_lib/auth.js'
import { handle, HttpError, json, readJson } from './_lib/http.js'
import { pdfText } from './_lib/pdfText.js'
import { EXTRACT_SYSTEM, extractUserText } from './_lib/prompts.js'
import { checkQuotes, type FileTexts } from '../src/lib/quotes.js'

type ImageType = 'image/jpeg' | 'image/png' | 'image/webp'
const KIND: Record<string, 'pdf' | 'docx' | 'image'> = {
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'image/jpeg': 'image',
  'image/png': 'image',
  'image/webp': 'image',
}
const MAX_FILES = 5
const MAX_BODY_BYTES = 4_400_000
const MAX_FILE_BYTES = 25 * 1024 * 1024
const MAX_TOTAL_BYTES = 30 * 1024 * 1024
const BLOB_HOST = /\.blob\.vercel-storage\.com$/
export const isBlobUrl = (value: string): boolean => { try { const u = new URL(value); return u.protocol === 'https:' && BLOB_HOST.test(u.hostname) } catch { return false } }

interface IncomingFile { name: string; mediaType: string; kind?: string; data?: string; url?: string }
interface ExtractBody { files: IncomingFile[]; description: string }

async function loadBytes(file: IncomingFile): Promise<Buffer> {
  if (file.data) return Buffer.from(file.data, 'base64')
  if (!file.url) throw new HttpError(400, `文件 ${file.name} 缺少内容`)
  if (!isBlobUrl(file.url)) throw new HttpError(400, '文件地址不受信任')
  const blob = await get(file.url, { access: 'private' }).catch(() => null)
  if (!blob || blob.statusCode !== 200 || !blob.stream) throw new HttpError(502, `无法读取已上传的文件 ${file.name}`)
  return Buffer.from(await new Response(blob.stream).arrayBuffer())
}

export const POST = handle(async (request) => {
  await requireUser(request)
  const body = await readJson<ExtractBody>(request, MAX_BODY_BYTES)
  if (!Array.isArray(body.files) || !body.files.length) throw new HttpError(400, '请至少上传一份合同文件')
  if (body.files.length > MAX_FILES) throw new HttpError(400, `最多上传 ${MAX_FILES} 份文件`)
  const description = typeof body.description === 'string' ? body.description.slice(0, 20000) : ''

  // Every uploaded file is deleted when this request ends, whether it succeeded, failed or was rejected.
  const blobUrls = body.files.map((f) => f.url).filter((u): u is string => typeof u === 'string' && isBlobUrl(u))
  try {
    const blocks: Anthropic.Beta.BetaContentBlockParam[] = []
    const texts: FileTexts = []
    const kinds: DocumentKind[] = []
    let total = 0
    for (const file of body.files) {
      const kind = Object.hasOwn(KIND, file.mediaType) ? KIND[file.mediaType] : undefined
      if (!kind) throw new HttpError(400, `不支持的文件类型：${file.name}（支持 PDF、DOCX、JPG、PNG、WebP）`)
      kinds.push(documentKindSchema.safeParse(file.kind).data ?? 'other')
      const bytes = await loadBytes(file)
      total += bytes.length
      if (bytes.length > MAX_FILE_BYTES || total > MAX_TOTAL_BYTES) throw new HttpError(413, `文件过大：${file.name}`)
      if (kind === 'docx') {
        const value = await mammoth.extractRawText({ buffer: bytes }).then((r) => r.value, () => '')
        if (!value.trim()) throw new HttpError(400, `无法从 ${file.name} 读取文字，请确认是有效的 Word 文档`)
        blocks.push({ type: 'document', source: { type: 'text', media_type: 'text/plain', data: value }, title: file.name })
        texts.push({ pages: [value], paged: false })
      } else if (kind === 'pdf') {
        blocks.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: bytes.toString('base64') }, title: file.name })
        texts.push(await pdfText(bytes))
      } else {
        blocks.push({ type: 'image', source: { type: 'base64', media_type: file.mediaType as ImageType, data: bytes.toString('base64') } })
        texts.push(null)
      }
    }
    const { output, usage } = await callStructured({
      task: 'extract',
      schema: contractFactsSchema,
      system: [{ type: 'text', text: EXTRACT_SYSTEM }],
      content: [...blocks, { type: 'text', text: extractUserText(body.files.map((f, i) => ({ name: f.name, kind: kinds[i] })), description) }],
      effort: 'medium',
    })
    const { facts, checks } = checkQuotes(output, texts)
    return json({ facts, usage, quoteChecks: checks })
  } finally {
    if (blobUrls.length && process.env.BLOB_READ_WRITE_TOKEN) await del(blobUrls).catch(() => undefined)
  }
})
