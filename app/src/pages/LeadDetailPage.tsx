import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  MessageSquare,
  Phone,
  Save,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { MessageLog, Stage } from '../types'
import {
  markReplied,
  setConsent,
  setDnd,
  setLeadStage,
  setNextAction,
  softDeleteLead,
  updateLeadNote,
} from '../db/actions'
import { db } from '../db/database'
import { useNow } from '../hooks/useNow'
import { stageLabels, variantLabels } from '../lib/labels'
import { evaluateAt } from '../lib/rules'
import {
  fromDatetimeLocalRiyadh,
  humanRiyadh,
  relativeTime,
  toDatetimeLocalRiyadh,
} from '../lib/time'
import { PageHeader } from '../components/PageHeader'
import { SendFlow } from '../components/SendFlow'
import { EvaluationCard, StatusBadge } from '../components/StatusBadge'
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Select,
  Textarea,
  TextInput,
} from '../components/ui'

export function LeadDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const now = useNow(30_000)
  const leadId = Number(id)

  const lead = useLiveQuery(
    () => (Number.isFinite(leadId) ? db.leads.get(leadId) : undefined),
    [leadId],
    undefined,
  )
  const templates = useLiveQuery(() => db.templates.toArray(), [], [])
  const products = useLiveQuery(() => db.products.toArray(), [], [])
  const rules = useLiveQuery(() => db.rules.toArray(), [], [])
  const settings = useLiveQuery(
    () => db.settings.toArray().then((items) => items[0]),
    [],
    undefined,
  )
  const logs = useLiveQuery<MessageLog[], MessageLog[]>(
    () =>
      Number.isFinite(leadId)
        ? db.messageLogs
            .where('leadId')
            .equals(leadId)
            .toArray()
            .then((items) =>
              items.sort((a, b) => b.sentAt.localeCompare(a.sentAt)),
            )
        : Promise.resolve([] as MessageLog[]),
    [leadId],
    [] as MessageLog[],
  )

  const [sendOpen, setSendOpen] = useState(false)
  const [note, setNote] = useState('')
  const [notice, setNotice] = useState('')

  const leadNote = lead?.note

  useEffect(() => {
    setNote(leadNote ?? '')
  }, [leadNote])

  const strictness = settings?.strictness ?? 'normal'
  const templateMap = useMemo(
    () => new Map(templates.map((template) => [template.id, template])),
    [templates],
  )

  if (!lead) {
    return (
      <div>
        <PageHeader title="客户详情" description="未找到这位客户，可能已归档。" />
        <EmptyState
          title="客户不存在"
          description="返回客户列表，确认是否已归档或删除。"
          action={
            <Link
              to="/desk/leads"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0e5a50] px-4 text-sm font-medium text-white"
            >
              <ArrowLeft size={14} />
              返回客户列表
            </Link>
          }
        />
      </div>
    )
  }

  const evaluation = evaluateAt(now, rules, strictness)
  const finalEvaluation = lead.doNotDisturb
    ? {
        ...evaluation,
        status: 'blocked' as const,
        hits: [
          {
            ruleId: 'dnd',
            label: '免打扰',
            severity: 'hard' as const,
            message: '该客户被标记为免打扰，当前不可发送',
          },
          ...evaluation.hits,
        ],
      }
    : evaluation

  const showNotice = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2200)
  }

  const handleStage = async (stage: Stage) => {
    if (!lead.id) return
    await setLeadStage(lead.id, stage)
    showNotice('阶段已更新')
  }

  const handleArchive = async () => {
    if (!lead.id) return
    const ok = window.confirm(
      '归档后该客户会从进行中列表移除，但数据仍保留在本机。确认归档？',
    )
    if (!ok) return
    await softDeleteLead(lead.id)
    navigate('/desk/leads')
  }

  return (
    <div>
      <div className="mb-3">
        <Link
          to="/desk/leads"
          className="inline-flex items-center gap-1 text-[12px] font-medium text-ink/50 transition-colors hover:text-ink"
        >
          <ArrowLeft size={14} />
          返回客户列表
        </Link>
      </div>

      <PageHeader
        title={lead.name}
        description={`${stageLabels[lead.stage]} · ${variantLabels[lead.variant]} · ${lead.country} · 创建于 ${relativeTime(lead.createdAt)}`}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                await markReplied(lead.id!)
                showNotice('已记录对方回复')
              }}
            >
              <MessageSquare size={14} />
              记录回复
            </Button>
            <Button size="sm" onClick={() => setSendOpen(true)}>
              发送话术
            </Button>
          </>
        }
      />

      {notice ? (
        <div className="mb-3 rounded-lg border border-[#c8ded1] bg-[#f1f8f4] px-3 py-2 text-[12px] text-[#23543e]">
          {notice}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1.05fr_1.4fr]">
        <div className="space-y-4">
          <EvaluationCard evaluation={finalEvaluation} now={now} />

          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
            <h2 className="text-[14px] font-semibold text-ink">联系信息</h2>
            <div className="mt-3 space-y-2.5 text-[12px] leading-5 text-ink/65">
              <p className="flex items-center gap-2">
                <Phone size={14} className="text-ink/35" />
                {lead.waE164 || '未填写号码'}
                {lead.waE164 ? (
                  <a
                    href={`https://wa.me/${lead.waE164.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-[#0e5a50] underline decoration-[#9db6b1] underline-offset-2"
                  >
                    打开对话
                  </a>
                ) : null}
              </p>
              <p className="flex items-center gap-2">
                <UserRound size={14} className="text-ink/35" />
                来源：{lead.source}
              </p>
              <p className="flex items-center gap-2">
                <CalendarClock size={14} className="text-ink/35" />
                上次联系：
                {lead.lastContactAt
                  ? `${humanRiyadh(lead.lastContactAt)}（${relativeTime(lead.lastContactAt)}）`
                  : '尚未联系'}
              </p>
              <p className="flex items-center gap-2">
                <CalendarClock size={14} className="text-ink/35" />
                对方回复：
                {lead.lastReplyAt
                  ? `${humanRiyadh(lead.lastReplyAt)}（${relativeTime(lead.lastReplyAt)}）`
                  : '尚未记录'}
              </p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="阶段">
                <Select
                  value={lead.stage}
                  onChange={(event) =>
                    void handleStage(event.target.value as Stage)
                  }
                >
                  {(Object.entries(stageLabels) as Array<[Stage, string]>).map(
                    ([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ),
                  )}
                </Select>
              </Field>
              <Field label="下次动作（利雅得时间）">
                <TextInput
                  key={lead.nextActionAt ?? 'none'}
                  type="datetime-local"
                  defaultValue={
                    lead.nextActionAt
                      ? toDatetimeLocalRiyadh(lead.nextActionAt)
                      : ''
                  }
                  onBlur={async (event) => {
                    const iso = fromDatetimeLocalRiyadh(event.target.value)
                    if (!iso) return
                    await setNextAction(lead.id!, iso)
                    showNotice('下次动作已更新')
                  }}
                />
              </Field>
            </div>

            <div className="mt-4 space-y-2">
              <label className="flex items-start gap-2.5 rounded-xl border border-[#eee6d9] bg-white px-3.5 py-3 text-[12px] leading-5 text-ink/65">
                <input
                  type="checkbox"
                  checked={lead.consentToLink}
                  onChange={(event) =>
                    void setConsent(lead.id!, event.target.checked)
                  }
                  className="mt-0.5 h-4 w-4 accent-[#0e5a50]"
                />
                <span>
                  对方已在对话中明确同意接收链接
                  <span className="block text-[11px] text-ink/40">
                    未同意前，包含链接的模板会被闸门阻断。
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-2.5 rounded-xl border border-[#eee6d9] bg-white px-3.5 py-3 text-[12px] leading-5 text-ink/65">
                <input
                  type="checkbox"
                  checked={Boolean(lead.doNotDisturb)}
                  onChange={(event) =>
                    void setDnd(lead.id!, event.target.checked)
                  }
                  className="mt-0.5 h-4 w-4 accent-[#9f3a2d]"
                />
                <span>
                  标记为免打扰
                  <span className="block text-[11px] text-ink/40">
                    开启后所有发送都会被阻断，适合对方明确表示不想再联系。
                  </span>
                </span>
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
            <h2 className="text-[14px] font-semibold text-ink">备注</h2>
            <p className="mt-1 text-[11px] leading-5 text-ink/40">
              只写与沟通有关的信息；不要记录宗教、政治、家庭成员等敏感内容。
            </p>
            <Textarea
              className="mt-3"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="例如：对方对某主题感兴趣；下次周五 16:00 后再联系。"
            />
            <div className="mt-2 flex items-center justify-between">
              <Button
                variant="danger"
                size="sm"
                onClick={handleArchive}
              >
                <Trash2 size={14} />
                归档客户
              </Button>
              <Button
                size="sm"
                onClick={async () => {
                  await updateLeadNote(lead.id!, note)
                  showNotice('备注已保存')
                }}
              >
                <Save size={14} />
                保存备注
              </Button>
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[14px] font-semibold text-ink">
                  发送记录
                </h2>
                <p className="mt-0.5 text-[11px] text-ink/40">
                  复制即记录；只有点过"我已完成发送"才算真实发出。
                </p>
              </div>
              <StatusBadge status={finalEvaluation.status} size="sm" />
            </div>

            {logs.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-[#d9cfbf] px-4 py-6 text-center text-[12px] text-ink/45">
                还没有发送记录。先选一条已审核模板，再过发送前闸门。
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {logs.map((log) => {
                  const template = templateMap.get(log.templateId)
                  return (
                    <article
                      key={log.id}
                      className="rounded-xl border border-[#eee6d9] bg-white p-3.5"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-[12px] font-medium text-ink">
                          {template?.title ?? `模板 #${log.templateId}`}
                        </p>
                        <Badge tone={log.confirmedSent ? 'green' : 'neutral'}>
                          {log.confirmedSent ? (
                            <>
                              <CheckCircle2 size={11} />
                              已发送
                            </>
                          ) : (
                            '仅复制'
                          )}
                        </Badge>
                        {log.gateResult === 'override' ? (
                          <Badge tone="amber">软规则覆盖</Badge>
                        ) : null}
                        {log.demo ? <Badge tone="sand">演示</Badge> : null}
                      </div>
                      <p className="mt-1 text-[11px] text-ink/40">
                        {humanRiyadh(log.sentAt)} · {relativeTime(log.sentAt)}
                      </p>
                      <details className="mt-2">
                        <summary className="cursor-pointer text-[11px] font-medium text-[#0e5a50]">
                          查看发送文本
                        </summary>
                        <p
                          dir="rtl"
                          lang="ar"
                          className="font-arabic mt-2 rounded-lg bg-[#f7f2e9] px-3 py-2 text-[16px] leading-[2] text-ink/80"
                        >
                          {log.renderedText}
                        </p>
                        {log.overrideReason ? (
                          <p className="mt-1.5 text-[11px] leading-5 text-ink/45">
                            覆盖理由：{log.overrideReason}
                          </p>
                        ) : null}
                      </details>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[#c8ded1] bg-[#f1f8f4] p-4 sm:p-5">
            <div className="flex items-start gap-2.5">
              <ShieldCheck size={17} className="mt-0.5 text-[#2d6a4f]" />
              <div>
                <p className="text-[13px] font-medium text-[#23543e]">
                  跟进节奏
                </p>
                <ul className="mt-1.5 space-y-1 text-[12px] leading-5 text-[#23543e]/80">
                  <li>发出后 3 天无回复：最多 1 次轻跟进。</li>
                  <li>对方说 إن شاء الله：7 天后最多轻问 1 次，之后不再提醒。</li>
                  <li>连续 2 次无回复：自动暂停，不继续追。</li>
                  <li>所有时间按利雅得时间计算。</li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </div>

      <SendFlow
        open={sendOpen}
        lead={lead}
        products={products}
        templates={templates}
        rules={rules}
        strictness={strictness}
        now={now}
        onClose={() => setSendOpen(false)}
      />
    </div>
  )
}
