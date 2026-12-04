import {
  ArrowRight,
  CalendarClock,
  CircleDollarSign,
  MessageCircle,
  Plus,
  Send,
  ShieldAlert,
} from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Evaluation, Lead, Rule } from '../types'
import { db } from '../db/database'
import { useNow } from '../hooks/useNow'
import { evaluateAt, getTodayPrayerWindows } from '../lib/rules'
import {
  formatRiyadh,
  humanRiyadh,
  isDue,
  isWithinLastDays,
} from '../lib/time'
import { LeadCard } from '../components/LeadCard'
import { PageHeader } from '../components/PageHeader'
import { SendFlow } from '../components/SendFlow'
import { EvaluationCard } from '../components/StatusBadge'
import { Badge, EmptyState, SectionTitle } from '../components/ui'

function evaluateLead(
  lead: Lead,
  now: Date,
  rules: Rule[],
  strictness: 'normal' | 'strict',
): Evaluation {
  const evaluation = evaluateAt(now, rules, strictness)
  if (!lead.doNotDisturb) return evaluation
  return {
    ...evaluation,
    status: 'blocked',
    hits: [
      {
        ruleId: 'dnd',
        label: '免打扰',
        severity: 'hard',
        message: '该客户被标记为免打扰，当前不可发送',
      },
      ...evaluation.hits,
    ],
  }
}

function Stat({
  label,
  value,
  icon,
  tone = 'neutral',
}: {
  label: string
  value: number
  icon: ReactNode
  tone?: 'neutral' | 'green' | 'red' | 'teal'
}) {
  const toneClass =
    tone === 'green'
      ? 'text-[#2d6a4f]'
      : tone === 'red'
        ? 'text-[#9f3a2d]'
        : tone === 'teal'
          ? 'text-[#0e5148]'
          : 'text-ink'
  return (
    <div className="rounded-xl border border-[#eee6d9] bg-white px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] text-ink/45">{label}</p>
        <span className="text-ink/30">{icon}</span>
      </div>
      <p className={`mt-1 text-[22px] font-semibold tabular-nums ${toneClass}`}>
        {value}
      </p>
    </div>
  )
}

