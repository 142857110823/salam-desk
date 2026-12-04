import {
  ChevronRight,
  Clock3,
  MessageSquare,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Evaluation, Lead } from '../types'
import { stageLabels, variantLabels } from '../lib/labels'
import { humanRiyadh, relativeTime } from '../lib/time'
import { StatusBadge } from './StatusBadge'
import { Badge, Button } from './ui'

export function LeadCard({
  lead,
  evaluation,
  onSend,
}: {
  lead: Lead
  evaluation: Evaluation
  onSend: () => void
}) {
  const firstReason = evaluation.hits[0]?.message

  return (
    <article className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 shadow-[0_10px_30px_-24px_rgba(23,35,31,0.35)] transition-colors hover:border-[#cfc3b1]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-semibold tracking-tight text-ink">
            {lead.name}
          </h3>
          <p className="mt-0.5 text-[12px] text-ink/50">
            {stageLabels[lead.stage]} · {variantLabels[lead.variant]} ·{' '}
            {lead.country}
          </p>
        </div>
        <StatusBadge status={evaluation.status} size="sm" />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {lead.consentToLink ? (
          <Badge tone="green">
            <ShieldCheck size={11} />
            已同意收链接
          </Badge>
        ) : (
          <Badge tone="neutral">
            <ShieldOff size={11} />
            未同意收链接
          </Badge>
        )}
        {lead.doNotDisturb ? <Badge tone="red">免打扰</Badge> : null}
        {lead.lastContactAt ? (
          <Badge tone="neutral">
            <Clock3 size={11} />
            上次联系 {relativeTime(lead.lastContactAt)}
          </Badge>
        ) : (
          <Badge tone="sand">尚未联系</Badge>
        )}
      </div>

      {firstReason ? (
        <p className="mt-3 line-clamp-2 text-[12px] leading-5 text-ink/55">
          {firstReason}
        </p>
      ) : null}

      <div className="mt-3 border-t border-[#f0e9dd] pt-2.5">
        <p className="text-[11px] text-ink/40">
          {lead.nextActionAt
            ? `下次动作 ${humanRiyadh(lead.nextActionAt)}`
            : '未设置下次动作'}
        </p>
        <div className="mt-2 flex items-center justify-end gap-1.5">
          <Link
            to={`/lead/${lead.id}`}
            className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[12px] font-medium text-ink/60 transition-colors hover:bg-black/[0.04] hover:text-ink"
          >
            查看
            <ChevronRight size={14} />
          </Link>
          <Button size="sm" className="shrink-0 whitespace-nowrap" onClick={onSend}>
            <MessageSquare size={14} />
            发送话术
          </Button>
        </div>
      </div>
    </article>
  )
}
