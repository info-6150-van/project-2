import { describe, expect, it } from 'vitest'
import { caseTypes } from '../data/caseTypes'
import { courts } from '../data/courts'
import { newDraft, newParty } from '../store'
import type { CaseType, Draft } from '../types'
import { composeDocument, docToText, partyLine } from './compose'

function houseSale(): CaseType {
  const found = caseTypes.find((c) => c.id === 'house-sale')
  if (!found) throw new Error('case type house-sale not found')
  return found
}

/** A house-sale draft with both parties typed in, each with a 送达地址. */
function draftWith(over: Partial<Draft> = {}): Draft {
  return {
    ...newDraft('house-sale'),
    parties: [
      { ...newParty('plaintiff'), name: '赵云卿', address: '北京市朝阳区某某路1号', serviceAddress: '北京市朝阳区某某路2号' },
      { ...newParty('defendant'), name: '钱淑芬', address: '北京市西城区某某胡同6号', serviceAddress: '北京市西城区某某胡同7号' },
    ],
    ...over,
  }
}

describe('partyLine', () => {
  it('writes a natural person in the standard order, with 送达地址 right after the residence', () => {
    const line = partyLine({
      ...newParty('plaintiff'),
      name: '赵云卿',
      birthDate: '1980-02-02',
      address: '北京市朝阳区某某路1号',
      serviceAddress: '北京市朝阳区某某路2号',
      idNumber: '110101198002022345',
      phone: '13800000000',
    })
    expect(line).toBe('赵云卿，＿，1980年2月2日出生，＿族，住北京市朝阳区某某路1号，送达地址北京市朝阳区某某路2号，公民身份号码110101198002022345，联系电话13800000000。')
  })

  it('contains 送达地址 for a natural person with a service address', () => {
    expect(partyLine({ ...newParty('defendant'), name: '钱淑芬', serviceAddress: '北京市西城区某某胡同7号' })).toContain('送达地址北京市西城区某某胡同7号')
  })

  it('omits 送达地址 when there is none', () => {
    expect(partyLine({ ...newParty('defendant'), name: '钱淑芬', address: '北京市西城区某某胡同6号' })).not.toContain('送达地址')
  })

  it('leaves blanks for a party with nothing filled in', () => {
    expect(partyLine(newParty('defendant'))).toBe('＿＿＿，＿，＿族，住＿＿＿＿。')
    expect(partyLine({ ...newParty('defendant'), name: '钱淑芬', gender: '女', ethnicity: '汉族', address: '北京市西城区某某胡同6号' })).toBe('钱淑芬，女，汉族，住北京市西城区某某胡同6号。')
  })

  it('writes a legal person with credit code, 送达地址 and legal representative', () => {
    const line = partyLine({
      ...newParty('defendant', 'legal'),
      name: '某某商业管理有限公司',
      address: '北京市丰台区某某路9号',
      creditCode: '91110000000000000X',
      serviceAddress: '北京市丰台区某某路10号',
      legalRep: '孙某某',
      position: '执行董事',
      phone: '010-00000000',
    })
    expect(line).toBe('某某商业管理有限公司，住所地北京市丰台区某某路9号，统一社会信用代码91110000000000000X，送达地址北京市丰台区某某路10号。法定代表人：孙某某，职务：执行董事。联系电话：010-00000000。')
  })
})

describe('composeDocument', () => {
  it('takes the cause from the draft when it has one', () => {
    const doc = composeDocument(draftWith({ cause: '商品房销售合同纠纷' }), houseSale(), undefined, [])
    expect(doc.cause).toBe('商品房销售合同纠纷')
  })

  it('falls back to the case type cause when draft.cause is empty or missing', () => {
    const expected = houseSale().cause.zh
    expect(expected).toBe('房屋买卖合同纠纷')
    expect(composeDocument(draftWith({ cause: '' }), houseSale(), undefined, []).cause).toBe(expected)
    expect(composeDocument(draftWith({ cause: undefined }), houseSale(), undefined, []).cause).toBe(expected)
  })

  it('has an empty cause with neither a draft cause nor a case type', () => {
    expect(composeDocument(draftWith({ cause: '' }), undefined, undefined, []).cause).toBe('')
  })

  it('labels the parties and carries their 送达地址 into the party text', () => {
    const doc = composeDocument(draftWith(), houseSale(), undefined, [])
    expect(doc.parties.map((p) => p.label)).toEqual(['原告', '被告'])
    expect(doc.parties.every((p) => p.text.includes('送达地址'))).toBe(true)
  })

  it('uses the draft claims and facts when present, and splits facts on blank lines', () => {
    const doc = composeDocument(draftWith({ claims: ['判令被告交付房屋；'], facts: '第一段。\n\n第二段。' }), houseSale(), undefined, [])
    expect(doc.claims).toEqual(['判令被告交付房屋；'])
    expect(doc.facts).toEqual(['第一段。', '第二段。'])
  })

  it('falls back to the case type default claims, with the placeholders filled', () => {
    const doc = composeDocument(draftWith({ amount: 471_300 }), houseSale(), undefined, [])
    expect(doc.claims).toHaveLength(houseSale().defaultClaims.length)
    expect(doc.claims.some((c) => c.includes('{'))).toBe(false)
    expect(doc.claims.some((c) => c.includes('471,300'))).toBe(true)
  })

  it('names the court, or leaves a blank without one', () => {
    const fengtai = courts.find((c) => c.name.zh === '北京市丰台区人民法院')
    expect(fengtai).toBeDefined()
    expect(composeDocument(draftWith(), houseSale(), fengtai, []).courtName).toBe('北京市丰台区人民法院')
    expect(composeDocument(draftWith(), houseSale(), undefined, []).courtName).toBe('＿＿＿＿人民法院')
  })
})

describe('docToText', () => {
  it('prints the 案由 line after the parties and before the 诉讼请求 header', () => {
    const text = docToText(composeDocument(draftWith({ cause: '房屋买卖合同纠纷' }), houseSale(), undefined, []))
    const causeAt = text.indexOf('案由：房屋买卖合同纠纷')
    const claimsAt = text.indexOf('诉讼请求：')
    expect(causeAt).toBeGreaterThan(-1)
    expect(text.indexOf('原告：')).toBeLessThan(causeAt)
    expect(claimsAt).toBeGreaterThan(causeAt)
  })

  it('prints the case type cause when the draft has none', () => {
    const text = docToText(composeDocument(draftWith({ cause: '' }), houseSale(), undefined, []))
    expect(text).toContain('案由：房屋买卖合同纠纷')
  })

  it('prefers the draft cause over the case type cause', () => {
    const text = docToText(composeDocument(draftWith({ cause: '商品房销售合同纠纷' }), houseSale(), undefined, []))
    expect(text).toContain('案由：商品房销售合同纠纷')
    expect(text).not.toContain('案由：房屋买卖合同纠纷')
  })

  it('omits the 案由 line when there is no cause at all', () => {
    const text = docToText(composeDocument(draftWith({ cause: '' }), undefined, undefined, []))
    expect(text).not.toContain('案由')
    expect(text).toContain('诉讼请求：')
  })

  it('shows each party with its 送达地址', () => {
    const text = docToText(composeDocument(draftWith(), houseSale(), undefined, []))
    expect(text).toContain('原告：赵云卿，＿，＿族，住北京市朝阳区某某路1号，送达地址北京市朝阳区某某路2号。')
    expect(text).toContain('被告：钱淑芬，＿，＿族，住北京市西城区某某胡同6号，送达地址北京市西城区某某胡同7号。')
  })
})
