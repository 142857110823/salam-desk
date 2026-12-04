import {
  ClipboardCheck,
  Copy,
  Eye,
  EyeOff,
  ShieldAlert,
} from 'lucide-react'
import { useState } from 'react'
import type { Product, Template } from '../types'
import {
  templateStageLabels,
  riskLabels,
  variantLabels,
} from '../lib/labels'
import {
  copyText,
  renderTemplate,
  sampleVariables,
} from '../lib/templates'
import { Badge, Button } from './ui'

const riskTone = {
  low: 'neutral',
  medium: 'amber',
  high: 'red',
} as const

export function TemplateCard({
  template,
  product,
}: {
  template: Template
  product?: Product
}) {
  const [showTranslit, setShowTranslit] = useState(false)
  const [copied, setCopied] = useState(false)
  const needsLink = template.variables.includes('link')
  const canCopy = !needsLink || Boolean(product?.checkoutUrl)

  const handleCopy = async () => {
    if (!canCopy) return
    const text = renderTemplate(template, sampleVariables(product))
    const ok = await copyText(text)
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    }
  }

  return (
    <article className="flex flex-col rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 shadow-[0_10px_30px_-24px_rgba(23,35,31,0.35)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold leading-5 text-ink">
            {template.title}
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge tone="teal">{templateStageLabels[template.stage]}</Badge>
            <Badge tone="sand">{variantLabels[template.variant]}</Badge>
            <Badge tone={riskTone[template.riskLevel]}>
              {riskLabels[template.riskLevel]}
            </Badge>
          </div>
        </div>
        <Badge tone="neutral">
          <ShieldAlert size={11} />
          AI 起草
        </Badge>
      </div>

      <div className="mt-4 rounded-xl bg-[#f7f2e9] px-3.5 py-3">
        <p
          dir="rtl"
          lang="ar"
          className="font-arabic text-[20px] leading-[2.1] text-ink"
        >
          {template.bodyAr}
        </p>
      </div>

      <p className="mt-3 text-[12px] leading-5 text-ink/65">
        {template.bodyZh}
      </p>

      <button
        type="button"
        onClick={() => setShowTranslit((value) => !value)}
        className="mt-2 inline-flex items-center gap-1 self-start text-[11px] font-medium text-ink/45 transition-colors hover:text-ink/70"
      >
        {showTranslit ? <EyeOff size={12} /> : <Eye size={12} />}
        {showTranslit ? '隐藏拉丁转写' : '查看拉丁转写'}
      </button>
      {showTranslit ? (
        <p className="mt-1.5 rounded-lg bg-black/[0.03] px-2.5 py-2 text-[11px] leading-5 text-ink/55">
          {template.translit}
        </p>
      ) : null}

      {template.variables.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {template.variables.map((variable) => (
            <span
              key={variable}
              className="rounded-md bg-[#eef3f0] px-1.5 py-0.5 font-mono text-[10px] text-[#0e5148]"
            >
              {`{{${variable}}}`}
            </span>
          ))}
        </div>
      ) : null}

      {template.note ? (
        <p className="mt-3 border-l-2 border-[#e2d6c0] pl-2.5 text-[11px] leading-5 text-ink/45">
          {template.note}
        </p>
      ) : null}

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#f0e9dd] pt-3">
        <span className="text-[11px] leading-4 text-ink/40">
          {needsLink && !product?.checkoutUrl
            ? '请先在产品页填写安全支付链接'
            : 'AI 起草，发送前请自行核对'}
        </span>
        <Button
          size="sm"
          variant={canCopy ? 'primary' : 'secondary'}
          disabled={!canCopy}
          onClick={handleCopy}
        >
          {copied ? <ClipboardCheck size={14} /> : <Copy size={14} />}
          {copied ? '已复制示例' : '复制示例'}
        </Button>
      </div>
    </article>
  )
}
