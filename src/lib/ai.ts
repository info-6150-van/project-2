import type { Lang } from '../types'

interface Intent { keys: RegExp; zh: string; en: string; sources: string[] }
const intents: Intent[] = [
  { keys: /管辖|哪个法院|向.*法院|jurisdiction|which court|where.*file/i, sources: ['mssf-22', 'mssf-24', 'mssf-34'],
    zh: '一般地域管辖以“原告就被告”为原则：对公民提起的民事诉讼，由被告住所地人民法院管辖（《民事诉讼法》第二十二条）。合同纠纷可由被告住所地或合同履行地法院管辖（第二十四条）；民间借贷中，接收货币一方所在地视为合同履行地，因此出借人所在地法院通常有管辖权。不动产纠纷由不动产所在地法院专属管辖（第三十四条）。您可以在“生成起诉状”第三步按省市区选择法院，系统会自动推荐并加载该地区的格式规范。',
    en: 'Territorial jurisdiction follows the defendant: a civil action against an individual is heard by the court of the defendant\'s domicile (Civil Procedure Law art. 22). Contract disputes may also be brought where the contract is performed (art. 24); in private lending the place where money is received counts as the place of performance, so the lender\'s home court usually has jurisdiction. Real-property disputes are exclusively heard where the property is located (art. 34). In step 3 of the generator you can pick province, city and district and the system will recommend a court and load its regional rules.' },
  { keys: /劳动|仲裁|labou?r|arbitrat/i, sources: ['ldzc-5', 'ldzc-48', 'ldht-47'],
    zh: '劳动争议实行“仲裁前置”：当事人应先向劳动争议仲裁委员会申请仲裁，对仲裁裁决不服的，可自收到裁决书之日起 15 日内向人民法院起诉（《劳动争议调解仲裁法》第五条、第四十八条）。仲裁时效为一年，自知道或应当知道权利被侵害之日起计算。起诉状中应写明仲裁案号与裁决结果，并将裁决书列为证据。',
    en: 'Labour disputes must go to labour arbitration first. A party dissatisfied with the award may sue within 15 days of receiving it (Labour Dispute Mediation and Arbitration Law arts. 5 and 48). The arbitration limitation period is one year from when the party knew or should have known of the infringement. State the arbitration case number and outcome in the complaint and list the award as evidence.' },
  { keys: /诉讼费|受理费|费用|court fee|fee|cost/i, sources: ['sszq-13'],
    zh: '财产案件受理费按诉讼标的额分段累计交纳：1 万元以下 50 元；1 万至 10 万元部分 2.5%；10 万至 20 万元部分 2%；20 万至 50 万元部分 1.5%；50 万至 100 万元部分 1%……适用简易程序审理的案件减半收取。例如标的额 30 万元的案件受理费为 50 + 2250 + 2000 + 1500 = 5800 元。您可以使用“实用工具 → 诉讼费计算器”精确测算。',
    en: 'Acceptance fees for property claims are cumulative by bracket: RMB 50 up to 10,000; 2.5% on 10,000–100,000; 2% on 100,000–200,000; 1.5% on 200,000–500,000; 1% on 500,000–1,000,000, and so on. Cases under summary procedure pay half. For a RMB 300,000 claim the fee is 50 + 2,250 + 2,000 + 1,500 = RMB 5,800. Use Tools → Court fee calculator for an exact figure.' },
  { keys: /几份|份数|副本|copies|how many/i, sources: ['mssf-123'],
    zh: '起诉状应当按照被告人数提交副本，即“被告人数 + 1 份”：法院留存正本一份，每位被告各送达一份。证据材料按同样份数提交，并附证据清单。部分法院（如上海、浙江）网上立案时上传电子版即可，线下立案时再提交纸质件。',
    en: 'Submit copies of the complaint equal to the number of defendants plus one: the court keeps the original and each defendant is served one copy. Evidence is submitted in the same number with an evidence list. Some courts (e.g. Shanghai, Zhejiang) accept an electronic upload for online filing and paper copies later.' },
  { keys: /时效|limitation|time limit|expire/i, sources: ['mfd-188'],
    zh: '向人民法院请求保护民事权利的诉讼时效期间为三年，自权利人知道或者应当知道权利受到损害以及义务人之日起计算；自权利受到损害之日起超过二十年的，人民法院不予保护（《民法典》第一百八十八条）。催告、起诉、义务人同意履行等事由可导致时效中断并重新计算。',
    en: 'The ordinary limitation period for civil claims is three years from when the right-holder knew or should have known of the harm and the obligor; courts do not protect rights more than twenty years after the harm (Civil Code art. 188). A demand, filing suit or the obligor\'s acknowledgement interrupts and restarts the period.' },
  { keys: /网上立案|在线|材料|online|filing|materials|documents/i, sources: ['mssf-122', 'mssf-124'],
    zh: '网上立案一般通过“人民法院在线服务”小程序或各省法院诉讼服务网办理，需上传：起诉状（签名版扫描件）、原告身份证明（身份证或营业执照 + 法定代表人身份证明书）、被告主体信息、证据材料及证据清单、送达地址确认书，委托代理的另附授权委托书。文件建议为 PDF，清晰可读。选择法院后，第三步会展示该地区的立案材料清单。',
    en: 'Online filing is usually done through the "People\'s Court Online Service" mini-program or the provincial court service portal. Upload the signed complaint, the plaintiff\'s ID (or business licence and legal-representative certificate), the defendant\'s identity details, evidence with an evidence list, the service address confirmation and, if represented, a power of attorney. PDFs are preferred. After you select a court, step 3 shows that region\'s filing checklist.' },
  { keys: /利息|利率|lpr|interest/i, sources: ['mfd-680', 'mjjd-25'],
    zh: '民间借贷利息以合同成立时一年期贷款市场报价利率（LPR）的四倍为司法保护上限。未约定利息的视为无利息；约定不明的，自然人之间视为无利息。逾期利息可按约定或参照 LPR 计算。您可以使用“利息 / LPR 计算器”测算并检查是否超出上限。',
    en: 'Interest on private loans is protected up to four times the one-year Loan Prime Rate at the time the contract was formed. Without an agreed rate, no interest is owed (and between individuals an unclear agreement is treated as interest-free). Default interest may follow the agreement or the LPR. Use the Interest / LPR calculator to compute and check the cap.' },
  { keys: /离婚|抚养|divorce|custody/i, sources: ['mfd-1079', 'mfd-1084', 'mfd-1087'],
    zh: '离婚诉讼由被告住所地法院管辖；起诉状应写明婚姻登记情况、子女情况、感情破裂事由及请求（离婚、抚养权、抚养费、财产分割）。法院首先进行调解，感情确已破裂、调解无效的应准予离婚（《民法典》第一千零七十九条）。抚养以最有利于未成年子女的原则判决。',
    en: 'Divorce is filed at the court of the defendant\'s domicile. The complaint should set out the marriage registration, children, grounds of breakdown and the claims (divorce, custody, maintenance, property division). The court mediates first and grants divorce where the relationship has irretrievably broken down (Civil Code art. 1079). Custody follows the best interests of the child.' },
  { keys: /交通事故|事故|车祸|traffic|accident/i, sources: ['dljt-76', 'mfd-1213', 'rsjs-6'],
    zh: '机动车交通事故责任纠纷可向事故发生地或被告住所地法院起诉；应将肇事司机、车辆所有人及承保交强险和商业三者险的保险公司列为共同被告。赔偿顺序为：交强险限额内先赔，不足部分由商业险赔，仍不足的由侵权人承担（《民法典》第一千二百一十三条）。证据包括事故认定书、医疗票据、误工证明等。',
    en: 'Motor-vehicle accident claims may be filed where the accident occurred or where the defendant lives. Name the driver, the vehicle owner and the insurers (compulsory and commercial third-party) as co-defendants. Compensation is paid first from compulsory insurance, then commercial insurance, then the tortfeasor (Civil Code art. 1213). Evidence includes the accident liability report, medical bills and proof of lost income.' },
]
const fallback = {
  zh: '这个问题涉及具体案情，建议您先在“生成起诉状”中录入案件信息，系统会根据案由自动匹配管辖规则、法律依据与相似案例。您也可以在“诉讼指南”中查阅立案流程、证据收集与诉讼时效等专题，或预约德润律师进行人工审核。',
  en: 'That depends on the specifics of your case. Start by entering the case in the generator; the system will match jurisdiction rules, legal basis and similar cases for the cause of action. You can also read the litigation guides on filing, evidence and limitation periods, or book a Derun lawyer for review.',
}
export function answer(question: string, lang: Lang): { text: string; sources: string[] } {
  const hit = intents.find((i) => i.keys.test(question))
  return hit ? { text: hit[lang], sources: hit.sources } : { text: fallback[lang], sources: ['mssf-122'] }
}
