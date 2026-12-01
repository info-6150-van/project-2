import { describe, expect, it } from 'vitest'
import { housingProposal } from '../../test/fixtures/housingSale'
import { partialStringArray, readNdjson } from './stream'

const encode = (chunks: string[]) => new ReadableStream<Uint8Array>({
  start(controller) {
    const enc = new TextEncoder()
    for (const c of chunks) controller.enqueue(enc.encode(c))
    controller.close()
  },
})

describe('readNdjson', () => {
  it('yields one object per line however the chunks are cut, including a multi-byte character split across chunks', async () => {
    const line = JSON.stringify({ type: 'delta', text: '事实与理由' }) + '\n'
    const bytes = new TextEncoder().encode(line + line)
    const parts = [bytes.slice(0, 20), bytes.slice(20, 21), bytes.slice(21)]
    const stream = new ReadableStream<Uint8Array>({ start(c) { for (const p of parts) c.enqueue(p); c.close() } })
    const out = []
    for await (const o of readNdjson<{ type: string; text: string }>(stream)) out.push(o)
    expect(out).toEqual([{ type: 'delta', text: '事实与理由' }, { type: 'delta', text: '事实与理由' }])
  })
  it('yields a final line without a trailing newline and skips blank lines', async () => {
    const out = []
    for await (const o of readNdjson<unknown>(encode(['{"a":1}\n\n', '{"b":2}']))) out.push(o)
    expect(out).toEqual([{ a: 1 }, { b: 2 }])
  })
})

describe('partialStringArray', () => {
  const proposal = housingProposal()
  const json = JSON.stringify(proposal)
  const at = json.indexOf('"factsParagraphs"')

  it('reads the whole array from complete JSON', () => {
    expect(partialStringArray(json, 'factsParagraphs')).toEqual({ items: proposal.factsParagraphs, complete: true })
  })
  it('returns nothing before the key arrives', () => {
    expect(partialStringArray(json.slice(0, at + 5), 'factsParagraphs')).toEqual({ items: [], complete: false })
    expect(partialStringArray('', 'factsParagraphs')).toEqual({ items: [], complete: false })
  })
  it('shows the paragraph in progress and grows monotonically as text streams in', () => {
    let previous = ''
    for (let end = at; end <= json.length; end += 7) {
      const { items, complete } = partialStringArray(json.slice(0, end), 'factsParagraphs')
      const joined = items.join('\n')
      expect(joined.startsWith(previous)).toBe(true)
      previous = joined
      if (complete) { expect(items).toEqual(proposal.factsParagraphs); break }
    }
    expect(previous).toBe(proposal.factsParagraphs.join('\n'))
  })
  it('does not choke on a cut mid-escape or on quotes inside strings', () => {
    const text = '{"claims":[{"text":"he said \\"no\\""}],"factsParagraphs":["a \\"quoted\\" line","second \\u4e8b\\'
    expect(partialStringArray(text, 'factsParagraphs')).toEqual({ items: ['a "quoted" line', 'second 事'], complete: false })
    expect(partialStringArray(text.slice(0, -4), 'factsParagraphs')).toEqual({ items: ['a "quoted" line', 'second '], complete: false })
  })
  it('ignores the key when it appears inside a string value or nested object', () => {
    expect(partialStringArray('{"warnings":["see \\"factsParagraphs\\": []"],"x":{"factsParagraphs":["nested"]},"factsParagraphs":["top"]}', 'factsParagraphs')).toEqual({ items: ['top'], complete: true })
  })
})
