import { AlignmentType, Document, Packer, Paragraph, TextRun } from 'docx'
import { CONTRACT, CONTRACT_PARAGRAPHS, VOUCHER_PARAGRAPHS } from './housingSale'

const FONT = { name: 'SimSun', eastAsia: '宋体' }

/** Paragraphs as an in-memory DOCX: first paragraph centred as the title, one paragraph per entry. */
export async function buildDocx(paragraphs: readonly string[], title: string): Promise<Buffer> {
  const children = paragraphs.map((text, i) => {
    const isTitle = i === 0
    return new Paragraph({
      alignment: isTitle ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { after: isTitle ? 360 : 160, line: 360 },
      children: [new TextRun({ text, bold: isTitle, size: isTitle ? 36 : 24, font: FONT })],
    })
  })
  return Packer.toBuffer(new Document({ creator: 'derun-legal golden fixture', title, sections: [{ children }] }))
}

/** The fictional 商业房买卖合同. */
export const buildContractDocx = (): Promise<Buffer> => buildDocx(CONTRACT_PARAGRAPHS, CONTRACT.title)
/** The transfer slip for the full price. */
export const buildVoucherDocx = (): Promise<Buffer> => buildDocx(VOUCHER_PARAGRAPHS, VOUCHER_PARAGRAPHS[0])
