import type { Draft } from '../types'

const d = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

export const seedDrafts: Draft[] = [
  {
    id: 'seed-lending', title: '王建国与李明民间借贷纠纷案', caseTypeId: 'private-lending',
    parties: [
      { id: 'p1', role: 'plaintiff', kind: 'natural', name: '王建国', gender: '男', birthDate: '1978-06-15', ethnicity: '汉族', idNumber: '110105197806151234', address: '北京市朝阳区建国路 88 号院 3 号楼 1201 室', phone: '138 0101 2345' },
      { id: 'p2', role: 'defendant', kind: 'natural', name: '李明', gender: '男', birthDate: '1985-11-02', ethnicity: '汉族', idNumber: '110108198511025678', address: '北京市朝阳区望京西园四区 415 号楼 2 单元 801 室', phone: '139 0100 8765' },
    ],
    region: { province: '110000', city: '110100', district: '110105' }, courtId: 'bj-chaoyang',
    claims: ['判令被告向原告偿还借款本金人民币{amount}元（大写：{amountUpper}）；', '判令被告支付自{date}起至实际清偿之日止的逾期利息（以{amount}元为基数，按全国银行间同业拆借中心公布的一年期贷款市场报价利率计算）；', '本案诉讼费用由被告承担。'],
    amount: 300000, facts: '',
    timeline: [
      { id: 't1', date: '2023-03-10', title: '被告因资金周转需要向原告借款', detail: '双方签订《借款协议》，约定借款人民币 30 万元，借期一年，年利率 6%' },
      { id: 't2', date: '2023-03-12', title: '原告通过银行转账向被告支付借款', detail: '原告自中国工商银行账户向被告账户转账 30 万元，被告出具收条' },
      { id: 't3', date: '2024-03-10', title: '借款到期，被告未按约还款', detail: '被告仅支付利息至 2023 年 12 月，此后未再付息，本金分文未还' },
      { id: 't4', date: '2024-05-20', title: '原告多次催告', detail: '原告通过微信、电话催告并发送书面《催款函》，被告承认欠款但以资金困难为由拖延' },
    ],
    evidence: [
      { id: 'e1', name: '《借款协议》原件', source: '原告持有', purpose: '双方借贷关系成立及借款金额、期限、利率的约定' },
      { id: 'e2', name: '银行转账凭证', source: '中国工商银行出具', purpose: '原告已实际交付借款 30 万元' },
      { id: 'e3', name: '微信聊天记录及催款函', source: '原告手机及邮寄凭证', purpose: '原告多次催告，被告认可欠款事实' },
    ],
    statuteIds: ['mfd-667', 'mfd-675', 'mfd-676', 'mfd-680', 'mjjd-25', 'mssf-24'],
    status: 'ready', createdAt: d(12), updatedAt: d(2), step: 4,
  },
  {
    id: 'seed-labor', title: '陈晓雯与某某科技有限公司劳动争议案', caseTypeId: 'labor-dispute',
    parties: [
      { id: 'p1', role: 'plaintiff', kind: 'natural', name: '陈晓雯', gender: '女', birthDate: '1992-04-08', ethnicity: '汉族', idNumber: '310115199204082244', address: '上海市浦东新区张江路 1388 弄 12 号 602 室', phone: '136 2188 6677' },
      { id: 'p2', role: 'defendant', kind: 'legal', name: '上海某某科技有限公司', address: '上海市浦东新区祖冲之路 2290 弄 1 号楼 5 层', creditCode: '91310115MA1K3XXXXX', legalRep: '张某', position: '执行董事', phone: '021-5080 XXXX' },
    ],
    region: { province: '310000', city: '310100', district: '310115' }, courtId: 'sh-pudong',
    claims: ['判令被告支付违法解除劳动合同赔偿金人民币{amount}元；', '判令被告支付 2024 年 10 月至 12 月拖欠工资人民币 45,000 元；', '本案诉讼费用由被告承担。'],
    amount: 96000, facts: '',
    timeline: [
      { id: 't1', date: '2021-07-01', title: '原告入职被告公司', detail: '担任产品经理，签订三年期劳动合同，月工资 15,000 元' },
      { id: 't2', date: '2024-12-20', title: '被告单方解除劳动合同', detail: '以“组织架构调整”为由口头通知原告离职，未支付经济补偿，且拖欠 10–12 月工资' },
      { id: 't3', date: '2025-01-15', title: '原告申请劳动仲裁', detail: '向上海市浦东新区劳动人事争议仲裁委员会申请仲裁' },
      { id: 't4', date: '2025-04-02', title: '仲裁裁决作出', detail: '仲裁委仅支持拖欠工资，未支持赔偿金，原告不服，依法起诉' },
    ],
    evidence: [
      { id: 'e1', name: '《劳动合同》', source: '原告持有', purpose: '劳动关系存续及工资标准' },
      { id: 'e2', name: '工资银行流水', source: '中国建设银行', purpose: '月工资标准及被告拖欠工资的事实' },
      { id: 'e3', name: '仲裁裁决书', source: '浦东新区劳动人事争议仲裁委员会', purpose: '本案已经仲裁前置程序' },
    ],
    statuteIds: ['ldht-30', 'ldht-47', 'ldht-48', 'ldht-87', 'ldzc-48'],
    status: 'draft', createdAt: d(6), updatedAt: d(1), step: 3,
  },
  {
    id: 'seed-lease', title: '周婷与赵强房屋租赁合同纠纷案', caseTypeId: 'lease',
    parties: [
      { id: 'p1', role: 'plaintiff', kind: 'natural', name: '周婷', gender: '女', birthDate: '1988-09-21', ethnicity: '汉族', address: '广州市天河区珠江新城华穗路 406 号 2803 房', phone: '135 3020 9988' },
      { id: 'p2', role: 'defendant', kind: 'natural', name: '赵强', gender: '男', birthDate: '1990-02-14', ethnicity: '汉族', address: '广州市天河区天河北路 689 号 1506 房', phone: '' },
    ],
    region: { province: '440000', city: '440100', district: '440106' }, courtId: 'gd-gz-tianhe',
    claims: [], amount: 42000, facts: '',
    timeline: [
      { id: 't1', date: '2024-01-05', title: '双方签订《房屋租赁合同》', detail: '租期两年，月租金 7,000 元，押金 14,000 元' },
      { id: 't2', date: '2024-09-01', title: '被告开始拖欠租金', detail: '自 2024 年 9 月起累计拖欠 6 个月租金共 42,000 元' },
    ],
    evidence: [], statuteIds: [],
    status: 'draft', createdAt: d(3), updatedAt: d(0.2), step: 3,
  },
  {
    id: 'seed-traffic', title: '刘洋与孙某、某保险公司机动车交通事故责任纠纷案', caseTypeId: 'traffic-accident',
    parties: [
      { id: 'p1', role: 'plaintiff', kind: 'natural', name: '刘洋', gender: '男', birthDate: '1995-12-03', ethnicity: '汉族', address: '杭州市西湖区文三路 478 号 9 幢 302 室', phone: '158 5712 3344' },
      { id: 'p2', role: 'defendant', kind: 'natural', name: '孙某', gender: '男', ethnicity: '汉族', address: '杭州市西湖区古墩路 701 号 1102 室' },
      { id: 'p3', role: 'defendant', kind: 'legal', name: '某某财产保险股份有限公司杭州中心支公司', address: '杭州市西湖区教工路 18 号', legalRep: '李某', position: '总经理' },
    ],
    region: { province: '330000', city: '330100', district: '330106' }, courtId: 'zj-hz-xihu',
    claims: [], amount: 186500, facts: '',
    timeline: [
      { id: 't1', date: '2025-02-18', title: '交通事故发生', detail: '被告孙某驾驶小型轿车与原告驾驶的电动自行车相撞，原告受伤' },
      { id: 't2', date: '2025-02-25', title: '交警出具《道路交通事故认定书》', detail: '认定孙某负事故全部责任' },
      { id: 't3', date: '2025-05-10', title: '原告治疗终结', detail: '住院 21 天，经鉴定构成十级伤残' },
    ],
    evidence: [{ id: 'e1', name: '《道路交通事故认定书》', source: '杭州市公安局交通警察支队', purpose: '事故经过及责任认定' }],
    statuteIds: ['mfd-1165', 'mfd-1179', 'mfd-1213', 'dljt-76'],
    status: 'filed', createdAt: d(40), updatedAt: d(20), step: 4,
  },
]
