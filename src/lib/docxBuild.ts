import { AlignmentType, Document, Paragraph, TextRun } from 'docx'
import type { ComposedDoc } from './compose'

const FONT = { name: 'FangSong', eastAsia: '仿宋_GB2312' }
const TITLE_FONT = { name: 'SimSun', eastAsia: '方正小标宋简体' }
const body = (text: string, opts: { indent?: boolean; bold?: boolean; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; font?: typeof FONT; size?: number; after?: number } = {}) =>
  new Paragraph({
    alignment: opts.align ?? AlignmentType.JUSTIFIED,
    indent: opts.indent ? { firstLine: 640 } : undefined,
    spacing: { line: 560, lineRule: 'exact', after: opts.after ?? 0 },
    children: [new TextRun({ text, bold: opts.bold, size: opts.size ?? 32, font: opts.font ?? FONT })],
  })

export function buildDocx(doc: ComposedDoc): Document {
  const children: Paragraph[] = [
    body(doc.title, { align: AlignmentType.CENTER, bold: true, size: 44, font: TITLE_FONT, after: 400 }),
    ...doc.parties.map((p) => body(`${p.label}：${p.text}`)),
    ...(doc.cause ? [body(`案由：${doc.cause}`)] : []),
    body(''),
    body('诉讼请求：', { bold: true }),
    ...doc.claims.map((c, i) => body(`${i + 1}. ${c}`, { indent: true })),
    body(''),
    body('事实与理由：', { bold: true }),
    ...doc.facts.map((f) => body(f, { indent: true })),
  ]
  if (doc.evidence.length) { children.push(body(''), body('证据和证据来源：', { bold: true }), ...doc.evidence.map((e, i) => body(`${i + 1}. ${e}`, { indent: true }))) }
  if (doc.statutes.length) { children.push(body(''), body('法律依据：', { bold: true }), ...doc.statutes.map((s) => body(s, { indent: true }))) }
  children.push(body(''), body('此致'), body(doc.courtName), body(''), body(''), body(`起诉人（签名）：${doc.signer}`, { align: AlignmentType.RIGHT }), body(doc.date, { align: AlignmentType.RIGHT }), body(''), body('附：' + doc.attachments.join('；') + '。', { size: 28 }))
  return new Document({
    creator: 'Derun Legal AI',
    title: doc.title,
    styles: { default: { document: { run: { font: FONT, size: 32 } } } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 2098, bottom: 1985, left: 1588, right: 1474 } } }, children }],
  })
}
