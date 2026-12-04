import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock3,
  ShieldAlert,
} from 'lucide-react'
import clsx from 'clsx'
import type { Evaluation, SendStatus } from '../types'
import { statusMeta } from '../lib/labels'
import { humanRiyadh, relativeTime } from '../lib/time'
import { Badge } from './ui'

const statusIcons: Record<SendStatus, typeof CheckCircle2> = {
  ready: CheckCircle2,
  caution: AlertTriangle,
  blocked: Ban,
}

const statusClasses: Record<
  SendStatus,
  { icon: string; panel: string; text: string; dot: string }
> = {
  ready: {
    icon: 'text-[#2d6a4f]',
    panel: 'border-[#c8ded1] bg-[#f1f8f4]',
    text: 'text-[#23543e]',
    dot: 'bg-[#2d6a4f]',
  },
  caution: {
    icon: 'text-[#a86a12]',
    panel: 'border-[#ecd6a8] bg-[#fdf7e9]',
    text: 'text-[#7a4d0c]',
    dot: 'bg-[#b7791f]',
  },
  blocked: {
    icon: 'text-[#9f3a2d]',
    panel: 'border-[#ecc8bf] bg-[#fdf2ef]',
    text: 'text-[#833024]',
    dot: 'bg-[#9f3a2d]',
  },
}

export function StatusBadge({
  status,
  size = 'md',
}: {
  status: SendStatus
  size?: 'sm' | 'md'
}) {
  const meta = statusMeta[status]
  const Icon = statusIcons[status]
  const classes = statusClasses[status]
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        classes.panel,
        classes.text,
        size === 'sm'
          ? 'px-2 py-0.5 text-[11px]'
          : 'px-2.5 py-1 text-[12px]',
      )}
    >
      <Icon size={size === 'sm' ? 12 : 14} />
      {meta.label}
    </span>
  )
}

export function EvaluationCard({
  evaluation,
  now,
  compact = false,
}: {
  evaluation: Evaluation
  now: Date
  compact?: boolean
}) {
  const meta = statusMeta[evaluation.status]
  const classes = statusClasses[evaluation.status]
  const Icon = statusIcons[evaluation.status]

  return (
    <div
      className={clsx(
        'rounded-2xl border p-4',
        classes.panel,
        compact ? 'sm:p-4' : 'sm:p-5',
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={clsx(
            'mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/70',
            classes.icon,
          )}
        >
          <Icon size={19} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className={clsx('text-sm font-semibold', classes.text)}>
              {meta.label}
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] text-ink/50">
              <Clock3 size={12} />
              {humanRiyadh(now)} · 利雅得
            </span>
          </div>
          <p className="mt-1 text-[13px] leading-6 text-ink/65">
            {evaluation.hits.length === 0
              ? meta.description
              : evaluation.hits.map((hit) => hit.message).join('；')}
          </p>

          {evaluation.nextSafeAt ? (
            <p className="mt-2 text-[12px] leading-5 text-ink/60">
              下一个安全窗口：
              <span className={clsx('font-semibold', classes.text)}>
                {humanRiyadh(evaluation.nextSafeAt)}
              </span>
              <span className="ml-1 text-ink/40">
                （{relativeTime(evaluation.nextSafeAt)}）
              </span>
            </p>
          ) : null}

          {!compact && evaluation.hits.length > 0 ? (
            <div className="mt-3 flex flex-col gap-1.5">
              {evaluation.hits.map((hit) => (
                <div
                  key={`${hit.ruleId}-${hit.message}`}
                  className="flex items-start gap-2 text-[12px] leading-5 text-ink/60"
                >
                  <span
                    className={clsx(
                      'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full',
                      hit.severity === 'hard'
                        ? 'bg-[#9f3a2d]'
                        : 'bg-[#b7791f]',
                    )}
                  />
                  <span>
                    {hit.message}
                    <Badge
                      tone={hit.severity === 'hard' ? 'red' : 'amber'}
                      className="ml-1.5"
                    >
                      {hit.severity === 'hard' ? '硬规则' : '软提醒'}
                    </Badge>
                  </span>
                </div>
              ))}
            </div>
          ) : null}

          {!evaluation.prayerKnown ? (
            <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#833024]">
              <ShieldAlert size={12} />
              礼拜时间未知，已降级为建议避开，不会静默放行。
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
