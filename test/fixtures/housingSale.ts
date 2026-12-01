/**
 * Shared fixtures for a fictional housing-sale dispute (商业房买卖合同纠纷).
 *
 * Everything here is made up: the people, the property and the ID numbers (which fail the
 * GB 11643 checksum on purpose, so they cannot belong to a real person).
 *
 * - CONTRACT_PARAGRAPHS is the text of the contract. The live golden test turns it into a DOCX
 *   and the unit-test facts below quote it verbatim.
 * - housingFacts() / housingProposal() return what the two model calls would produce for it.
 *   They are factories so one test cannot leak mutations into another.
 */
import { contractFactsSchema, draftProposalSchema, type ContractFacts, type DraftProposal } from '../../src/lib/schema'

export const SELLER = { name: '钱淑芬', idNumber: '110101197001011234' } as const
export const BUYER = { name: '赵云卿', idNumber: '110101198002022345' } as const
export const PROPERTY_ADDRESS = '北京市丰台区某某路88号院3号楼一层012'
/** Address of the seller (the defendant) that only the contract / description carries. */
export const SELLER_ADDRESS = '北京市西城区某某胡同6号'
export const TOTAL_PRICE = 2_750_000
export const PENALTY_RATE = 0.15
export const PENALTY_AMOUNT = 412_500 // 2,750,000 x 15%
export const MONTHLY_OCCUPANCY_FEE = 14_700
export const OCCUPANCY_FROM = '2026-06-16'
export const CUTOFF_DATE = '2026-10-15'
export const OCCUPANCY_AMOUNT = 58_800 // 14,700 x 4 whole months (2026-06-16 .. 2026-10-15)

export const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

export const CONTRACT = {
  title: '商业房买卖合同',
  seller: `甲方（出卖人）：${SELLER.name}，身份证号码：${SELLER.idNumber}`,
  buyer: `乙方（买受人）：${BUYER.name}，身份证号码：${BUYER.idNumber}`,
  signedOn: '签订日期：2026年6月15日',
  preamble: '甲乙双方经友好协商，就乙方购买甲方名下商业房屋事宜，依据《中华人民共和国民法典》等相关法律法规，订立本合同，以资共同遵守。',
  property: `第一条 标的房屋：甲方出售的房屋坐落于${PROPERTY_ADDRESS}（以下简称“标的房屋”），建筑面积96.5平方米，房屋用途为商业。`,
  price: '第二条 房屋价款：标的房屋总价款为人民币贰佰柒拾伍万元整（¥2,750,000）。',
  payment: '第三条 付款方式：乙方应于办理过户登记前一次性向甲方支付全部房款。',
  transfer: '第四条 过户登记：双方应于本合同签订后十日内共同到不动产登记机构办理标的房屋所有权转移登记手续，过户产生的税费按法律规定各自承担。',
  delivery: '第五条 交付时间：甲方应于过户当日交付房屋，交付时需结清物业费、水电费、燃气费等所有应付费用，并提供结算清单。',
  penalty: '第六条 违约责任：1.甲方违约：(1)逾期交付房屋或无法办理过户，按总房款的15%支付违约金，乙方有权解除合同，甲方返还定金或已收房款。',
  dispute: '第七条 争议解决：因本合同引起的争议，双方应协商解决；协商不成的，任何一方均可向有管辖权的人民法院提起诉讼。',
  effect: '第八条 生效：本合同自双方签字之日起生效，一式两份，甲乙双方各执一份，具有同等法律效力。',
  signatures: `甲方（签字）：${SELLER.name}　　　　乙方（签字）：${BUYER.name}`,
  signedDate: '2026年6月15日',
} as const

/** Contract text in reading order, one entry per paragraph (title first). */
export const CONTRACT_PARAGRAPHS: string[] = [
  CONTRACT.title, CONTRACT.seller, CONTRACT.buyer, CONTRACT.signedOn, CONTRACT.preamble,
  CONTRACT.property, CONTRACT.price, CONTRACT.payment, CONTRACT.transfer, CONTRACT.delivery,
  CONTRACT.penalty, CONTRACT.dispute, CONTRACT.effect, CONTRACT.signatures, CONTRACT.signedDate,
]

/** A bank transfer slip for the full price, the second file of the multi-document golden run. */
export const VOUCHER_PARAGRAPHS: string[] = [
  '银行转账回单',
  `付款人：${BUYER.name}　付款账号：6222 **** **** 1234`,
  `收款人：${SELLER.name}　收款账号：6228 **** **** 5678`,
  `转账金额：人民币2,750,000.00元（贰佰柒拾伍万元整）`,
  '交易日期：2026年6月16日',
  `用途：${PROPERTY_ADDRESS}购房款`,
]
export const VOUCHER_DATE = '2026-06-16'

/** Plain-language account the agent would type in (also the golden test's description). */
export const DESCRIPTION =
  `${BUYER.name}（买方）于2026年6月15日与${SELLER.name}（卖方）签订《商业房买卖合同》，购买${PROPERTY_ADDRESS}的商业房，总价275万元。` +
  `${BUYER.name}已经付清全部房款，2026年6月16日房屋已过户到${BUYER.name}名下。但${SELLER.name}至今没有交房，理由是房屋里的租户还没有清退，${BUYER.name}多次催告都没有结果。` +
  `${BUYER.name}希望起诉要求${SELLER.name}交付房屋，并按周边同类商业房租金大约每月14700元的标准支付房屋占用费（从2026年6月16日起算），同时按合同约定支付总房款15%的违约金。`

const clause = (quote: string) => ({ quote, page: null, fileIndex: 0 })
const noComputation = { kind: 'none', base: null, rate: null, monthly: null, from: '', to: '' }

