import { useMemo, useState } from 'react'
import { useT } from '../../i18n'
import { PageHeader, Field, Input, Select, Toggle, Button, Callout } from '../../components/ui'
import { acceptanceFee, divorceFee, laborFee, nonPropertyFee, preservationFee, executionFee, fmtMoney, type FeeBracket } from '../../lib/calc'

type CaseKind = 'property' | 'divorce' | 'labor' | 'other'

function ResultCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-5">
      <div className="text-[12.5px] text-ink-500">{label}</div>
      <div className="mt-1 font-display text-3xl font-semibold tabular-nums text-ink-900">¥{value}</div>
    </div>
  )
}

export default function FeeCalc() {
  const { t, b } = useT()
  const [caseKind, setCaseKind] = useState<CaseKind>('property')
  const [amount, setAmount] = useState(300000)
  const [simplified, setSimplified] = useState(false)
  const [preservationAmt, setPreservationAmt] = useState(0)
  const [executionAmt, setExecutionAmt] = useState(0)

  const { mainFee, breakdown } = useMemo<{ mainFee: number; breakdown: FeeBracket[] }>(() => {
    if (caseKind === 'property') {
      const r = acceptanceFee(amount, simplified)
      return { mainFee: r.total, breakdown: r.breakdown }
    }
    const raw = caseKind === 'divorce' ? divorceFee(amount) : caseKind === 'labor' ? laborFee() : nonPropertyFee()
    return { mainFee: simplified ? Math.round(raw / 2) : raw, breakdown: [] }
  }, [caseKind, amount, simplified])

  const preservationFeeVal = preservationAmt > 0 ? preservationFee(preservationAmt) : 0
  const executionFeeVal = executionAmt > 0 ? executionFee(executionAmt) : 0
  const total = mainFee + preservationFeeVal + executionFeeVal

  return (
    <div>
      <PageHeader eyebrow={t('nav.tools')} title={t('tools.fee')} desc={t('tools.feeDesc')} />
      <div className="container-x grid gap-6 py-8 sm:py-12 lg:grid-cols-[420px_1fr]">
        <div className="h-fit space-y-5 card p-5 sm:p-6 lg:sticky lg:top-20">
          <Field label={t('tools.caseType')}>
            <Select value={caseKind} onChange={(e) => setCaseKind(e.target.value as CaseKind)}>
              <option value="property">{t('tools.propertyCase')}</option>
              <option value="divorce">{t('tools.divorceCase')}</option>
              <option value="labor">{t('tools.laborCase')}</option>
              <option value="other">{t('tools.otherCase')}</option>
            </Select>
          </Field>
          <Field label={t('tools.amount')}>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400">¥</span>
              <Input className="pl-8" type="number" inputMode="decimal" min={0} value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} />
            </div>
          </Field>
          <Toggle checked={simplified} onChange={setSimplified} label={t('tools.simplified')} />
          <Field label={t('tools.preservation')}>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400">¥</span>
              <Input className="pl-8" type="number" inputMode="decimal" min={0} value={preservationAmt} onChange={(e) => setPreservationAmt(Number(e.target.value) || 0)} />
            </div>
          </Field>
          <Field label={b({ zh: '申请执行金额', en: 'Enforcement amount' })}>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400">¥</span>
              <Input className="pl-8" type="number" inputMode="decimal" min={0} value={executionAmt} onChange={(e) => setExecutionAmt(Number(e.target.value) || 0)} />
            </div>
          </Field>
          <Button type="button" className="w-full">{t('tools.calc')}</Button>
        </div>

        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <ResultCard label={t('tools.acceptanceFee')} value={fmtMoney(mainFee)} />
            <ResultCard label={t('tools.preservationFee')} value={fmtMoney(preservationFeeVal)} />
            <ResultCard label={t('tools.executionFee')} value={fmtMoney(executionFeeVal)} />
          </div>
          <div className="card flex items-baseline justify-between p-6">
            <span className="text-[13px] font-medium text-ink-500">{t('common.total')}</span>
            <span className="font-display text-4xl font-semibold tabular-nums text-ink-900">¥{fmtMoney(total)}</span>
          </div>
          {caseKind === 'property' && breakdown.length > 0 && (
            <div className="card overflow-hidden">
              <div className="border-b hairline px-5 py-3 text-[13px] font-semibold">{t('tools.breakdown')}</div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[420px] text-[13.5px]">
                  <thead>
                    <tr className="text-left text-[11px] uppercase tracking-wider text-ink-400">
                      <th className="px-5 py-2.5">{t('tools.bracket')}</th>
                      <th className="px-5 py-2.5">{t('tools.rate')}</th>
                      <th className="px-5 py-2.5 text-right">{t('tools.feeOf')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y hairline">
                    {breakdown.map((row, i) => (
                      <tr key={i}>
                        <td className="px-5 py-2.5 tabular-nums">¥{fmtMoney(row.from)}–¥{fmtMoney(row.to)}</td>
                        <td className="px-5 py-2.5">{row.rate > 0 ? `${(row.rate * 100).toFixed(1)}%` : b({ zh: '固定', en: 'Flat' })}</td>
                        <td className="px-5 py-2.5 text-right tabular-nums">¥{fmtMoney(row.fee)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <Callout>
            {b({ zh: '依据《诉讼费用交纳办法》第十三条、第十四条；简易程序减半收取（第十六条）。', en: 'Per Articles 13, 14 and 16 of the Measures on the Payment of Litigation Costs; halved under summary procedure.' })}
          </Callout>
        </div>
      </div>
    </div>
  )
}
