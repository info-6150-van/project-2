import { describe, expect, it } from 'vitest'
import { pdfText } from './_lib/pdfText'
import { buildContractPdf, buildScannedPdf } from '../test/fixtures/contractPdf'
import { CONTRACT } from '../test/fixtures/housingSale'
import { findQuote } from '../src/lib/quotes'

describe('pdfText', () => {
  it('reads a PDF with a non-embedded CJK font page by page', async () => {
    const text = await pdfText(buildContractPdf())
    expect(text).not.toBeNull()
    expect(text?.paged).toBe(true)
    expect(text?.pages).toHaveLength(2)
    expect(text?.pages[0]).toContain('商业房买卖合同')
    expect(findQuote(CONTRACT.delivery, text!.pages)).toBe(2)
    expect(findQuote(CONTRACT.penalty, text!.pages)).toBe(2)
  })
  it('returns null for a PDF without a text layer', async () => {
    await expect(pdfText(buildScannedPdf())).resolves.toBeNull()
  })
  it('returns null for bytes that are not a PDF', async () => {
    await expect(pdfText(Buffer.from('not a pdf'))).resolves.toBeNull()
  })
})
