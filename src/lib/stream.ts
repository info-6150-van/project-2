import type { DraftProposal } from './schema'

export interface StreamUsage { model: string; inputTokens: number; outputTokens: number; cacheReadTokens: number; cacheWriteTokens: number }

/** Events of the newline-delimited JSON stream `POST /api/draft` answers with. */
export type DraftStreamEvent =
  | { type: 'delta'; text: string }
  | { type: 'done'; proposal: DraftProposal; usage: StreamUsage }
  | { type: 'error'; status: number; error: string; detail?: string }

/** Reads a newline-delimited JSON body one object at a time. */
export async function* readNdjson<T>(body: ReadableStream<Uint8Array>): AsyncGenerator<T> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    for (;;) {
      const { done, value } = await reader.read()
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true })
      let at: number
      while ((at = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, at).trim()
        buffer = buffer.slice(at + 1)
        if (line) yield JSON.parse(line) as T
      }
      if (done) break
    }
    if (buffer.trim()) yield JSON.parse(buffer) as T
  } finally {
    reader.releaseLock()
  }
}

const WS = /\s/

/** Decodes a JSON string literal that may have been cut off mid-way (after the opening quote, without the closing one). */
function decodePartialString(inner: string): string {
  let cut = inner
  // Drop a trailing escape that is still incomplete ("\" or "\u12").
  const m = /\\(u[0-9a-fA-F]{0,3})?$/.exec(cut)
  if (m && !isEscapedBackslash(cut, m.index)) cut = cut.slice(0, m.index)
  try { return JSON.parse(`"${cut}"`) as string } catch { return '' }
}

function isEscapedBackslash(s: string, index: number): boolean {
  let n = 0
  for (let i = index - 1; i >= 0 && s[i] === '\\'; i--) n++
  return n % 2 === 1
}

/**
 * Pulls the string array under a top-level key out of a JSON object that is still being written.
 * Returns the complete elements plus the one in progress; `complete` is true once the closing `]` arrived.
 */
export function partialStringArray(json: string, key: string): { items: string[]; complete: boolean } {
  const none = { items: [] as string[], complete: false }
  let i = 0
  let depth = 0
  let inString = false
  let escaped = false
  let start = -1
  // Walk to the key at depth 1.
  for (; i < json.length; i++) {
    const ch = json[i]
    if (inString) {
      if (escaped) escaped = false
      else if (ch === '\\') escaped = true
      else if (ch === '"') {
        inString = false
        if (depth === 1 && start >= 0) {
          let literal: string
          try { literal = JSON.parse(json.slice(start, i + 1)) as string } catch { literal = '' }
          start = -1
          if (literal === key) {
            let j = i + 1
            while (j < json.length && WS.test(json[j])) j++
            if (json[j] !== ':') continue
            j++
            while (j < json.length && WS.test(json[j])) j++
            if (json[j] !== '[') return none
            return readStrings(json, j + 1)
          }
        }
      }
      continue
    }
    if (ch === '"') { inString = true; escaped = false; start = depth === 1 && isKeyPosition(json, i) ? i : -1 }
    else if (ch === '{' || ch === '[') depth++
    else if (ch === '}' || ch === ']') depth--
  }
  return none
}

/** True when the quote at `i` opens an object key (preceded by `{` or `,`), not a value. */
function isKeyPosition(json: string, i: number): boolean {
  let j = i - 1
  while (j >= 0 && WS.test(json[j])) j--
  return j < 0 || json[j] === '{' || json[j] === ','
}

function readStrings(json: string, from: number): { items: string[]; complete: boolean } {
  const items: string[] = []
  let i = from
  for (;;) {
    while (i < json.length && (WS.test(json[i]) || json[i] === ',')) i++
    if (i >= json.length) return { items, complete: false }
    if (json[i] === ']') return { items, complete: true }
    if (json[i] !== '"') return { items, complete: false }
    const open = i
    i++
    let escaped = false
    for (; i < json.length; i++) {
      const ch = json[i]
      if (escaped) escaped = false
      else if (ch === '\\') escaped = true
      else if (ch === '"') break
    }
    if (i >= json.length) {
      const partial = decodePartialString(json.slice(open + 1))
      if (partial) items.push(partial)
      return { items, complete: false }
    }
    try { items.push(JSON.parse(json.slice(open, i + 1)) as string) } catch { return { items, complete: false } }
    i++
  }
}
