import { describe, expect, it } from 'vitest'
import { CONTRACT, housingFacts } from '../../test/fixtures/housingSale'
import { contractPages } from '../../test/fixtures/contractPdf'
import { checkQuotes, clauseLabel, clauseRefs, findQuote, normalizeText, type FileTexts } from './quotes'

const pdfPages = () => contractPages().map((lines) => lines.join('\n'))

describe('normalizeText', () => {
  it('drops whitespace and folds width and case', () => {
    expect(normalizeText(' 第五条\n 交付 时间：ＡＢ１２（１）　x ')).toBe('第五条交付时间:ab12(1)x')
  })
  it('maps Chinese punctuation onto ASCII', () => {
    expect(normalizeText('“甲方”，应。于；过户、当日')).toBe('"甲方",应.于;过户,当日')
  })
})

describe('findQuote', () => {
  const pages = pdfPages()
  it('finds a clause and reports the page it starts on', () => {
    expect(findQuote(CONTRACT.property, pages)).toBe(1)
    expect(findQuote(CONTRACT.delivery, pages)).toBe(2)
    expect(findQuote(CONTRACT.penalty, pages)).toBe(2)
  })
  it('ignores line breaks and spaces the text layer inserts', () => {
    expect(findQuote(CONTRACT.delivery.replace('交付房屋', '交付 房屋'), pages)).toBe(2)
  })
  it('tolerates punctuation width changes made by the model', () => {
    expect(findQuote(CONTRACT.penalty.replace('(1)', '（1）').replace('，', ', '), pages)).toBe(2)
  })
  it('falls back to a letters-and-digits comparison when punctuation itself differs', () => {
    expect(findQuote(CONTRACT.penalty.replace('1.甲方违约：(1)', '1、甲方违约 (一)').replace('(一)', '(1)'), pages)).toBe(2)
  })
  it('rejects a quote that is not in the text, or is too short to mean anything', () => {
    expect(findQuote('第五条 交付时间：甲方应于签约当日交付房屋', pages)).toBeNull()
    expect(findQuote('第五条', pages)).toBeNull()
    expect(findQuote(CONTRACT.delivery, [])).toBeNull()
  })
})

describe('checkQuotes', () => {
  it('verifies every clause of the housing-sale facts against the PDF text and fills in the pages', () => {
    const { facts, checks } = checkQuotes(housingFacts(), [{ pages: pdfPages(), paged: true }])
    expect(checks.map((c) => c.path)).toEqual(['delivery', 'transfer', 'penalty', 'disputeResolution', 'otherClauses.0'])
    expect(checks.every((c) => c.status === 'verified')).toBe(true)
    expect(facts.delivery.clause?.page).toBe(2)
    expect(facts.transfer.clause?.page).toBe(1)
    expect(facts.otherClauses[0].clause.page).toBe(1)
    expect(checks.find((c) => c.path === 'delivery')?.page).toBe(2)
  })
  it('keeps page null for an unpaged file (DOCX) and leaves the input untouched', () => {
    const input = housingFacts()
    const { facts, checks } = checkQuotes(input, [{ pages: [pdfPages().join('\n')], paged: false }])
    expect(checks.every((c) => c.status === 'verified' && c.page === null)).toBe(true)
    expect(facts.delivery.clause?.page).toBeNull()
    expect(input).toEqual(housingFacts())
  })
  it('flags a quote that is not in the text and one whose file has no text layer', () => {
    const input = housingFacts()
    input.delivery.clause!.quote = '第五条 交付时间：甲方应于签约当日交付房屋。'
    input.penalty.clause!.fileIndex = 1
    const texts: FileTexts = [{ pages: pdfPages(), paged: true }, null]
    const { checks } = checkQuotes(input, texts)
    const by = Object.fromEntries(checks.map((c) => [c.path, c.status]))
    expect(by).toEqual({ delivery: 'unverified', transfer: 'verified', penalty: 'noText', disputeResolution: 'verified', 'otherClauses.0': 'verified' })
  })
  it('treats a file index the upload never had as unverified', () => {
    const input = housingFacts()
    input.transfer.clause!.fileIndex = 7
    const { checks } = checkQuotes(input, [{ pages: pdfPages(), paged: true }])
    expect(checks.find((c) => c.path === 'transfer')?.status).toBe('unverified')
  })
  it('skips clauses the model left empty', () => {
    const input = housingFacts()
    input.disputeResolution.clause = null
    input.otherClauses = []
    expect(clauseRefs(input).map((r) => r.path)).toEqual(['delivery', 'transfer', 'penalty'])
  })
})

describe('clauseLabel', () => {
  it('names fixed clauses in Chinese and other clauses by their title', () => {
    const facts = housingFacts()
    expect(clauseLabel('delivery', facts)).toBe('交付条款')
    expect(clauseLabel('otherClauses.0', facts)).toBe('付款方式')
    expect(clauseLabel('otherClauses.9', facts)).toBe('otherClauses.9')
  })
})

describe('findQuote keeps punctuation that sits between digits', () => {
  const pages = ['第六条 违约责任：逾期交付房屋的，按总房款的15%支付违约金，总价2,750,000元。']
  it('does not verify 1.5% against 15%', () => {
    expect(findQuote('按总房款的1.5%支付违约金', pages)).toBeNull()
  })
  it('still verifies the real wording and tolerates thousands separators written differently', () => {
    expect(findQuote('按总房款的15%支付违约金', pages)).toBe(1)
    expect(findQuote('总价2,750,000元', pages)).toBe(1)
  })
})