export function housingFacts(): ContractFacts {
  return contractFactsSchema.parse({
    contractTitle: `《${CONTRACT.title}》`,
    signedOn: '2026-06-15',
    parties: [
      { role: 'seller', label: '甲方', name: SELLER.name, idNumber: SELLER.idNumber, address: '', phone: '' },
      { role: 'buyer', label: '乙方', name: BUYER.name, idNumber: BUYER.idNumber, address: '', phone: '' },
    ],
    property: { address: PROPERTY_ADDRESS, area: '96.5平方米', certificateNo: '' },
    price: { total: TOTAL_PRICE, paymentTerms: '办理过户登记前一次性支付全部房款', paidAmount: null },
    delivery: { clause: clause(CONTRACT.delivery), rule: '过户当日交付房屋，结清各项费用并提供结算清单', deadline: '' },
    transfer: { clause: clause(CONTRACT.transfer), rule: '签订后十日内共同办理过户登记', completedOn: '' },
    penalty: { clause: clause(CONTRACT.penalty), rate: PENALTY_RATE, fixedAmount: null, trigger: '甲方逾期交付房屋或无法办理过户' },
    disputeResolution: { clause: clause(CONTRACT.dispute), agreedCourt: '', arbitration: false },
    otherClauses: [{ title: '付款方式', clause: clause(CONTRACT.payment) }],
    documents: [{ fileIndex: 0, kind: 'contract', title: `《${CONTRACT.title}》`, date: '2026-06-15', amount: TOTAL_PRICE, summary: '双方签订的商业房买卖合同，约定总价与过户当日交付。' }],
    uncertainties: ['文本型 DOCX 无法确定页码，引用页码为 null。'],
  })
}

export function housingProposal(): DraftProposal {
  return draftProposalSchema.parse({
    caseTypeId: 'house-sale',
    cause: '房屋买卖合同纠纷',
    title: `${BUYER.name}与${SELLER.name}房屋买卖合同纠纷案`,
    principalAmount: OCCUPANCY_AMOUNT + PENALTY_AMOUNT,
    claims: [
      { kind: 'deliver', text: `判令被告向原告交付位于${PROPERTY_ADDRESS}的房屋；`, amount: null, computation: noComputation },
      {
        kind: 'occupancy',
        text: `判令被告按照每月${MONTHLY_OCCUPANCY_FEE}元的标准向原告支付房屋占用费，自2026年6月16日起计算至被告交付上述房屋之日，暂计至2026年10月15日的金额为${OCCUPANCY_AMOUNT}元；`,
        amount: OCCUPANCY_AMOUNT,
        computation: { kind: 'monthly', base: null, rate: null, monthly: MONTHLY_OCCUPANCY_FEE, from: OCCUPANCY_FROM, to: CUTOFF_DATE },
      },
      {
        kind: 'penalty',
        text: `判令被告向原告支付违约金${PENALTY_AMOUNT}元；`,
        amount: PENALTY_AMOUNT,
        computation: { kind: 'rate', base: TOTAL_PRICE, rate: PENALTY_RATE, monthly: null, from: '', to: '' },
      },
      { kind: 'costs', text: '判令被告承担本案的诉讼费用；', amount: null, computation: noComputation },
    ],
    factsParagraphs: [
      `2026年6月15日，原告与被告签订《${CONTRACT.title}》（以下简称《合同》），约定原告向被告购买位于${PROPERTY_ADDRESS}的房屋（以下简称标的房屋），总价${TOTAL_PRICE}元。《合同》第五条约定：“交付时间：甲方应于过户当日交付房屋，交付时需结清物业费、水电费、燃气费等所有应付费用，并提供结算清单。”`,
      `《合同》签订后，原告依约支付了全部购房款，2026年6月16日标的房屋过户至原告名下，但被告至今未向原告交付房屋，称房屋内租户尚未清退。经了解，标的房屋周边同类商业房租金约为${MONTHLY_OCCUPANCY_FEE}元/月。`,
      `另，《合同》第六条约定：“违约责任：1.甲方违约：(1)逾期交付房屋或无法办理过户，按总房款的15%支付违约金，乙方有权解除合同，甲方返还定金或已收房款。”据此，被告应向原告支付违约金${TOTAL_PRICE}×15%=${PENALTY_AMOUNT}元。故为维护原告的合法权益，特依据《中华人民共和国民法典》等相关规定诉至贵院，望判如所请。`,
    ],
    timeline: [
      { date: '2026-06-15', title: `签订《${CONTRACT.title}》`, detail: `约定总价款${TOTAL_PRICE}元，甲方应于过户当日交付房屋。` },
      { date: '2026-06-16', title: '完成房屋过户', detail: '原告付清全部房款，标的房屋过户至原告名下。' },
      { date: '', title: '被告逾期未交付房屋', detail: '被告称租户尚未清退，经原告多次催告仍未交付。' },
    ],
    evidence: [
      { name: `《${CONTRACT.title}》`, source: '原告持有', purpose: '证明双方买卖合同关系及交付、违约责任的约定', fileIndex: 0 },
      { name: '购房款支付凭证', source: '', purpose: '证明原告已付清全部购房款', fileIndex: 1 },
      { name: '不动产权证书', source: '不动产登记机构', purpose: '证明标的房屋已于2026年6月16日过户至原告名下', fileIndex: null },
    ],
    statuteIds: ['mfd-509', 'mfd-577', 'mfd-585', 'mfd-601', 'bogus-1'],
    propertyRegion: { province: '北京市', city: '', district: '丰台区' },
    partyFills: [
      { role: 'defendant', name: SELLER.name, gender: '', birthDate: '', idNumber: '', address: SELLER_ADDRESS, serviceAddress: '', phone: '' },
    ],
    warnings: ['x'],
  })
}
