import { contractFactsSchema, draftProposalSchema, type ContractFacts, type DraftProposal } from '../../src/lib/schema/index.js'

const clause = (quote: string, page: number | null) => ({ quote, page, fileIndex: 0 })

export const mockFacts: ContractFacts = {
  contractTitle: '《商业房买卖合同》',
  signedOn: '2026-06-15',
  parties: [
    { role: 'seller', label: '甲方', name: '钱淑芬', idNumber: '110101197001011234', address: '北京市东城区某某园5号楼102室', phone: '13300000000' },
    { role: 'buyer', label: '乙方', name: '赵云卿', idNumber: '120101197404280000', address: '天津市和平区某某路1号楼2631号', phone: '15200000000' },
  ],
  property: { address: '北京市丰台区某某路88号院3号楼一层012', area: '96.5平方米', certificateNo: '' },
  price: { total: 2750000, paymentTerms: '签约后三日内支付全部购房款', paidAmount: null },
  delivery: { clause: clause('第五条 1.交付时间：甲方应于过户当日交付房屋，交付时需结清物业费、水电费、燃气费等所有应付费用，并提供结算清单。', null), rule: '过户当日交付，结清费用并提供结算清单', deadline: '' },
  transfer: { clause: clause('第四条 过户：双方应于乙方付清全部购房款后十日内共同办理不动产转移登记手续。', null), rule: '付清房款后十日内办理过户', completedOn: '' },
  penalty: { clause: clause('第六条 违约责任：1.甲方违约：(1)逾期交付房屋或无法办理过户，按总房款的15%支付违约金，乙方有权解除合同，甲方返还定金或已收房款。', null), rate: 0.15, fixedAmount: null, trigger: '甲方逾期交付房屋或无法办理过户' },
  disputeResolution: { clause: clause('第八条 争议解决：因本合同引起的争议，由房屋所在地人民法院管辖。', null), agreedCourt: '房屋所在地人民法院', arbitration: false },
  otherClauses: [{ title: '税费承担', clause: clause('第七条 税费：过户产生的契税由乙方承担，其他税费按法律规定各自承担。', null) }],
  documents: [{ fileIndex: 0, kind: 'contract', title: '《商业房买卖合同》', date: '2026-06-15', amount: 2750000, summary: '钱淑芬与赵云卿签订的商业房买卖合同，总价2750000元，约定过户当日交付。' }],
  uncertainties: ['文本型 DOCX 无法确定页码，引用页码为 null。', '合同未记载已付金额，付款事实需以付款凭证为准。'],
}

export const mockProposal: DraftProposal = {
  caseTypeId: 'house-sale',
  cause: '房屋买卖合同纠纷',
  title: '赵云卿与钱淑芬房屋买卖合同纠纷案',
  principalAmount: 471300,
  claims: [
    { kind: 'deliver', text: '判令被告向原告交付位于北京市丰台区某某路88号院3号楼一层012的房屋；', amount: null, computation: { kind: 'none', base: null, rate: null, monthly: null, from: '', to: '' } },
    { kind: 'occupancy', text: '判令被告按照每月14700元的标准向原告支付房屋占用费，自2026年6月16日起计算至被告交付上述房屋之日，暂计至2026年10月15日的金额为58800元；', amount: 58800, computation: { kind: 'monthly', base: null, rate: null, monthly: 14700, from: '2026-06-16', to: '2026-10-15' } },
    { kind: 'penalty', text: '判令被告向原告支付违约金412500元；', amount: 412500, computation: { kind: 'rate', base: 2750000, rate: 0.15, monthly: null, from: '', to: '' } },
    { kind: 'costs', text: '判令被告承担本案的诉讼费用；', amount: null, computation: { kind: 'none', base: null, rate: null, monthly: null, from: '', to: '' } },
  ],
  factsParagraphs: [
    '2026年6月15日，原被告签订《商业房买卖合同》（以下简称《合同》），约定原告向被告购买位于北京市丰台区某某路88号院3号楼一层012的房屋（以下简称标的房屋），总价2750000元。《合同》第五条约定：“1.交付时间：甲方应于过户当日交付房屋，交付时需结清物业费、水电费、燃气费等所有应付费用，并提供结算清单。”',
    '《合同》签订后，原告依约支付了全部购房款并承担了过户产生的全部契税费。2026年6月16日双方完成房屋过户，但是被告至今未向原告交付房屋。',
    '经了解，标的房屋周边同面积商业房租金约14700元/月。',
    '另，《合同》第六条约定：“违约责任：1.甲方违约：(1)逾期交付房屋或无法办理过户，按总房款的15%支付违约金，乙方有权解除合同，甲方返还定金或已收房款。”据此，被告应向原告支付违约金2750000×15%=412500元。',
    '故为维护原告的合法权益，特依据《中华人民共和国民法典》等相关规定诉至贵院，望判如所请。',
  ],
  timeline: [
    { date: '2026-06-15', title: '签订《商业房买卖合同》', detail: '约定总价2750000元，过户当日交付房屋。' },
    { date: '2026-06-16', title: '完成房屋过户', detail: '原告付清全部购房款并承担契税，双方办理不动产转移登记。' },
    { date: '', title: '被告逾期未交付房屋', detail: '被告以租户未清退为由拒不交房。' },
  ],
  evidence: [
    { name: '《商业房买卖合同》', source: '原告持有', purpose: '证明双方买卖合同关系及交付、违约责任约定', fileIndex: 0 },
    { name: '购房款支付凭证', source: '原告持有 / 银行', purpose: '证明原告已付清全部购房款', fileIndex: null },
    { name: '不动产权证书', source: '不动产登记中心', purpose: '证明标的房屋已于2026年6月16日过户至原告名下', fileIndex: null },
    { name: '契税完税凭证', source: '税务机关', purpose: '证明原告承担了过户契税', fileIndex: null },
    { name: '周边同类房屋租金市场价证明', source: '中介机构 / 租赁平台', purpose: '证明房屋占用费的计算标准', fileIndex: null },
  ],
  statuteIds: ['mfd-509', 'mfd-577', 'mfd-585', 'mfd-598', 'mfd-601', 'mssf-24', 'bogus-999'],
  propertyRegion: { province: '北京市', city: '', district: '丰台区' },
  partyFills: [{ role: 'defendant', name: '钱淑芬', gender: '', birthDate: '', idNumber: '', address: '北京市东城区某某园5号楼102室', serviceAddress: '', phone: '' }],
  warnings: ['过户完成日期 2026年6月16日 来自当事人陈述，合同事实中无记载，需以不动产登记材料佐证。', '房屋占用费标准 14700 元/月来自当事人陈述，需提供租金市场价证据。'],
}

/** Dev-only canned outputs, selected by schema identity. */
export function mockOutput(schema: unknown): unknown {
  if (schema === contractFactsSchema) return contractFactsSchema.parse(mockFacts)
  if (schema === draftProposalSchema) return draftProposalSchema.parse(mockProposal)
  throw new Error('no mock for schema')
}
