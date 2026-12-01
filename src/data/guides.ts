import type { Guide } from '../types'

export const guides: Guide[] = [
  {
    id: 'guide-filing-process',
    title: { zh: '民事诉讼立案全流程', en: 'The Complete Civil Litigation Filing Process' },
    category: { zh: '立案指南', en: 'Filing Guide' },
    readMinutes: 9,
    summary: {
      zh: '从确定管辖法院到提交材料、缴纳诉讼费，系统梳理民事案件立案的全部环节与常见注意事项，帮助当事人少走弯路。',
      en: 'A step-by-step walkthrough of civil case filing, from determining the proper court to submitting materials and paying fees, covering the pitfalls that most often trip up self-represented litigants.',
    },
    sections: [
      {
        heading: { zh: '第一步：确定案由与管辖法院', en: 'Step 1: Identify the Cause of Action and the Proper Court' },
        body: {
          zh: '立案前应首先明确纠纷所属的案由，这决定了诉讼请求的法律依据及举证方向。其次需确定管辖法院：一般民事案件由被告住所地或合同履行地人民法院管辖，涉及不动产的案件由不动产所在地法院专属管辖，标的额较大或案情复杂的案件可能需向中级人民法院提起。选错法院将导致法院裁定不予受理或移送管辖，拖延维权时间。',
          en: 'Before filing, first identify the cause of action, which determines the legal basis for your claims and the evidence you will need. Next, determine the proper court: most civil cases fall under the jurisdiction of the court where the defendant resides or where the contract was performed, real-property cases are subject to exclusive jurisdiction where the property is located, and cases with a large amount in dispute or unusual complexity may need to be filed at an intermediate court. Filing in the wrong court results in rejection or a jurisdictional transfer, delaying your case.',
        },
      },
      {
        heading: { zh: '第二步：准备起诉材料', en: 'Step 2: Prepare the Filing Materials' },
        body: {
          zh: '标准起诉材料包括：起诉状正本一份及按被告人数提交的副本、原告身份证明（自然人身份证复印件或企业营业执照复印件）、被告的身份或住所信息、证明诉讼请求成立的证据材料清单及原件复印件、授权委托书（如委托代理人）。起诉状应当载明当事人信息、诉讼请求、事实与理由，并由原告签名或盖章。材料不齐将导致法院要求补正，影响立案效率。',
          en: 'Standard filing materials include: the original complaint plus copies for each defendant, proof of the plaintiff’s identity (a copy of the national ID for individuals or the business license for companies), the defendant’s identity or address information, a list of supporting evidence with originals and copies, and a power of attorney if represented by counsel. The complaint must state the parties’ information, the claims, and the facts and grounds, and must be signed or sealed by the plaintiff. Incomplete materials will trigger a court request for correction, delaying acceptance.',
        },
      },
      {
        heading: { zh: '第三步：提交立案与形式审查', en: 'Step 3: Submit for Filing and Formal Review' },
        body: {
          zh: '当事人可选择线下窗口立案或通过人民法院在线服务平台网上立案。法院收到材料后进行形式审查，主要核查诉讼主体是否适格、诉讼请求是否明确、是否属于本院管辖、是否属于人民法院受理民事诉讼的范围等。符合条件的，法院应当在七日内立案并向原告发送《受理通知书》及《应诉通知书》寄送被告；材料不符合要求的，法院会一次性告知需要补正的全部内容。',
          en: 'Litigants may file in person at the court counter or online through the People’s Court Online Service Platform. Upon receiving the materials, the court conducts a formal review checking whether the parties have proper standing, the claims are clearly stated, the court has jurisdiction, and the matter falls within the scope of civil litigation. If compliant, the court must accept the case within seven days, issuing a Notice of Acceptance to the plaintiff and a Notice to Respond to the defendant; if materials are deficient, the court must inform the plaintiff of everything requiring correction in a single notice.',
        },
      },
      {
        heading: { zh: '第四步：缴纳诉讼费用', en: 'Step 4: Pay the Litigation Fees' },
        body: {
          zh: '法院立案后会出具《缴费通知书》，原告应在指定期限内（通常为七日）按照《诉讼费用交纳办法》规定的标准缴纳案件受理费，逾期不缴纳的，法院将按自动撤回起诉处理。诉讼费用一般按财产案件标的额分段累进计算，非财产案件按固定金额收取。当事人经济确有困难的，可以申请缓交、减交或者免交诉讼费用。',
          en: 'After accepting the case, the court issues a Payment Notice, and the plaintiff must pay the case acceptance fee within the specified period (usually seven days) per the schedule set by the Measures on the Payment of Litigation Costs; failure to pay in time is treated as an automatic withdrawal of the suit. Fees for property cases are calculated on a tiered, progressive basis according to the amount in dispute, while non-property cases carry a fixed fee. Litigants facing genuine financial hardship may apply to defer, reduce, or waive the fee.',
        },
      },
      {
        heading: { zh: '第五步：庭前准备与开庭', en: 'Step 5: Pre-Trial Preparation and the Hearing' },
        body: {
          zh: '立案后法院将安排审判人员、确定审理程序（简易程序或普通程序）并送达相关法律文书。当事人应在举证期限内提交证据，逾期提供可能面临证据失权的风险。开庭前可申请证据交换、财产保全或司法鉴定。开庭时应准时到庭，携带身份证明原件及证据原件，做好法庭调查与法庭辩论的准备。',
          en: 'After filing, the court assigns a judge, determines whether to apply summary or ordinary procedure, and serves the relevant legal documents. Parties must submit evidence within the specified period; late submission risks the evidence being excluded. Before the hearing, parties may apply for an exchange of evidence, asset preservation, or a forensic appraisal. At the hearing, parties should arrive on time with original identification and evidence, prepared for the fact-finding and argument phases.',
        },
      },
    ],
    updatedAt: '2025-02-10',
    tags: ['立案', '诉讼流程', '管辖', '诉讼费用'],
  },
  {
    id: 'guide-complaint-drafting',
    title: { zh: '起诉状写作要点（2024示范文本解读）', en: 'Key Points for Drafting a Complaint (2024 Model Text Explained)' },
    category: { zh: '文书写作', en: 'Document Drafting' },
    readMinutes: 8,
    summary: {
      zh: '解读最高人民法院民事起诉状示范文本的结构与写作规范，逐项说明当事人信息、诉讼请求、事实与理由等核心板块的填写要求。',
      en: 'Explains the structure and drafting standards of the Supreme People’s Court’s model civil complaint, detailing the requirements for each core section — party information, claims, and the statement of facts and grounds.',
    },
    sections: [
      {
        heading: { zh: '当事人信息应当完整准确', en: 'Party Information Must Be Complete and Accurate' },
        body: {
          zh: '自然人当事人应载明姓名、性别、出生日期、民族、住所、联系方式，必要时提供身份证号码；法人或其他组织应载明名称、住所、统一社会信用代码及法定代表人或主要负责人姓名、职务。地址应为经常居住地或注册地址，确保法院送达文书能够顺利到达，地址错误是导致送达不能、拖延审理的常见原因。',
          en: 'For individuals, state full name, gender, date of birth, ethnicity, address, and contact information, providing the national ID number where required; for a company or other organization, state its name, registered address, unified social credit code, and the name and title of its legal representative or principal. The address given should be the habitual residence or registered address to ensure documents can be served; an incorrect address is a common cause of failed service and delayed proceedings.',
        },
      },
      {
        heading: { zh: '诉讼请求应当具体、明确、可执行', en: 'Claims Must Be Specific, Clear, and Enforceable' },
        body: {
          zh: '诉讼请求是原告希望法院判决支持的具体内容，应尽量量化，如"判令被告偿还借款本金50万元及利息（按LPR四倍计算，自2023年1月1日起至实际清偿之日止）"，而非笼统表述"判令被告偿还欠款"。诉讼请求应与事实理由相互呼应，涉及多项请求的应当分项列明，便于法院逐一审查及日后强制执行。',
          en: 'The claims section states precisely what relief the plaintiff seeks, and should be quantified wherever possible — e.g., "an order that the defendant repay RMB 500,000 in principal plus interest (at four times the LPR from January 1, 2023 until actual repayment)" rather than a vague "an order that the defendant repay the debt." Claims should align with the facts and grounds, and multiple claims should be itemized separately for the court to review and for later enforcement.',
        },
      },
      {
        heading: { zh: '事实与理由部分的写作逻辑', en: 'The Logic of the Facts and Grounds Section' },
        body: {
          zh: '事实部分应按时间顺序客观陈述纠纷发生的经过，包括合同签订、履行、违约等关键节点及具体日期、金额，避免加入主观评价性语言。理由部分则应结合具体法律条文说明诉讼请求的法律依据，做到"以事实为依据、以法律为准绳"，即事实陈述与法律适用相互印证、逻辑自洽。',
          en: 'The facts section should objectively narrate the dispute in chronological order, including key milestones such as contract signing, performance, and breach, with specific dates and amounts, avoiding subjective or evaluative language. The grounds section should then explain the legal basis for the claims by reference to specific statutory provisions, ensuring the narrative is grounded in fact and the law is applied consistently and coherently with those facts.',
        },
      },
      {
        heading: { zh: '证据目录与附件的规范列明', en: 'Properly Listing the Evidence Schedule and Attachments' },
        body: {
          zh: '起诉状末尾应附证据目录，逐项列明证据名称、证明目的、页数及份数，例如"证据一：借条原件一份，证明借贷关系的成立及借款金额"。证据应按照对应的诉讼请求或事实分组编号，方便法官及对方当事人查阅比对，杂乱无章的证据材料容易削弱证明力并影响法官对案件的整体印象。',
          en: 'The complaint should end with a schedule of evidence, itemizing each piece by name, purpose, and page/copy count — for example, "Exhibit 1: original IOU, proving the existence of the loan relationship and its amount." Evidence should be grouped and numbered according to the corresponding claim or fact, making it easy for the judge and opposing party to cross-reference; disorganized evidence weakens its probative value and can color the judge’s overall impression of the case.',
        },
      },
    ],
    updatedAt: '2025-01-22',
    tags: ['起诉状', '示范文本', '文书写作'],
  },
  {
    id: 'guide-jurisdiction',
    title: { zh: '如何确定管辖法院', en: 'How to Determine the Court with Jurisdiction' },
    category: { zh: '立案指南', en: 'Filing Guide' },
    readMinutes: 7,
    summary: {
      zh: '介绍地域管辖、级别管辖、专属管辖及协议管辖的基本规则，帮助当事人在起诉前准确判断应向哪家法院提起诉讼。',
      en: 'Introduces the rules governing territorial, hierarchical, exclusive, and agreed jurisdiction to help litigants correctly identify the court in which to file.',
    },
    sections: [
      {
        heading: { zh: '地域管辖：原告就被告原则', en: 'Territorial Jurisdiction: "Plaintiff Follows Defendant"' },
        body: {
          zh: '一般民事案件遵循"原告就被告"原则，由被告住所地人民法院管辖；被告住所地与经常居住地不一致的，由经常居住地法院管辖。合同纠纷案件另可由合同履行地法院管辖，侵权纠纷可由侵权行为地或损害结果发生地法院管辖，当事人可结合自身情况选择更便利的管辖连接点提起诉讼。',
          en: 'Most civil cases follow the "plaintiff follows defendant" rule, falling under the jurisdiction of the court where the defendant resides; if the defendant’s registered residence differs from their habitual residence, the habitual-residence court has jurisdiction. Contract disputes may alternatively be filed where the contract was performed, and tort claims where the tortious act occurred or the harm resulted, allowing plaintiffs to choose whichever connecting factor is more convenient.',
        },
      },
      {
        heading: { zh: '专属管辖：不动产、港口作业等特殊案件', en: 'Exclusive Jurisdiction: Real Property, Port Operations, and Other Special Cases' },
        body: {
          zh: '因不动产纠纷提起的诉讼，由不动产所在地人民法院专属管辖，当事人不得通过协议排除；因港口作业中发生纠纷提起的诉讼，由港口所在地法院管辖；因继承遗产纠纷提起的诉讼，由被继承人死亡时住所地或者主要遗产所在地法院管辖。专属管辖不受当事人协议管辖或应诉管辖规则的影响，起诉前应特别注意核查。',
          en: 'Litigation arising from real-property disputes falls under the exclusive jurisdiction of the court where the property is located, and parties cannot override this by agreement; disputes arising from port operations are handled by the court where the port is located; and inheritance disputes fall under the jurisdiction of the court where the decedent resided at death or where the principal estate is located. Exclusive jurisdiction is unaffected by any jurisdiction agreement or appearance-based jurisdiction, so litigants should verify it carefully before filing.',
        },
      },
      {
        heading: { zh: '级别管辖：基层与中级法院的分工', en: 'Hierarchical Jurisdiction: Dividing Cases Between Basic and Intermediate Courts' },
        body: {
          zh: '绝大多数第一审民事案件由基层人民法院管辖；因重大涉外案件、在本辖区有重大影响的案件，以及标的额超过所在省份高级人民法院规定标准的案件，由中级人民法院管辖。当事人在起诉前应查询所在地高级人民法院关于级别管辖标的额标准的具体规定，避免向无管辖权的法院提起诉讼。',
          en: 'Most first-instance civil cases fall under the jurisdiction of basic-level courts; major foreign-related cases, cases with significant impact within a jurisdiction, and cases where the amount in dispute exceeds the threshold set by the relevant provincial high court fall under intermediate courts. Before filing, litigants should check the specific thresholds set by their local high court to avoid filing with a court lacking jurisdiction.',
        },
      },
      {
        heading: { zh: '协议管辖与应诉管辖', en: 'Jurisdiction by Agreement and by Appearance' },
        body: {
          zh: '合同或其他财产权益纠纷的当事人可以书面协议选择被告住所地、合同履行地、合同签订地、原告住所地、标的物所在地等与争议有实际联系的地点的法院管辖，但不得违反级别管辖和专属管辖的规定。当事人未提出管辖异议并应诉答辩的，视为法院取得管辖权，此即应诉管辖，实践中常因忽视管辖异议期限而丧失抗辩机会。',
          en: 'Parties to a contract or other property-related dispute may agree in writing to litigate in the courts of the defendant’s residence, the place of contract performance or signing, the plaintiff’s residence, or the location of the subject matter — any place with an actual connection to the dispute — subject to the rules on hierarchical and exclusive jurisdiction. If a party fails to raise a jurisdictional objection and instead responds to the case, the court is deemed to have acquired jurisdiction by appearance; in practice, parties often lose this defense by missing the objection deadline.',
        },
      },
    ],
    updatedAt: '2025-03-05',
    tags: ['管辖', '级别管辖', '专属管辖', '协议管辖'],
  },
  {
    id: 'guide-litigation-fees',
    title: { zh: '诉讼费用怎么算', en: 'How Litigation Fees Are Calculated' },
    category: { zh: '立案指南', en: 'Filing Guide' },
    readMinutes: 6,
    summary: {
      zh: '拆解财产案件与非财产案件诉讼费的计算规则、分段累进标准，以及缓交、减交、免交的适用条件。',
      en: 'Breaks down the fee-calculation rules for property and non-property cases, the tiered progressive schedule, and the conditions for deferring, reducing, or waiving fees.',
    },
    sections: [
      {
        heading: { zh: '财产案件按标的额分段累进收取', en: 'Property Cases: A Tiered, Progressive Fee Schedule' },
        body: {
          zh: '涉及财产关系的案件受理费按照诉讼标的金额分段累进计算，标的额越高，适用的费率级差越低，例如1万元以下部分按50元或2.5%收取，超过1万元至10万元的部分按2.5%收取，超过10万元至20万元的部分按2%收取，依此类推逐级递减。计算时应将各分段金额分别乘以对应费率后累加，而非直接以总额乘以某一固定比例。',
          en: 'The case acceptance fee for property-related cases is calculated on a tiered, progressive basis: the higher the amount in dispute, the lower the marginal rate applied to that bracket — for instance, the portion under RMB 10,000 is charged a flat RMB 50 or 2.5%, the portion from RMB 10,000 to RMB 100,000 at 2.5%, the portion from RMB 100,000 to RMB 200,000 at 2%, and so on in descending brackets. The fee is the sum of each bracket’s amount multiplied by its own rate, not the total amount multiplied by a single flat rate.',
        },
      },
      {
        heading: { zh: '非财产案件按固定标准收取', en: 'Non-Property Cases: A Fixed Fee' },
        body: {
          zh: '离婚案件每件交纳50元至300元，涉及财产分割且分割财产总额超过20万元的部分，按照0.5%交纳；侵害姓名权、名誉权、荣誉权、肖像权、隐私权等人格权案件每件交纳100元至500元；劳动争议案件每件交纳10元。此类案件不以诉讼标的金额为基础计算，而是根据案件类型适用固定或半固定的收费标准。',
          en: 'A divorce case carries a fee of RMB 50 to 300, with an additional 0.5% charged on any portion of divided marital property exceeding RMB 200,000; a case involving infringement of personality rights such as the right to name, reputation, honor, portrait, or privacy carries a fee of RMB 100 to 500; and a labor dispute case carries a flat RMB 10 fee. These case types are not fee-calculated based on the amount in dispute but instead follow fixed or semi-fixed schedules keyed to the case type.',
        },
      },
      {
        heading: { zh: '缓交、减交、免交的适用情形', en: 'When Deferral, Reduction, or Waiver Applies' },
        body: {
          zh: '当事人交纳诉讼费用确有困难的，可以向人民法院申请缓交、减交或者免交，常见情形包括：属于低保对象、特困人员或者农村五保供养对象；无固定生活来源的残疾人、老年人；正在接受法律援助等。申请时应提交书面申请及相应的经济困难证明材料，由法院审查决定是否准许。',
          en: 'A litigant who has genuine difficulty paying litigation fees may apply to the court to defer, reduce, or waive the fee. Common qualifying circumstances include: recipients of subsistence allowances, extremely impoverished persons, or those under rural five-guarantees support; disabled or elderly persons without a stable income; and those currently receiving legal aid. The applicant must submit a written application along with supporting documentation of financial hardship, which the court reviews before deciding whether to grant it.',
        },
      },
    ],
    updatedAt: '2025-01-15',
    tags: ['诉讼费用', '案件受理费', '缓交减交免交'],
  },
  {
    id: 'guide-evidence-collection',
    title: { zh: '证据收集与证据清单', en: 'Evidence Collection and Building an Evidence Schedule' },
    category: { zh: '程序指引', en: 'Procedural Guidance' },
    readMinutes: 10,
    summary: {
      zh: '介绍民事诉讼中常见证据种类、收集固定方法及证据清单的规范编制方式，帮助当事人构建完整的证据链条。',
      en: 'Introduces the common categories of civil evidence, methods for collecting and preserving it, and how to properly compile an evidence schedule to build a complete chain of proof.',
    },
    sections: [
      {
        heading: { zh: '常见证据种类及证明效力', en: 'Common Evidence Types and Their Probative Value' },
        body: {
          zh: '民事诉讼中的证据种类包括书证、物证、视听资料、电子数据、证人证言、当事人陈述、鉴定意见及勘验笔录八类。其中书证（如合同、借条、往来函件）通常证明力较高；电子数据（如聊天记录、电子邮件、转账记录）近年来适用日益广泛，但应注意保存原始载体或通过公证、时间戳等方式固定，防止被质疑真实性。',
          en: 'Chinese civil litigation recognizes eight categories of evidence: documentary evidence, physical evidence, audio-visual materials, electronic data, witness testimony, party statements, expert opinions, and inspection records. Documentary evidence (contracts, IOUs, correspondence) generally carries strong probative value; electronic data (chat logs, emails, transfer records) is increasingly common but should be preserved on its original medium or fixed via notarization or timestamping to withstand challenges to its authenticity.',
        },
      },
      {
        heading: { zh: '证据收集的常用方法', en: 'Common Methods for Collecting Evidence' },
        body: {
          zh: '当事人可以自行向对方或第三人收集证据，也可以申请法院调查取证、申请证人出庭作证、申请鉴定或者申请诉前证据保全。对于可能灭失或以后难以取得的证据，如对方账户资金即将被转移、现场痕迹随时间推移可能消失等情形，应及时向法院申请证据保全，避免因取证不及时导致案件败诉。',
          en: 'A party may independently collect evidence from the other side or a third party, or apply for the court to investigate, summon a witness, order an appraisal, or preserve evidence before litigation. For evidence at risk of disappearing or becoming difficult to obtain later — such as funds about to be moved from the opposing party’s account or physical traces that may fade over time — a party should promptly apply for evidence preservation to avoid losing the case for want of timely proof.',
        },
      },
      {
        heading: { zh: '电子数据的保全与公证', en: 'Preserving and Notarizing Electronic Data' },
        body: {
          zh: '微信聊天记录、短信、朋友圈截图等电子数据作为证据时，应保留原始设备并完整展示聊天对象、时间、内容的连贯性，避免仅截取片段导致证明力降低。有条件的当事人建议通过公证处进行网页或聊天记录的证据保全公证，或使用具备司法存证效力的区块链存证平台，进一步增强证据的证明力和抗辩能力。',
          en: 'When using electronic data such as WeChat chat logs, text messages, or social-media screenshots as evidence, retain the original device and present a complete, continuous record showing the counterparty, timestamps, and content — a fragmented excerpt weakens its probative value. Where feasible, parties should have a notary office authenticate the webpage or chat records, or use a blockchain evidence-preservation platform with recognized judicial validity, to further strengthen the evidence against challenge.',
        },
      },
      {
        heading: { zh: '证据清单的编制规范', en: 'Standards for Compiling an Evidence Schedule' },
        body: {
          zh: '规范的证据清单应包括证据编号、证据名称、证据来源、证明目的及证据形式（原件或复印件）等要素，并按照待证事实的逻辑顺序排列，例如围绕借贷关系可依次列明借条、转账凭证、催收记录、还款记录等。清晰的证据清单有助于法官快速把握案件脉络，也便于对方当事人进行质证准备。',
          en: 'A well-organized evidence schedule should list each item’s number, name, source, purpose, and form (original or copy), arranged in the logical order of the facts to be proven — for a lending dispute, for instance, listing the IOU, transfer records, collection notices, and repayment records in sequence. A clear schedule helps the judge quickly grasp the case and helps the opposing party prepare to examine the evidence.',
        },
      },
    ],
    updatedAt: '2025-02-18',
    tags: ['证据', '证据保全', '电子数据', '公证'],
  },
  {
    id: 'guide-private-lending',
    title: { zh: '民间借贷起诉指南', en: 'A Guide to Suing over a Private Lending Dispute' },
    category: { zh: '专题指南', en: 'Topical Guide' },
    readMinutes: 8,
    summary: {
      zh: '梳理民间借贷案件的核心证据要求、利率上限规则及诉讼请求写法，帮助出借人高效主张权利。',
      en: 'Walks through the core evidentiary requirements, interest-rate ceiling rules, and how to frame claims in a private lending case, helping lenders efficiently assert their rights.',
    },
    sections: [
      {
        heading: { zh: '核心证据：借条、转账凭证缺一不可', en: 'Core Evidence: The IOU and Transfer Record Are Both Essential' },
        body: {
          zh: '仅有借条而无实际转账凭证，或仅有转账记录而无借款合意的书面证据，均可能面临举证不足的风险。出借人应同时保存借条或借款合同原件、银行转账凭证或第三方支付转账记录、催收记录（短信、微信、律师函）等，形成完整的证据链，证明借贷关系的成立、生效及未获清偿的事实。',
          en: 'An IOU without proof of an actual transfer, or a transfer record without written evidence of an agreement to lend, both risk being deemed insufficient. A lender should retain the original IOU or loan contract, bank or third-party payment transfer records, and collection records (texts, WeChat messages, attorney letters) together, forming a complete chain of evidence proving the loan relationship was formed, took effect, and remains unpaid.',
        },
      },
      {
        heading: { zh: '利率约定不得超过司法保护上限', en: 'Agreed Interest May Not Exceed the Judicial Protection Ceiling' },
        body: {
          zh: '民间借贷利率的司法保护上限为借款合同成立时一年期贷款市场报价利率（LPR）的四倍，超过部分的利息约定不受法律保护。起草诉讼请求时应先自行核算截至起诉时按该上限计算的利息数额，避免因诉请利率过高被法院直接调整甚至可能影响对己方证据可信度的整体判断。',
          en: 'The judicial ceiling on private lending interest is four times the one-year Loan Prime Rate (LPR) in effect when the loan contract was formed; any agreed interest above that is unenforceable. Before drafting the claims, calculate the interest due as of the filing date using that ceiling, to avoid an inflated rate that the court will simply adjust down — and which can also color the court’s overall assessment of your credibility.',
        },
      },
      {
        heading: { zh: '诉讼请求的规范写法', en: 'Properly Framing the Claims' },
        body: {
          zh: '典型诉讼请求包括：一、判令被告偿还借款本金X元；二、判令被告支付以本金X元为基数，自X年X月X日起至实际清偿之日止，按一年期贷款市场报价利率四倍计算的利息；三、判令被告承担本案诉讼费用。若存在保证人，应一并列明要求保证人承担连带清偿责任的诉讼请求。',
          en: 'Typical claims include: (1) an order that the defendant repay the principal of RMB X; (2) an order that the defendant pay interest on that principal, calculated at four times the one-year LPR from a specified date until actual repayment; and (3) an order that the defendant bear the litigation costs. Where a guarantor is involved, a claim seeking joint and several liability from the guarantor should be added.',
        },
      },
      {
        heading: { zh: '诉讼时效与催收中断', en: 'The Limitation Period and Interrupting It via Collection' },
        body: {
          zh: '民间借贷纠纷的普通诉讼时效为三年，自权利人知道或者应当知道权利受到损害以及义务人之日起计算。出借人应注意在诉讼时效期间内通过发送书面催收函、微信或短信催告、要求对方部分还款等方式中断时效，每次有效催收后诉讼时效重新起算三年，避免因怠于主张权利而丧失胜诉权。',
          en: 'The standard limitation period for a private lending dispute is three years, running from when the creditor knew or should have known both that its rights were infringed and who the obligor was. A lender should interrupt this period within it — by sending a written demand, a WeChat or text message demand, or securing a partial repayment — each of which restarts a fresh three-year period, avoiding forfeiture of the right to sue through inaction.',
        },
      },
    ],
    updatedAt: '2025-03-12',
    tags: ['民间借贷', '利率上限', '诉讼时效', '证据链'],
  },
  {
    id: 'guide-labor-arbitration',
    title: { zh: '劳动争议：仲裁前置与起诉', en: 'Labor Disputes: Mandatory Arbitration Before Litigation' },
    category: { zh: '专题指南', en: 'Topical Guide' },
    readMinutes: 7,
    summary: {
      zh: '解释劳动争议"仲裁前置"程序的运作方式、申请仲裁的时限要求，以及对仲裁裁决不服后如何提起诉讼。',
      en: 'Explains how the mandatory arbitration-before-litigation procedure for labor disputes works, the time limits for filing an arbitration claim, and how to sue after an unfavorable award.',
    },
    sections: [
      {
        heading: { zh: '为什么劳动争议必须先仲裁', en: 'Why Labor Disputes Must First Go Through Arbitration' },
        body: {
          zh: '根据法律规定，劳动争议发生后，当事人不能直接向人民法院提起诉讼，而应先向有管辖权的劳动人事争议仲裁委员会申请仲裁，仲裁是提起劳动争议诉讼的必经前置程序。未经仲裁直接起诉的，法院将不予受理，这一制度设计旨在发挥仲裁机构专业、高效解决劳动纠纷的功能，减轻法院诉讼压力。',
          en: 'Under the law, a labor dispute cannot go directly to court; the parties must first apply for arbitration before the labor dispute arbitration commission with jurisdiction, which is a mandatory precondition to litigation. A court will refuse to accept a suit filed without prior arbitration. This design leverages arbitration commissions’ specialized, efficient handling of labor disputes and reduces the burden on the courts.',
        },
      },
      {
        heading: { zh: '申请仲裁的时效及管辖', en: 'The Limitation Period and Jurisdiction for Filing Arbitration' },
        body: {
          zh: '劳动争议申请仲裁的时效期间为一年，自当事人知道或者应当知道其权利被侵害之日起计算；因拖欠劳动报酬发生争议的，劳动关系存续期间不受该一年时效限制，但劳动关系终止的，应当自终止之日起一年内提出。仲裁一般由劳动合同履行地或者用人单位所在地的劳动争议仲裁委员会管辖，两地不一致的，由劳动合同履行地仲裁委员会管辖。',
          en: 'The limitation period for filing a labor arbitration claim is one year from when the party knew or should have known of the infringement; for disputes over unpaid wages during an ongoing employment relationship, this one-year limit does not apply, though once the relationship ends the claim must be filed within one year of termination. Jurisdiction generally lies with the arbitration commission where the labor contract is performed or where the employer is located; if these differ, the place of performance governs.',
        },
      },
      {
        heading: { zh: '对仲裁裁决不服的救济途径', en: 'Remedies for an Unfavorable Arbitration Award' },
        body: {
          zh: '对仲裁裁决不服的，当事人可以自收到裁决书之日起十五日内向人民法院提起诉讼；逾期不起诉的，裁决书发生法律效力。需要特别注意的是，对于追索劳动报酬、工伤医疗费、经济补偿或者赔偿金，且不超过当地月最低工资标准十二个月金额的案件，仲裁裁决为终局裁决，劳动者不服的仍可起诉，但用人单位不服的只能向中级人民法院申请撤销，不能直接起诉。',
          en: 'A party dissatisfied with an arbitration award may sue in court within fifteen days of receiving it; if no suit is filed within that period, the award becomes final. Notably, for claims over wages, work-injury medical costs, severance, or damages not exceeding twelve months of the local minimum wage, the award is final: the employee may still sue if dissatisfied, but the employer may only apply to an intermediate court to set the award aside, not sue directly.',
        },
      },
    ],
    updatedAt: '2025-02-25',
    tags: ['劳动争议', '劳动仲裁', '仲裁前置', '诉讼时效'],
  },
  {
    id: 'guide-traffic-accident-claims',
    title: { zh: '交通事故索赔流程', en: 'The Process for Claiming Traffic Accident Compensation' },
    category: { zh: '专题指南', en: 'Topical Guide' },
    readMinutes: 8,
    summary: {
      zh: '梳理交通事故发生后从责任认定、保险理赔到诉讼索赔的完整流程，明确各阶段应当收集的证据材料。',
      en: 'Walks through the complete process after a traffic accident — from liability determination and insurance claims to litigation — and the evidence to gather at each stage.',
    },
    sections: [
      {
        heading: { zh: '第一步：报警与责任认定', en: 'Step 1: Report to Police and Obtain a Liability Determination' },
        body: {
          zh: '事故发生后应立即报警并保护现场，交通管理部门将根据现场勘查、监控录像及当事人陈述等出具《道路交通事故认定书》，明确各方责任比例。该文书是后续保险理赔及诉讼索赔的核心依据，对认定结果有异议的，可以自收到认定书之日起三日内向上一级公安机关交通管理部门申请复核。',
          en: 'Immediately after an accident, call the police and preserve the scene; the traffic authority will issue a Road Traffic Accident Determination based on the scene investigation, surveillance footage, and party statements, assigning a liability ratio to each party. This document is the core basis for subsequent insurance claims and litigation; if a party disputes the determination, it may apply to the next-higher traffic authority for review within three days of receipt.',
        },
      },
      {
        heading: { zh: '第二步：保险理赔的先后顺序', en: 'Step 2: The Order of Insurance Compensation' },
        body: {
          zh: '损害赔偿首先由承保交强险的保险公司在责任限额内予以赔偿；不足部分，按照当事人责任比例，由承保机动车商业保险的保险公司在保险责任限额范围内予以赔偿；仍有不足的，由侵权人依法承担赔偿责任。伤者应及时保存医疗费票据、住院病历、诊断证明等材料，作为向保险公司理赔的依据。',
          en: 'Damages are first compensated by the compulsory traffic insurer up to its liability limit; any shortfall is then paid, according to the fault ratio, by the commercial auto insurer up to its policy limit; any remainder is borne by the tortfeasor. An injured party should promptly preserve medical bills, hospital records, and diagnostic reports as the basis for the insurance claim.',
        },
      },
      {
        heading: { zh: '第三步：核算各项损害赔偿项目', en: 'Step 3: Calculating the Heads of Damage' },
        body: {
          zh: '人身损害赔偿一般包括医疗费、误工费、护理费、交通费、住院伙食补助费；构成伤残的，还包括伤残赔偿金、辅助器具费；造成死亡的，包括丧葬费及死亡赔偿金。各项费用应结合病历、误工证明、护理依赖程度鉴定、当地统计部门发布的人均可支配收入等标准逐项核算，确保诉讼请求有据可依。',
          en: 'Personal injury damages generally include medical expenses, lost income, nursing costs, transportation costs, and hospital meal subsidies; if a disability results, disability compensation and assistive-device costs are added; if death results, funeral expenses and death compensation apply. Each item should be calculated based on medical records, proof of lost income, an assessment of the degree of care needed, and the local statistics bureau’s per-capita disposable income figures, ensuring the claims are well-supported.',
        },
      },
      {
        heading: { zh: '第四步：协商不成时的诉讼索赔', en: 'Step 4: Litigation When Negotiation Fails' },
        body: {
          zh: '协商或保险公司理赔未能解决全部损失的，受害人可以将侵权人及承保保险公司列为共同被告提起诉讼，要求保险公司在保险限额内先行赔付，不足部分由侵权人赔偿。诉讼中应重点提交道路交通事故认定书、医疗费票据、伤残鉴定意见、误工及收入证明等核心证据，必要时可申请法院委托伤残等级鉴定。',
          en: 'If negotiation or insurance payment does not cover all losses, the victim may sue the tortfeasor and the insurer jointly, seeking payment from the insurer within policy limits first, with any shortfall from the tortfeasor. Key evidence to submit includes the accident determination, medical bills, a disability assessment, and proof of lost income, applying for a court-appointed disability assessment where necessary.',
        },
      },
    ],
    updatedAt: '2025-02-28',
    tags: ['交通事故', '责任认定', '保险理赔', '人身损害赔偿'],
  },
  {
    id: 'guide-divorce-litigation',
    title: { zh: '离婚诉讼须知', en: 'Essential Guidance on Divorce Litigation' },
    category: { zh: '专题指南', en: 'Topical Guide' },
    readMinutes: 9,
    summary: {
      zh: '介绍诉讼离婚的适用情形、感情破裂的认定标准、子女抚养及财产分割的基本原则，帮助当事人理性规划离婚诉讼。',
      en: 'Introduces when divorce litigation is available, the standard for finding an irretrievable breakdown, and the basic principles for child custody and property division.',
    },
    sections: [
      {
        heading: { zh: '协议离婚与诉讼离婚的区别', en: 'The Difference Between Registered Divorce and Divorce Litigation' },
        body: {
          zh: '双方就离婚本身、子女抚养及财产分割均无异议的，可以到婚姻登记机关办理协议离婚登记，经三十日冷静期后领取离婚证；一方不同意离婚或双方对子女抚养、财产分割存在争议且无法协商一致的，则应当向法院提起诉讼离婚。诉讼离婚周期相对更长，但对于存在重大争议或对方拒不配合的情形是唯一途径。',
          en: 'If both spouses agree on the divorce itself, child custody, and property division, they may register a divorce at the marriage registration authority, receiving the certificate after a thirty-day cooling-off period; if one spouse opposes the divorce, or the parties cannot agree on custody or property division, litigation is required. Litigation takes longer but is the only path when there are significant disputes or an uncooperative spouse.',
        },
      },
      {
        heading: { zh: '感情确已破裂的认定情形', en: 'Circumstances Establishing an Irretrievable Breakdown' },
        body: {
          zh: '法律列举了应认定夫妻感情确已破裂的情形，包括：重婚或与他人同居、实施家庭暴力或虐待遗弃家庭成员、有赌博吸毒等恶习屡教不改、因感情不和分居满两年、其他导致夫妻感情破裂的情形。首次起诉未获法院支持离婚的，双方分居满一年后再次起诉，法院应当准予离婚。',
          en: 'The law enumerates circumstances establishing an irretrievable breakdown: bigamy or cohabitation with another person; domestic violence or abuse/abandonment of a family member; incorrigible habits such as gambling or drug use; separation for two years due to discord; or other circumstances causing the breakdown. If a first divorce petition is denied and the parties separate for a further year, a subsequent petition must be granted.',
        },
      },
      {
        heading: { zh: '子女抚养权的裁判原则', en: 'The Principles Governing Child Custody' },
        body: {
          zh: '不满两周岁的子女，一般由母亲直接抚养；已满两周岁的子女，父母双方对抚养问题协议不成的，由法院根据双方的抚养能力、抚养条件等具体情况，按照最有利于未成年子女的原则判决；已满八周岁的子女，应当尊重其真实意愿。抚养费数额一般综合考虑子女的实际需要、父母双方的负担能力及当地实际生活水平确定。',
          en: 'A child under two is generally placed with the mother; for a child aged two or older, if the parents cannot agree, the court decides based on each parent’s capacity and circumstances, applying the principle of the child’s best interests; a child aged eight or older has their genuine wishes respected. Child support is generally set by weighing the child’s actual needs, each parent’s ability to pay, and the local standard of living.',
        },
      },
      {
        heading: { zh: '夫妻共同财产分割的基本原则', en: 'The Basic Principles for Dividing Marital Property' },
        body: {
          zh: '离婚时夫妻共同财产由双方协议处理，协议不成的，由法院根据财产的具体情况，按照照顾子女、女方和无过错方权益的原则判决。婚前个人财产、一方因人身损害获得的赔偿或补偿、遗嘱或赠与合同中确定只归一方的财产等，属于个人财产，不参与分割。因重婚、与他人同居、实施家庭暴力或有其他重大过错导致离婚的，无过错方有权请求损害赔偿。',
          en: 'Upon divorce, marital property is divided by agreement; absent agreement, the court decides based on the property’s specifics, applying the principles of protecting children, women, and the innocent spouse. Pre-marital personal property, compensation received for personal injury, and property designated for one spouse alone in a will or gift agreement remain personal property, excluded from division. Where divorce results from bigamy, cohabitation, domestic violence, or other serious fault, the innocent spouse may claim damages.',
        },
      },
    ],
    updatedAt: '2025-03-01',
    tags: ['离婚', '子女抚养', '财产分割', '损害赔偿'],
  },
  {
    id: 'guide-online-filing',
    title: { zh: '网上立案操作指南（人民法院在线服务）', en: 'How to File Online via the People’s Court Online Service Platform' },
    category: { zh: '立案指南', en: 'Filing Guide' },
    readMinutes: 6,
    summary: {
      zh: '详解通过人民法院在线服务平台或12368平台完成网上立案的具体操作步骤及常见问题处理。',
      en: 'A detailed walkthrough of filing a case online through the People’s Court Online Service Platform or the 12368 platform, plus fixes for common problems.',
    },
    sections: [
      {
        heading: { zh: '注册与实名认证', en: 'Registration and Real-Name Verification' },
        body: {
          zh: '首次使用人民法院在线服务平台的当事人需要通过手机号码注册账号，并完成实名认证：自然人需上传身份证正反面照片并进行人脸识别核验，法人或其他组织需上传营业执照并核验法定代表人身份信息。实名认证通过后方可进行网上立案、材料提交及案件进度查询等操作。',
          en: 'A first-time user of the People’s Court Online Service Platform must register with a mobile phone number and complete real-name verification: individuals upload photos of both sides of their ID card and complete facial recognition, while a company or organization uploads its business license and verifies the legal representative’s identity. Only after verification can a user file online, submit materials, or track case progress.',
        },
      },
      {
        heading: { zh: '选择法院与填写起诉信息', en: 'Selecting the Court and Entering Filing Information' },
        body: {
          zh: '认证通过后，当事人在平台选择拟起诉的法院，按系统提示填写原告、被告信息，选择案由，并在线填写或上传起诉状、证据材料。平台通常提供起诉状智能生成向导，当事人可根据提示逐项填写诉讼请求及事实理由，系统自动生成规范格式的起诉状供当事人确认后提交。',
          en: 'After verification, select the court to sue in, enter the plaintiff and defendant information as prompted, choose the cause of action, and fill in or upload the complaint and evidence online. The platform typically offers a smart complaint wizard, letting the user fill in claims and facts step by step, after which the system generates a properly formatted complaint for the user to confirm and submit.',
        },
      },
      {
        heading: { zh: '在线缴费与状态查询', en: 'Paying Fees Online and Tracking Status' },
        body: {
          zh: '法院审核通过予以立案后，系统将推送缴费通知，当事人可通过平台绑定的银行卡或第三方支付方式在线缴纳诉讼费。立案后，当事人可随时在平台查询案件排期、开庭时间、文书送达状态等信息，法院送达的电子诉讼文书也会同步推送至平台及绑定的手机号码。',
          en: 'Once the court reviews and accepts the filing, the system pushes a payment notice, which the party can pay online via a linked bank card or third-party payment method. After filing, the party can check case scheduling, hearing dates, and service status on the platform at any time, and electronic court documents are pushed simultaneously to the platform and the linked mobile number.',
        },
      },
      {
        heading: { zh: '常见问题：材料驳回与补正', en: 'Common Issues: Rejected Materials and Corrections' },
        body: {
          zh: '网上立案材料被退回补正的常见原因包括：上传的身份证明或营业执照已过期、诉讼请求表述不清晰、证据材料未按要求分类编号、被告地址信息不完整等。收到补正通知后，当事人应在指定期限内按要求逐项修改并重新提交，逾期未补正的，视为未提出申请。',
          en: 'Materials submitted online are commonly returned for correction because: the uploaded ID or business license has expired, the claims are unclear, the evidence was not categorized and numbered as required, or the defendant’s address is incomplete. Upon receiving a correction notice, the party should revise each item as instructed and resubmit within the specified period; failure to do so is treated as if no application was ever made.',
        },
      },
    ],
    updatedAt: '2025-01-30',
    tags: ['网上立案', '在线服务', '实名认证', '电子送达'],
  },
  {
    id: 'guide-limitation-period',
    title: { zh: '诉讼时效与中断', en: 'The Limitation Period and How It Is Interrupted' },
    category: { zh: '程序指引', en: 'Procedural Guidance' },
    readMinutes: 6,
    summary: {
      zh: '说明民事诉讼时效的一般规则、最长保护期限，以及权利人可采取的中断诉讼时效的具体方式。',
      en: 'Explains the general rules on limitation periods in civil litigation, the maximum protection period, and the specific ways a rights-holder can interrupt the running of time.',
    },
    sections: [
      {
        heading: { zh: '诉讼时效的一般期间', en: 'The General Limitation Period' },
        body: {
          zh: '向人民法院请求保护民事权利的诉讼时效期间一般为三年，自权利人知道或者应当知道权利受到损害以及义务人之日起计算。法律另有规定的，依照其规定，例如身体受到伤害要求赔偿的、国际货物买卖合同和技术进出口合同争议提起诉讼或者申请仲裁的时效期间均为四年。诉讼时效届满，义务人可以提出不履行义务的抗辩，但权利本身并不消灭。',
          en: 'The general limitation period for seeking judicial protection of a civil right is three years, running from when the rights-holder knew or should have known both that the right was infringed and who the obligor was. Where the law provides otherwise, that special provision applies — for example, a four-year period governs claims for personal injury compensation arising from certain contracts, and disputes over international sale-of-goods or technology import/export contracts. Once the period expires, the obligor may raise a defense of non-performance, though the underlying right itself is not extinguished.',
        },
      },
      {
        heading: { zh: '诉讼时效的最长保护期限', en: 'The Maximum Protection Period' },
        body: {
          zh: '权利受到损害超过二十年的，人民法院不予保护，但有特殊情况的，人民法院可以根据权利人的申请决定延长。该二十年期间自权利被侵害之日起计算，属于最长权利保护期限，不适用中止、中断的规则，与前述三年普通诉讼时效期间的计算方式不同，权利人应特别留意避免因时间跨度过长而丧失救济可能。',
          en: 'A court will not protect a right if more than twenty years have passed since the infringement, though in special circumstances the court may extend this upon application. This twenty-year period runs from the date of infringement, is the outer limit on protection, and is not subject to suspension or interruption — unlike the three-year general limitation period discussed above — so rights-holders should be especially mindful of avoiding forfeiture over long time spans.',
        },
      },
      {
        heading: { zh: '诉讼时效中断的法定事由', en: 'Statutory Grounds for Interrupting the Limitation Period' },
        body: {
          zh: '权利人向义务人提出履行请求，义务人同意履行义务，权利人提起诉讼或者申请仲裁，或者与提起诉讼、申请仲裁具有同等效力的其他情形，均可导致诉讼时效中断，从中断、有关程序终结时起，诉讼时效期间重新计算。实践中，向对方发送书面催告函、通过微信或短信提出履行要求、对方作出部分还款或书面承诺等，均属于常见的中断事由。',
          en: 'The limitation period is interrupted if the rights-holder demands performance from the obligor, the obligor agrees to perform, the rights-holder files suit or seeks arbitration, or another circumstance with equivalent effect occurs; the period then restarts from the interruption or the conclusion of the related proceeding. In practice, common interrupting acts include sending a written demand letter, requesting performance via WeChat or text message, or the obligor making a partial payment or written acknowledgment.',
        },
      },
    ],
    updatedAt: '2025-02-05',
    tags: ['诉讼时效', '时效中断', '最长保护期限'],
  },
  {
    id: 'guide-asset-preservation',
    title: { zh: '财产保全申请', en: 'Applying for Asset Preservation' },
    category: { zh: '程序指引', en: 'Procedural Guidance' },
    readMinutes: 7,
    summary: {
      zh: '介绍诉前及诉中财产保全的申请条件、担保要求及常见操作流程，帮助权利人防止对方转移财产。',
      en: 'Introduces the conditions, security requirements, and typical procedure for pre-litigation and during-litigation asset preservation, helping a claimant prevent asset dissipation.',
    },
    sections: [
      {
        heading: { zh: '诉前保全与诉中保全的区别', en: 'The Difference Between Pre-Litigation and During-Litigation Preservation' },
        body: {
          zh: '诉前财产保全是指起诉前因情况紧急，不立即申请保全将使权利人合法权益受到难以弥补的损害，向被申请人住所地或者财产所在地法院提出的保全申请，申请人应当在法院采取保全措施后三十日内提起诉讼或者申请仲裁；诉中财产保全则是在案件受理后、判决生效前提出的保全申请，由受理案件的法院审查。',
          en: 'Pre-litigation asset preservation applies where, before filing suit, urgent circumstances mean that a delay would cause irreparable harm to the claimant’s rights; the application is made to the court where the respondent resides or the property is located, and the applicant must file suit or seek arbitration within thirty days of the preservation order. During-litigation preservation is instead sought after the case has been accepted but before judgment takes effect, and is reviewed by the court hearing the case.',
        },
      },
      {
        heading: { zh: '申请保全需要提供担保', en: 'A Preservation Application Generally Requires Security' },
        body: {
          zh: '申请财产保全的，人民法院可以责令申请人提供相应的担保，不提供担保的，裁定驳回申请。担保方式包括现金担保、保险公司保函（诉讼财产保全责任保险）、银行保函或以其他财产提供担保等，其中保险公司保函因资金占用成本较低，近年来被广泛采用。担保数额一般与保全财产的价值相当。',
          en: 'A court may require an applicant for asset preservation to provide corresponding security, and will deny the application without it. Forms of security include a cash deposit, an insurance company guarantee (litigation asset-preservation liability insurance), a bank guarantee, or other property offered as security; insurance guarantees have become widely used in recent years due to their lower capital cost. The security amount generally matches the value of the assets to be preserved.',
        },
      },
      {
        heading: { zh: '保全的常见财产类型', en: 'Common Types of Assets Subject to Preservation' },
        body: {
          zh: '常见可申请保全的财产包括银行存款、股权、不动产、车辆、应收账款以及知识产权等。申请人应尽可能提供被申请人财产的具体线索，如银行账号、不动产坐落及权属登记信息、车辆牌照等，以提高法院查控效率；对于财产线索掌握有限的情形，也可以委托法院通过网络执行查控系统进行查询。',
          en: 'Assets commonly subject to preservation include bank deposits, equity interests, real property, vehicles, accounts receivable, and intellectual property. The applicant should provide as much specific information as possible about the respondent’s assets — bank account numbers, real property location and registration details, vehicle plates — to speed up the court’s enforcement inquiry; where such leads are limited, the court can also be asked to search through its online enforcement inquiry system.',
        },
      },
    ],
    updatedAt: '2025-01-08',
    tags: ['财产保全', '诉前保全', '担保', '强制执行'],
  },
  {
    id: 'guide-service-address',
    title: { zh: '送达地址确认书', en: 'The Confirmation of Service Address Form' },
    category: { zh: '文书写作', en: 'Document Drafting' },
    readMinutes: 5,
    summary: {
      zh: '说明送达地址确认书的法律意义、填写要求以及不填写或提供虚假地址可能产生的法律后果。',
      en: 'Explains the legal significance of the Confirmation of Service Address form, how to fill it out, and the consequences of failing to submit one or providing a false address.',
    },
    sections: [
      {
        heading: { zh: '送达地址确认书的法律意义', en: 'The Legal Significance of the Form' },
        body: {
          zh: '送达地址确认书是当事人向法院确认用于接收诉讼文书的地址、联系方式，一旦签署即产生法律约束力：法院按照确认的地址邮寄或送达的诉讼文书，即使当事人实际未收到，也视为已经送达，由此产生的法律后果由当事人自行承担。因此当事人务必审慎填写，并及时告知法院地址变更情况。',
          en: 'The Confirmation of Service Address form is where a party confirms with the court the address and contact details for receiving legal documents; once signed, it is legally binding — documents mailed or delivered to the confirmed address are deemed served even if the party never actually receives them, with the resulting consequences borne by the party. Litigants should therefore fill it in carefully and promptly notify the court of any address change.',
        },
      },
      {
        heading: { zh: '应当填写的具体内容', en: 'What Must Be Filled In' },
        body: {
          zh: '送达地址确认书应载明当事人姓名或名称、送达地址（具体到门牌号）、邮政编码、指定接收人姓名及联系电话，并可以同时留存电子邮箱、传真号码等作为辅助送达方式。当事人为法人或其他组织的，还应载明经办人及联系方式，确保诉讼文书能够及时转交至有权处理案件事务的人员。',
          en: 'The form should state the party’s name, the service address (down to the unit number), the postal code, the designated recipient’s name and phone number, and may also include an email address or fax number as a supplementary channel. For a company or organization, the handling contact person and their details should also be provided, ensuring documents reach whoever is authorized to handle the matter.',
        },
      },
      {
        heading: { zh: '未提交或地址不实的法律后果', en: 'Consequences of Not Submitting the Form or Providing a False Address' },
        body: {
          zh: '当事人拒绝提供或者提供虚假送达地址的，其住所地为送达地址；当事人变更送达地址未及时告知法院的，以变更前的地址作为送达地址视为送达。为避免因送达问题导致缺席审理或丧失上诉期限，当事人应当主动、准确地填写并及时更新送达地址确认书。',
          en: 'A party that refuses to provide, or provides a false, service address has its registered residence treated as the service address; a party that changes address without promptly notifying the court is deemed served at the prior address. To avoid a default hearing or losing the appeal window over a service issue, a party should proactively and accurately complete the form and promptly update it.',
        },
      },
    ],
    updatedAt: '2025-01-19',
    tags: ['送达地址', '文书送达', '缺席审理'],
  },
  {
    id: 'guide-default-judgment-enforcement',
    title: { zh: '缺席判决与执行', en: 'Default Judgment and Enforcement' },
    category: { zh: '程序指引', en: 'Procedural Guidance' },
    readMinutes: 8,
    summary: {
      zh: '介绍被告拒不到庭时法院缺席判决的适用条件，以及判决生效后申请强制执行的具体流程与常见执行措施。',
      en: 'Introduces when a court may render a default judgment against an absent defendant, and the procedure and common measures for enforcing a judgment once it takes effect.',
    },
    sections: [
      {
        heading: { zh: '缺席判决的适用条件', en: 'Conditions for a Default Judgment' },
        body: {
          zh: '被告经合法传唤，无正当理由拒不到庭的，或者未经法庭许可中途退庭的，人民法院可以缺席判决。适用缺席判决的前提是法院已经依法完成送达程序，包括直接送达、留置送达、电子送达或公告送达等方式，确保被告已经知悉或应当知悉诉讼的存在，从而保障其诉讼权利未被实质剥夺。',
          en: 'If a defendant, having been lawfully summoned, refuses to appear without justification, or leaves the courtroom mid-hearing without the court’s permission, the court may render a default judgment. This presupposes the court has already lawfully completed service — by direct service, service by leaving the documents, electronic service, or service by public notice — ensuring the defendant knew or should have known of the proceeding, so their procedural rights are not substantively deprived.',
        },
      },
      {
        heading: { zh: '判决生效后申请强制执行的期限', en: 'The Deadline for Applying for Enforcement After Judgment Takes Effect' },
        body: {
          zh: '发生法律效力的民事判决、裁定，当事人必须履行，一方拒绝履行的，对方当事人可以向人民法院申请执行。申请执行的期间为二年，从法律文书规定履行期间的最后一日起计算；法律文书规定分期履行的，从规定的每次履行期间的最后一日起计算。逾期申请的，除有中止、中断时效的法定事由外，法院不予受理执行申请。',
          en: 'Once a civil judgment or ruling takes legal effect, the parties must comply, and if one refuses, the other may apply for enforcement. The application period is two years, running from the last day of the performance period specified in the legal instrument, or, for staged performance, from the last day of each stage’s period. A court will not accept a late application absent a statutory ground for suspending or interrupting that period.',
        },
      },
      {
        heading: { zh: '常见的强制执行措施', en: 'Common Enforcement Measures' },
        body: {
          zh: '执行法院可以采取查询、冻结、划拨被执行人的存款，扣押、拍卖、变卖被执行人的财产，扣留、提取被执行人应当履行义务部分的收入，将被执行人纳入失信被执行人名单并限制高消费，以及司法拘留、罚款等强制措施。申请执行人应尽量向法院提供被执行人的财产线索，配合执行法院提高执行效率。',
          en: 'An enforcement court may query, freeze, or transfer the debtor’s bank deposits, seize, auction, or sell the debtor’s property, withhold or garnish the portion of income owed, place the debtor on the list of dishonest judgment debtors and restrict high-value spending, and impose judicial detention or fines. The applicant should provide the court with as many leads on the debtor’s assets as possible to improve enforcement efficiency.',
        },
      },
      {
        heading: { zh: '被执行人无财产可供执行时的处理', en: 'When the Debtor Has No Assets to Enforce Against' },
        body: {
          zh: '经过财产调查确无财产可供执行的，法院可以裁定终结本次执行程序，但该裁定并不消灭申请执行人的债权，申请执行人发现被执行人有可供执行财产的，可以随时申请恢复执行，且不受二年申请执行时效的限制。终结本次执行程序期间，被执行人仍将被纳入失信名单并受到相应信用惩戒。',
          en: 'If an asset investigation confirms the debtor has nothing to enforce against, the court may rule to conclude the current enforcement round; this ruling does not extinguish the creditor’s claim, and the creditor may apply to resume enforcement at any time upon discovering enforceable assets, unconstrained by the two-year application period. During this conclusion period, the debtor remains on the dishonest-debtor list and subject to corresponding credit sanctions.',
        },
      },
    ],
    updatedAt: '2025-02-14',
    tags: ['缺席判决', '强制执行', '失信被执行人', '终本程序'],
  },
]
