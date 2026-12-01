import { useAppStore } from '../store'
import { dict } from './dict'
import type { Bilingual, Lang } from '../types'

type PathValue<T, P extends string> = P extends `${infer K}.${infer R}`
  ? K extends keyof T ? PathValue<T[K], R> : never
  : P extends keyof T ? T[P] : never

type Paths<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string | readonly string[]
    ? `${Prefix}${K}`
    : T[K] extends object ? Paths<T[K], `${Prefix}${K}.`> : never
}[keyof T & string]

export type TKey = Paths<typeof dict.zh>

function lookup(lang: Lang, key: string): unknown {
  return key.split('.').reduce<unknown>((acc, k) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[k] : undefined), dict[lang])
}

export function translate<K extends TKey>(lang: Lang, key: K, vars?: Record<string, string | number>): PathValue<typeof dict.zh, K> {
  let v = lookup(lang, key)
  if (v === undefined) v = lookup('zh', key)
  if (typeof v === 'string' && vars) {
    for (const [name, val] of Object.entries(vars)) v = (v as string).replace(`{${name}}`, String(val))
  }
  return v as PathValue<typeof dict.zh, K>
}

export function pick(lang: Lang, b: Bilingual | undefined | null): string {
  if (!b) return ''
  return lang === 'zh' ? b.zh : b.en || b.zh
}

export function useT() {
  const lang = useAppStore((s) => s.lang)
  const t = <K extends TKey>(key: K, vars?: Record<string, string | number>) => translate(lang, key, vars)
  const b = (v: Bilingual | undefined | null) => pick(lang, v)
  const art = (s: { article: string; articleNo: number }) => (lang === 'zh' ? s.article : `Art. ${s.articleNo}`)
  return { t, b, lang, art }
}
