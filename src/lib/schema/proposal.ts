import { z } from 'zod'

export const claimKindSchema = z.enum(['deliver', 'money', 'penalty', 'occupancy', 'interest', 'costs', 'other'])

export const computationSchema = z.object({
  kind: z.enum(['none', 'rate', 'monthly']).describe('none：无需计算；rate：base × rate；monthly：monthly × 整月数'),
  base: z.number().nullable().describe('rate 计算的基数，单位元'),
  rate: z.number().nullable().describe('比例，如 0.15'),
  monthly: z.number().nullable().describe('每月金额，单位元'),
  from: z.string().describe('起算日 YYYY-MM-DD'),
  to: z.string().describe('暂计至 YYYY-MM-DD'),
})

export const proposalClaimSchema = z.object({
  kind: claimKindSchema,
  text: z.string().describe('诉讼请求正文，以“判令被告”起，以“；”结尾'),
  amount: z.number().nullable().describe('金钱请求的金额，单位元；非金钱请求为 null'),
  computation: computationSchema,
})

export const proposalPartySchema = z.object({
  role: z.enum(['plaintiff', 'defendant']),
  name: z.string(),
  gender: z.enum(['男', '女', '']),
  birthDate: z.string().describe('YYYY-MM-DD'),
  idNumber: z.string(),
  address: z.string().describe('住所地'),
  serviceAddress: z.string().describe('送达地址'),
  phone: z.string(),
})

export const draftProposalSchema = z.object({
  caseTypeId: z.string().describe('案由类型 id，必须取自系统提供的列表'),
  cause: z.string().describe('案由名称，如“房屋买卖合同纠纷”'),
  title: z.string().describe('案件名称，如“程宏与姚美荣房屋买卖合同纠纷案”'),
  principalAmount: z.number().describe('诉讼标的额，单位元：各项金钱请求之和'),
  claims: z.array(proposalClaimSchema),
  factsParagraphs: z.array(z.string()).describe('事实与理由，按段落拆分，不含“事实与理由：”标题'),
  timeline: z.array(z.object({ date: z.string().describe('YYYY-MM-DD，不明时为空字符串'), title: z.string(), detail: z.string() })),
  evidence: z.array(z.object({ name: z.string(), source: z.string().describe('证据来源，如“原告持有”“不动产登记机构”'), purpose: z.string(), fileIndex: z.number().int().nullable().describe('该证据对应的上传文件序号（从 0 起）；尚未提供的证据为 null') })),
  statuteIds: z.array(z.string()).describe('法律依据 id，必须取自系统提供的法条目录'),
  propertyRegion: z.object({
    province: z.string().describe('省或直辖市，如“北京市”'),
    city: z.string().describe('地级市；直辖市或无法确定时为空字符串'),
    district: z.string().describe('区或县，如“丰台区”'),
  }).describe('不动产所在地，用于确定专属管辖法院'),
  partyFills: z.array(proposalPartySchema).describe('仅填写用户未提供但合同或描述中出现的当事人信息；用户已提供或不知道的字段为空字符串'),
  warnings: z.array(z.string()).describe('需要律师核对的事项：姓名不一致、金额依据不足、事实缺失等'),
})

export type ClaimKind = z.infer<typeof claimKindSchema>
export type Computation = z.infer<typeof computationSchema>
export type ProposalClaim = z.infer<typeof proposalClaimSchema>
export type ProposalParty = z.infer<typeof proposalPartySchema>
export type DraftProposal = z.infer<typeof draftProposalSchema>
