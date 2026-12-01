import { z } from 'zod'
import { contractFactsSchema, draftProposalSchema } from '../src/lib/schema/index.js'
import { streamStructured } from './_lib/anthropic.js'
import { requireUser } from './_lib/auth.js'
import { errorPayload, handle, HttpError, readJson } from './_lib/http.js'
import { DRAFT_SYSTEM, draftUserText } from './_lib/prompts.js'
import type { DraftStreamEvent } from '../src/lib/stream.js'

const bodySchema = z.object({
  facts: contractFactsSchema,
  parties: z.array(z.object({ role: z.string(), kind: z.string(), name: z.string() }).loose()),
  description: z.string(),
  cutoffDate: z.string(),
  caseTypeId: z.string().nullable().optional(),
})

/**
 * Streams the drafting call as newline-delimited JSON (see src/lib/stream.ts): `delta` events carry
 * the model's JSON text as it is written so the client can show the facts paragraphs early, `done`
 * carries the validated proposal, and an `error` event replaces the HTTP status once streaming began.
 */
export const POST = handle(async (request) => {
  await requireUser(request)
  const parsed = bodySchema.safeParse(await readJson<unknown>(request, 2_000_000))
  if (!parsed.success) throw new HttpError(400, '请求数据不完整', parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '))
  const body = parsed.data
  const abort = new AbortController()
  const events = streamStructured({
    task: 'draft',
    schema: draftProposalSchema,
    system: [{ type: 'text', text: DRAFT_SYSTEM, cache_control: { type: 'ephemeral', ttl: '1h' } }],
    content: [{ type: 'text', text: draftUserText({ facts: body.facts, parties: body.parties, description: body.description.slice(0, 20000), cutoffDate: body.cutoffDate, today: new Date().toISOString().slice(0, 10), caseTypeId: body.caseTypeId }) }],
    effort: 'high',
    signal: abort.signal,
  })
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: DraftStreamEvent) => controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'))
      try {
        for await (const event of events) send(event.type === 'done' ? { type: 'done', proposal: event.output, usage: event.usage } : event)
      } catch (e) {
        if (!abort.signal.aborted) send({ type: 'error', ...errorPayload(e) })
      } finally {
        controller.close()
      }
    },
    cancel() { abort.abort() },
  })
  return new Response(stream, { status: 200, headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-accel-buffering': 'no' } })
})
