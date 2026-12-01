import { z } from 'zod'

export const clauseRefSchema = z.object({
  quote: z.string().describe('合同原文逐字引用，保留原有标点与条款编号，不得改写或概括'),
  page: z.number().int().nullable().describe('引用所在页码，从 1 起；无法确定时为 null'),
  fileIndex: z.number().int().describe('引用来自第几个文件，从 0 起'),
})

export const documentKindSchema = z.enum(['contract', 'payment', 'title', 'deedTax', 'other'])
export const DOCUMENT_KINDS = documentKindSchema.options

export const documentSchema = z.object({
  fileIndex: z.number().int().describe('文件序号，从 0 起'),
  kind: documentKindSchema.describe('文件类型（以内容为准）：contract 合同、payment 付款凭证、title 不动产权证书、deedTax 契税完税证明、other 其他材料'),
  title: z.string().describe('文件的规范名称，如“银行转账回单”“不动产权证书”“契税完税证明”'),
  date: z.string().describe('文件记载的日期（付款日、登记日、完税日），YYYY-MM-DD'),
  amount: z.number().nullable().describe('文件记载的金额，单位元；没有金额的文件为 null'),
  summary: z.string().describe('该文件能证明的事实，一句话，含关键的人、金额、日期'),
})

export const contractPartySchema = z.object({
  role: z.enum(['seller', 'buyer', 'other']).describe('合同中的地位：出卖人 seller、买受人 buyer、其他 other'),
  label: z.string().describe('合同中的称谓，如“甲方”“乙方”'),
  name: z.string(),
  idNumber: z.string(),
  address: z.string(),
  phone: z.string(),
})

/**
 * Strings in these schemas are never null: an empty string means the file did not contain the value.
 * The API compiles the schema into a grammar with a size limit; test/schema-probe.live.test.ts checks
 * that both schemas still compile, and src/lib/schema/unions.test.ts counts nullable parameters (limit 16).
 */
export const contractFactsSchema = z.object({
  contractTitle: z.string().describe('合同名称，如《商业房买卖合同》'),
  signedOn: z.string().describe('签订日期，格式 YYYY-MM-DD；无法确定时为空字符串'),
  parties: z.array(contractPartySchema),
  property: z.object({
    address: z.string().describe('标的房屋坐落，按合同原文'),
    area: z.string().describe('建筑面积，含单位'),
    certificateNo: z.string().describe('不动产权证或房产证号'),
  }),
  price: z.object({
    total: z.number().nullable().describe('总价款，单位元'),
    paymentTerms: z.string().describe('付款方式与期限的概括'),
    paidAmount: z.number().nullable().describe('合同或附件中记载的已付金额，单位元'),
  }),
  delivery: z.object({
    clause: clauseRefSchema.nullable().describe('交付条款原文'),
    rule: z.string().describe('交付时间与条件的概括'),
    deadline: z.string().describe('交付截止日期，可确定时为 YYYY-MM-DD'),
  }),
  transfer: z.object({
    clause: clauseRefSchema.nullable().describe('过户条款原文'),
    rule: z.string().describe('过户时间与条件的概括'),
    completedOn: z.string().describe('文件中记载的过户完成日期'),
  }),
  penalty: z.object({
    clause: clauseRefSchema.nullable().describe('违约责任条款原文'),
    rate: z.number().nullable().describe('按总价款比例计算的违约金比例，如 15% 记为 0.15'),
    fixedAmount: z.number().nullable().describe('固定金额违约金，单位元'),
    trigger: z.string().describe('触发违约金的情形'),
  }),
  disputeResolution: z.object({
    clause: clauseRefSchema.nullable(),
    agreedCourt: z.string().describe('约定管辖法院'),
    arbitration: z.boolean().describe('是否约定仲裁'),
  }),
  otherClauses: z.array(z.object({ title: z.string(), clause: clauseRefSchema })).describe('与纠纷相关的其他条款'),
  documents: z.array(documentSchema).describe('每份上传文件一条（含合同本身），按文件序号排列'),
  uncertainties: z.array(z.string()).describe('无法辨认、缺页、前后矛盾等需要人工核对的事项'),
})

export type ClauseRef = z.infer<typeof clauseRefSchema>
export type DocumentKind = z.infer<typeof documentKindSchema>
export type ContractDocument = z.infer<typeof documentSchema>
export type ContractParty = z.infer<typeof contractPartySchema>
export type ContractFacts = z.infer<typeof contractFactsSchema>
