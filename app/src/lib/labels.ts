import type {
  RiskLevel,
  SendStatus,
  Stage,
  TemplateStage,
  Variant,
} from '../types'

export const stageLabels: Record<Stage, string> = {
  new: '新线索',
  greeted: '已寒暄',
  intro: '已发简介',
  consented: '已同意收链接',
  quoted: '已报价',
  paid: '已成交',
  paused: '已暂停',
}

export const templateStageLabels: Record<TemplateStage, string> = {
  greet: '寒暄',
  intro: '引出电子书',
  ask_consent: '请求发简介',
  buy: '请求购买',
  price: '报价与支付',
  send_link: '发送链接',
  thanks: '收尾感谢',
  follow_up_3d: '3 天轻跟进',
  follow_up_7d: '7 天轻跟进',
}

export const variantLabels: Record<Variant, string> = {
  msa: '标准阿语',
  saudi: '沙特口语',
}

export const riskLabels: Record<RiskLevel, string> = {
  low: '低风险',
  medium: '中风险',
  high: '高风险',
}

export const statusMeta: Record<
  SendStatus,
  {
    label: string
    short: string
    description: string
    tone: 'green' | 'amber' | 'red'
  }
> = {
  ready: {
    label: '可现在发',
    short: '可发',
    description: '当前时段未命中禁发或谨慎规则',
    tone: 'green',
  },
  caution: {
    label: '谨慎发送',
    short: '谨慎',
    description: '命中软规则，可发送但建议说明理由',
    tone: 'amber',
  },
  blocked: {
    label: '禁发 / 等待',
    short: '禁发',
    description: '命中硬规则，当前不可发送',
    tone: 'red',
  },
}

export const recommendedTemplateStage: Record<Stage, TemplateStage> = {
  new: 'greet',
  greeted: 'intro',
  intro: 'ask_consent',
  consented: 'send_link',
  quoted: 'buy',
  paid: 'thanks',
  paused: 'follow_up_7d',
}
