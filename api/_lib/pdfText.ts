import { createRequire } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import type { FileText } from '../../src/lib/quotes.js'

const pdfjsRoot = path.dirname(createRequire(import.meta.url).resolve('pdfjs-dist/package.json'))

/**
 * Reads the text layer of a PDF page by page with pdf.js (pure JS, no worker, no canvas).
 * Returns null for a PDF without usable text (scans, photos) or one pdf.js cannot open.
 * The cmaps and standard fonts are needed for PDFs whose CJK fonts are not embedded;
 * vercel.json bundles them with the function (`includeFiles`).
 */
/**
 * pdf.js needs a DOMMatrix global when it loads, which Node lacks; it only uses it for canvas rendering,
 * which text extraction never does, so a minimal 2D affine matrix is enough and avoids a native canvas package.
 */
class AffineMatrix {
  a = 1; b = 0; c = 0; d = 1; e = 0; f = 0
  constructor(init?: number[] | AffineMatrix) {
    if (Array.isArray(init) && init.length >= 6) [this.a, this.b, this.c, this.d, this.e, this.f] = init
    else if (init instanceof AffineMatrix) Object.assign(this, init)
  }
  get isIdentity() { return this.a === 1 && this.b === 0 && this.c === 0 && this.d === 1 && this.e === 0 && this.f === 0 }
  multiply(o: AffineMatrix) { return new AffineMatrix([this.a * o.a + this.c * o.b, this.b * o.a + this.d * o.b, this.a * o.c + this.c * o.d, this.b * o.c + this.d * o.d, this.a * o.e + this.c * o.f + this.e, this.b * o.e + this.d * o.f + this.f]) }
  multiplySelf(o: AffineMatrix) { return Object.assign(this, this.multiply(o)) }
  translate(x = 0, y = 0) { return this.multiply(new AffineMatrix([1, 0, 0, 1, x, y])) }
  translateSelf(x = 0, y = 0) { return Object.assign(this, this.translate(x, y)) }
  scale(x = 1, y = x) { return this.multiply(new AffineMatrix([x, 0, 0, y, 0, 0])) }
  scaleSelf(x = 1, y = x) { return Object.assign(this, this.scale(x, y)) }
  inverse() { const det = this.a * this.d - this.b * this.c; return new AffineMatrix([this.d / det, -this.b / det, -this.c / det, this.a / det, (this.c * this.f - this.d * this.e) / det, (this.b * this.e - this.a * this.f) / det]) }
  invertSelf() { return Object.assign(this, this.inverse()) }
  transformPoint(p: { x: number; y: number }) { return { x: this.a * p.x + this.c * p.y + this.e, y: this.b * p.x + this.d * p.y + this.f } }
}

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs')
let pdfjs: Promise<PdfJs | null> | undefined
function loadPdfJs(): Promise<PdfJs | null> {
  return (pdfjs ??= (async () => {
    const g = globalThis as { DOMMatrix?: unknown }
    if (!g.DOMMatrix) g.DOMMatrix = AffineMatrix
    try { return await import('pdfjs-dist/legacy/build/pdf.mjs') } catch (e) { console.warn('pdf.js unavailable, PDF text layer disabled:', e instanceof Error ? e.message : e); return null }
  })())
}

export async function pdfText(bytes: Uint8Array): Promise<FileText | null> {
  const lib = await loadPdfJs()
  if (!lib) return null
  const { GlobalWorkerOptions, getDocument } = lib
  GlobalWorkerOptions.workerSrc ||= pathToFileURL(path.join(pdfjsRoot, 'legacy/build/pdf.worker.mjs')).href
  let doc
  try {
    doc = await getDocument({
      data: Uint8Array.from(bytes),
      cMapUrl: path.join(pdfjsRoot, 'cmaps/'),
      cMapPacked: true,
      standardFontDataUrl: path.join(pdfjsRoot, 'standard_fonts/'),
      useWorkerFetch: false,
      disableFontFace: true,
      verbosity: 0,
    }).promise
  } catch {
    return null
  }
  try {
    const pages: string[] = []
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i)
      try {
        const content = await page.getTextContent()
        let text = ''
        for (const item of content.items) if ('str' in item) { text += item.str; if (item.hasEOL) text += '\n' }
        pages.push(text)
      } catch {
        pages.push('')
      } finally {
        page.cleanup()
      }
    }
    return pages.some((p) => p.trim()) ? { pages, paged: true } : null
  } finally {
    await doc.destroy()
  }
}
