/**
 * The fictional 商业房买卖合同 as a small hand-written PDF with a non-embedded CJK font
 * (STSong-Light, UniGB-UCS2-H), the way many mainland Word/WPS exports are built. It exercises
 * the pdf.js text layer and cmap loading without shipping a binary fixture.
 */
import { CONTRACT_PARAGRAPHS } from './housingSale'

const LINE_CHARS = 30
const LINES_PER_PAGE = 19

function ucs2(text: string): string {
  let hex = ''
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0
    if (cp > 0xffff) throw new Error('fixture text must stay within the BMP')
    hex += cp.toString(16).padStart(4, '0')
  }
  return hex
}

function wrap(paragraphs: readonly string[]): string[] {
  const lines: string[] = []
  for (const p of paragraphs) for (let i = 0; i < p.length; i += LINE_CHARS) lines.push(p.slice(i, i + LINE_CHARS))
  return lines
}

/** Builds a PDF whose pages carry the given lines of text, or no text at all when `lines` is empty (a "scan"). */
export function buildPdf(pages: string[][]): Buffer {
  const objects: string[] = []
  const add = (body: string) => { objects.push(body); return objects.length }
  const font = add(
    '<< /Type /Font /Subtype /Type0 /BaseFont /STSong-Light /Encoding /UniGB-UCS2-H /DescendantFonts [<< /Type /Font /Subtype /CIDFontType0 /BaseFont /STSong-Light ' +
    '/CIDSystemInfo << /Registry (Adobe) /Ordering (GB1) /Supplement 2 >> /FontDescriptor << /Type /FontDescriptor /FontName /STSong-Light /Flags 4 /FontBBox [-25 -254 1000 880] ' +
    '/ItalicAngle 0 /Ascent 880 /Descent -120 /CapHeight 700 /StemV 80 >> /DW 1000 >>] >>',
  )
  const pagesId = objects.length + pages.length * 2 + 1
  const pageIds = pages.map((lines) => {
    const content = lines.length ? `BT /F1 12 Tf 16 TL 50 780 Td\n${lines.map((l) => `<${ucs2(l)}> Tj T*`).join('\n')}\nET` : ''
    const contents = add(`<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}\nendstream`)
    return add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${font} 0 R >> >> /Contents ${contents} 0 R >>`)
  })
  if (add(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`) !== pagesId) throw new Error('object numbering')
  const catalog = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`)

  let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'
  const offsets: number[] = []
  objects.forEach((body, i) => { offsets.push(Buffer.byteLength(out, 'latin1')); out += `${i + 1} 0 obj\n${body}\nendobj\n` })
  const xref = Buffer.byteLength(out, 'latin1')
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`
  out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return Buffer.from(out, 'latin1')
}

/** The contract text wrapped into pages of short lines; the delivery and breach clauses land on page 2. */
export function contractPages(): string[][] {
  const lines = wrap(CONTRACT_PARAGRAPHS)
  const pages: string[][] = []
  for (let i = 0; i < lines.length; i += LINES_PER_PAGE) pages.push(lines.slice(i, i + LINES_PER_PAGE))
  return pages
}

export const buildContractPdf = (): Buffer => buildPdf(contractPages())
export const buildScannedPdf = (): Buffer => buildPdf([[], []])