export function TodayPage() {
  const now = useNow(30_000)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)

  const leads = useLiveQuery(
    () => db.leads.filter((lead) => !lead.deletedAt).toArray(),
    [],
    [],
  )
  const templates = useLiveQuery(() => db.templates.toArray(), [], [])
  const rules = useLiveQuery(() => db.rules.toArray(), [], [])
  const products = useLiveQuery(() => db.products.toArray(), [], [])
  const settings = useLiveQuery(
    () => db.settings.toArray().then((items) => items[0]),
    [],
    undefined,
  )
  const logs = useLiveQuery(() => db.messageLogs.toArray(), [], [])
  const orders = useLiveQuery(() => db.orders.toArray(), [], [])

  const strictness = settings?.strictness ?? 'normal'

  const { ready, caution, blocked, waiting } = useMemo(() => {
    const active = leads.filter(
      (lead) => lead.stage !== 'paid' && lead.stage !== 'paused',
    )
    const readyItems: Array<{ lead: Lead; evaluation: Evaluation }> = []
    const cautionItems: Array<{ lead: Lead; evaluation: Evaluation }> = []
    const blockedItems: Array<{ lead: Lead; evaluation: Evaluation }> = []
    const waitingItems: Array<{ lead: Lead; evaluation: Evaluation }> = []

    for (const lead of active) {
      const evaluation = evaluateLead(lead, now, rules, strictness)
      const due = isDue(lead.nextActionAt, now)
      if (!due) {
        waitingItems.push({ lead, evaluation })
      } else if (evaluation.status === 'ready') {
        readyItems.push({ lead, evaluation })
      } else if (evaluation.status === 'caution') {
        cautionItems.push({ lead, evaluation })
      } else {
        blockedItems.push({ lead, evaluation })
      }
    }

    const byNextAction = (
      a: { lead: Lead },
      b: { lead: Lead },
    ) =>
      new Date(a.lead.nextActionAt ?? 0).getTime() -
      new Date(b.lead.nextActionAt ?? 0).getTime()

    return {
      ready: readyItems.sort(byNextAction),
      caution: cautionItems.sort(byNextAction),
      blocked: blockedItems.sort(byNextAction),
      waiting: waitingItems.sort(byNextAction),
    }
  }, [leads, now, rules, strictness])

  const sentThisWeek = logs.filter(
    (log) => log.confirmedSent && isWithinLastDays(log.sentAt, 7, now),
  ).length
  const repliesThisWeek = leads.filter((lead) =>
    isWithinLastDays(lead.lastReplyAt, 7, now),
  ).length
  const paidThisWeek = orders.filter(
    (order) =>
      order.status === 'paid' && isWithinLastDays(order.paidAt, 7, now),
  ).length
  const overridesThisWeek = logs.filter(
    (log) =>
      log.gateResult === 'override' && isWithinLastDays(log.sentAt, 7, now),
  ).length

  const globalEvaluation = evaluateAt(now, rules, strictness)
  const totalDue = ready.length + caution.length + blocked.length
  const prayer = getTodayPrayerWindows(now)
  const nextPrayer = prayer.windows.find((window) => window.end > now)

  return (
    <div>
      <PageHeader
        title="今日行动台"
        description="先看利雅得时间，再决定联系谁。所有发送都由你手动完成，应用不自动发消息。"
        actions={
          <>
            <Link
              to="/desk/calendar"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#d9cfbf] bg-white px-3 text-[13px] font-medium text-ink transition-colors hover:bg-[#f6f1e8]"
            >
              <CalendarClock size={14} />
              查看规则
            </Link>
            <Link
              to="/desk/leads"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0e5a50] px-3 text-[13px] font-medium text-white transition-colors hover:bg-[#0b4b43]"
            >
              <Plus size={14} />
              客户与新增
            </Link>
          </>
        }
      />

      <div className="grid items-start gap-3 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-2">
          <EvaluationCard evaluation={globalEvaluation} now={now} compact />
          <div className="rounded-xl border border-[#e3dbcd] bg-[#fffdf8] px-4 py-2.5 text-[11px] leading-5 text-ink/50">
            {prayer.known ? (
              nextPrayer ? (
                <>
                  下一个礼拜窗口：{nextPrayer.nameZh}（{nextPrayer.name}）
                  <span className="ml-1 tabular-nums text-ink/70">
                    {formatRiyadh(nextPrayer.start, 'HH:mm')}–
                    {formatRiyadh(nextPrayer.end, 'HH:mm')}
                  </span>
                  ，届时暂停发送。
                </>
              ) : (
                '今日礼拜窗口已结束；仍需遵守周五与斋月规则。'
              )
            ) : (
              '礼拜时间未知，建议避开 12:00–13:30，不会静默放行。'
            )}
            <span className="ml-1 text-ink/35">今天到期 {totalDue} 位。</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
          <Stat
            label="本周发出"
            value={sentThisWeek}
            icon={<Send size={14} />}
            tone="teal"
          />
          <Stat
            label="本周回复"
            value={repliesThisWeek}
            icon={<MessageCircle size={14} />}
            tone="green"
          />
          <Stat
            label="本周成交"
            value={paidThisWeek}
            icon={<CircleDollarSign size={14} />}
            tone="green"
          />
          <Stat
            label="软规则覆盖"
            value={overridesThisWeek}
            icon={<ShieldAlert size={14} />}
            tone={overridesThisWeek > 0 ? 'red' : 'neutral'}
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] text-ink/45">
        <Badge tone="sand">今天到期 {totalDue} 位</Badge>
        <Badge tone="neutral">未到跟进时间 {waiting.length} 位</Badge>
        <span>时间均按 Asia/Riyadh（UTC+3）计算。</span>
      </div>

      {totalDue === 0 && waiting.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            title="今天没有到期的客户"
            description="这不是坏事。先检查模板是否已审核、产品结账链接是否可用，或者去客户页新增线索。"
            action={
              <Link
                to="/desk/leads"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0e5a50] px-4 text-sm font-medium text-white"
              >
                去客户页
                <ArrowRight size={14} />
              </Link>
            }
          />
        </div>
      ) : null}

      {ready.length > 0 ? (
        <section className="mt-6">
          <SectionTitle
            title="现在可以发"
            count={ready.length}
            description="未命中禁发规则；仍需逐项过发送前检查。"
          />
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {ready.map(({ lead, evaluation }) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                evaluation={evaluation}
                onSend={() => setSelectedLead(lead)}
              />
            ))}
          </div>
        </section>
      ) : null}

      {caution.length > 0 ? (
        <section className="mt-6">
          <SectionTitle
            title="谨慎发送"
            count={caution.length}
            description="命中软规则，可以发，但必须填写覆盖理由并留痕。"
          />
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {caution.map(({ lead, evaluation }) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                evaluation={evaluation}
                onSend={() => setSelectedLead(lead)}
              />
            ))}
          </div>
        </section>
      ) : null}

      {blocked.length > 0 ? (
        <section className="mt-6">
          <SectionTitle
            title="禁发"
            count={blocked.length}
            description="命中硬规则；等到下一个安全窗口再联系。"
          />
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {blocked.map(({ lead, evaluation }) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                evaluation={evaluation}
                onSend={() => setSelectedLead(lead)}
              />
            ))}
          </div>
        </section>
      ) : null}

      {waiting.length > 0 ? (
        <section className="mt-6">
          <SectionTitle
            title="未到跟进时间"
            count={waiting.length}
            description="系统按上次发送时间自动推算；不要提前追。"
          />
          <div className="overflow-hidden rounded-2xl border border-[#e3dbcd] bg-[#fffdf8]">
            {waiting.map(({ lead, evaluation }, index) => (
              <Link
                key={lead.id}
                to={`/lead/${lead.id}`}
                className={`flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#fbf8f2] ${
                  index > 0 ? 'border-t border-[#f0e9dd]' : ''
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-ink">
                    {lead.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink/45">
                    下次动作{' '}
                    {lead.nextActionAt
                      ? humanRiyadh(lead.nextActionAt)
                      : '未设置'}
                  </p>
                </div>
                <Badge
                  tone={
                    evaluation.status === 'blocked'
                      ? 'red'
                      : evaluation.status === 'caution'
                        ? 'amber'
                        : 'green'
                  }
                >
                  {evaluation.status === 'blocked'
                    ? '当前禁发'
                    : evaluation.status === 'caution'
                      ? '当前谨慎'
                      : '当前可发'}
                </Badge>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <SendFlow
        open={Boolean(selectedLead)}
        lead={selectedLead}
        products={products}
        templates={templates}
        rules={rules}
        strictness={strictness}
        now={now}
        onClose={() => setSelectedLead(null)}
      />
    </div>
  )
}
