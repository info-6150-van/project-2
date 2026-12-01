import type { ClauseRef, ContractFacts } from './schema'

/**
 * Quote verification: every clause the model quotes is looked up in the text layer of the file it
 * cites. A quote that is found is `verified` (and, for a paged file, its page is corrected to where
 * it was found); one that is not is `unverified`; a quote from a file without a text layer (photo,
 * scanned PDF) is `noText`. `edited` is set by the review page once the lawyer changes the quote.
 */
export type QuoteStatus = 'verified' | 'unverified' | 'noText' | 'edited'
export interface QuoteCheck { path: string; status: QuoteStatus; page: number | null }

/** Text layer of one uploaded file. `paged` is false for formats without page breaks (DOCX). */
export interface FileText { pages: string[]; paged: boolean }
/** One entry per uploaded file, in upload order; null when the file has no text layer. */
export type FileTexts = (FileText | null)[]

const PUNCT: Record<string, string> = {
  '。': '.', '、': ',', '“': '"', '”': '"', '‘': "'", '’': "'", '「': '"', '」': '"', '『': '"', '』': '"',
  '—': '-', '–': '-', '―': '-', '·': '.', '•': '.', '…': '...',
}
const MIN_QUOTE_CHARS = 6

/** Folds width, case, whitespace and the usual Chinese/ASCII punctuation pairs so a PDF text layer and a typed quote compare equal. */
export function normalizeText(text: string): string {
  let out = ''
  for (const ch of text.normalize('NFKC')) {
    if (/[\s​-‍﻿]/u.test(ch)) continue
    out += PUNCT[ch] ?? ch.toLowerCase()
  }
  return out
}

/** Letters and digits only: the fallback when punctuation differs (e.g. “(1)” versus “（一）” style edits by the model). */
/** Keeps a punctuation mark only when digits sit on both sides of it (1.5, 2,750), so decimals survive while list numbering such as “1.” or “(1)” does not. */
const lettersOnly = (text: string): string => normalizeText(text).replace(/(?<!\p{N})[^\p{L}\p{N}]|[^\p{L}\p{N}](?!\p{N})/gu, '')

function locate(quote: string, pages: string[], fold: (s: string) => string): number | null {
  const needle = fold(quote)
  if (needle.length < MIN_QUOTE_CHARS) return null
  const starts: number[] = []
  let hay = ''
  for (const page of pages) { starts.push(hay.length); hay += fold(page) + '\n' }
  const at = hay.indexOf(needle)
  if (at < 0) return null
  let page = 0
  while (page + 1 < starts.length && starts[page + 1] <= at) page++
  return page + 1
}

/** Finds a quote in a file's pages; returns the 1-based page where it starts, or null when it is not there. */
export function findQuote(quote: string, pages: string[]): number | null {
  return locate(quote, pages, normalizeText) ?? locate(quote, pages, lettersOnly)
}

/** Every clause reference in the facts, with the path the review page and warnings use to name it. */
export function clauseRefs(facts: ContractFacts): { path: string; clause: ClauseRef }[] {
  const out: { path: string; clause: ClauseRef }[] = []
  for (const key of ['delivery', 'transfer', 'penalty', 'disputeResolution'] as const) {
    const clause = facts[key].clause
    if (clause) out.push({ path: key, clause })
  }
  facts.otherClauses.forEach((c, i) => out.push({ path: `otherClauses.${i}`, clause: c.clause }))
  return out
}

export function setClausePage(facts: ContractFacts, path: string, page: number | null): void {
  const m = /^otherClauses\.(\d+)$/.exec(path)
  const clause = m ? facts.otherClauses[Number(m[1])]?.clause : facts[path as 'delivery' | 'transfer' | 'penalty' | 'disputeResolution'].clause
  if (clause) clause.page = page
}

/** Checks every quoted clause against the file texts. Returns a copy of the facts with pages corrected where a quote was found in a paged file. */
export function checkQuotes(facts: ContractFacts, texts: FileTexts): { facts: ContractFacts; checks: QuoteCheck[] } {
  const next = structuredClone(facts)
  const checks: QuoteCheck[] = []
  for (const { path, clause } of clauseRefs(next)) {
    const source = clause.fileIndex >= 0 && clause.fileIndex < texts.length ? texts[clause.fileIndex] : undefined
    if (source === null) { checks.push({ path, status: 'noText', page: clause.page }); continue }
    const page = source ? findQuote(clause.quote, source.pages) : null
    if (page === null) { checks.push({ path, status: 'unverified', page: clause.page }); continue }
    if (source?.paged) setClausePage(next, path, page)
    checks.push({ path, status: 'verified', page: source?.paged ? page : clause.page })
  }
  return { facts: next, checks }
}

const CLAUSE_LABEL: Record<string, string> = { delivery: '交付条款', transfer: '过户条款', penalty: '违约责任条款', disputeResolution: '争议解决条款' }

/** Chinese label of a clause path, for warnings. */
export function clauseLabel(path: string, facts: ContractFacts): string {
  const m = /^otherClauses\.(\d+)$/.exec(path)
  if (m) return facts.otherClauses[Number(m[1])]?.title ?? path
  return CLAUSE_LABEL[path] ?? path
}
