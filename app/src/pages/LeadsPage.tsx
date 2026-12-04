import { Plus, Search } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Stage, Variant } from '../types'
import { addLead } from '../db/actions'
import { db } from '../db/database'
import { useNow } from '../hooks/useNow'
import { stageLabels, variantLabels } from '../lib/labels'
import { evaluateAt } from '../lib/rules'
import { humanRiyadh, relativeTime } from '../lib/time'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Modal,
  Select,
  TextInput,
  Textarea,
} from '../components/ui'

const emptyForm = {
  name: '',
  waE164: '',
  country: '沙特',
  variant: 'saudi' as Variant,
  genderKnown: 'unknown' as 'male' | 'female' | 'unknown',
  source: 'WhatsApp 主动私聊',
  note: '',
}

type StageFilter = 'active' | 'all' | Stage

export function LeadsPage() {
  const now = useNow(60_000)
  const leads = useLiveQuery(
    () => db.leads.filter((lead) => !lead.deletedAt).toArray(),
    [],
    [],
  )
  const rules = useLiveQuery(() => db.rules.toArray(), [], [])
  const settings = useLiveQuery(
    () => db.settings.toArray().then((items) => items[0]),
    [],
    undefined,
  )
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState<StageFilter>('active')
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const strictness = settings?.strictness ?? 'normal'

  const filtered = useMemo(
    () =>
      leads.filter((lead) => {
        if (stageFilter === 'active' && lead.stage === 'paused') return false
        if (
          stageFilter !== 'active' &&
          stageFilter !== 'all' &&
          lead.stage !== stageFilter
        ) {
          return false
        }
        if (!search.trim()) return true
        const term = search.trim().toLowerCase()
        return (
          lead.name.toLowerCase().includes(term) ||
          (lead.waE164 ?? '').includes(term) ||
          (lead.source ?? '').toLowerCase().includes(term)
        )
      }),
    [leads, stageFilter, search],
  )

  const handleAdd = async () => {
    setError('')
    if (!form.name.trim()) {
      setError('请填写客户称呼。')
      return
    }
    await addLead({
      demo: false,
      name: form.name.trim(),
      waE164: form.waE164.trim() || undefined,
      country: form.country.trim() || '沙特',
      variant: form.variant,
      genderKnown: form.genderKnown,
      stage: 'new',
      consentToLink: false,
      doNotDisturb: false,
      source: form.source.trim() || '手动录入',
      note: form.note.trim() || undefined,
    })
    setForm(emptyForm)
    setAddOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="客户"
        description="客户数据默认只存在本机浏览器。手机号仅用于打开 wa.me 深链，不会自动发送。"
        actions={
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus size={14} />
            新增客户
          </Button>
        }
      />

      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_220px]">
        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/35"
          />
          <TextInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="搜索称呼、号码或来源"
            className="pl-9"
          />
        </div>
        <Select
          value={stageFilter}
          onChange={(event) =>
            setStageFilter(event.target.value as StageFilter)
          }
        >
          <option value="active">进行中</option>
          <option value="all">全部客户</option>
          {(Object.entries(stageLabels) as Array<[Stage, string]>).map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ),
          )}
        </Select>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge tone="teal">{filtered.length} 位</Badge>
        <Badge tone="neutral">共 {leads.length} 位</Badge>
        <span className="text-[11px] text-ink/40">
          所有时间按利雅得时间显示。
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="没有符合条件的客户"
          description="调整搜索或筛选，或新增一位客户。新增后默认进入「新线索」阶段。"
          action={
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus size={14} />
              新增客户
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#e3dbcd] bg-[#fffdf8]">
          {filtered.map((lead, index) => {
            const evaluation = evaluateAt(now, rules, strictness)
            return (
              <Link
                key={lead.id}
                to={`/lead/${lead.id}`}
                className={`flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-[#fbf8f2] sm:flex-row sm:items-center sm:justify-between ${
                  index > 0 ? 'border-t border-[#f0e9dd]' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate text-[14px] font-medium text-ink">
                      {lead.name}
                    </p>
                    <Badge tone="sand">{stageLabels[lead.stage]}</Badge>
                    <Badge tone="neutral">
                      {variantLabels[lead.variant]}
                    </Badge>
                    {lead.doNotDisturb ? (
                      <Badge tone="red">免打扰</Badge>
                    ) : null}
                    {lead.demo ? <Badge tone="amber">演示</Badge> : null}
                  </div>
                  <p className="mt-1 text-[11px] text-ink/45">
                    {lead.waE164 || '未填号码'} · {lead.source}
                    {lead.lastContactAt
                      ? ` · 上次联系 ${relativeTime(lead.lastContactAt)}`
                      : ' · 尚未联系'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-ink/40">
                    {lead.nextActionAt
                      ? `下次 ${humanRiyadh(lead.nextActionAt)}`
                      : '未排期'}
                  </span>
                  <StatusBadge
                    status={lead.doNotDisturb ? 'blocked' : evaluation.status}
                    size="sm"
                  />
                </div>
              </Link>
            )
          })}
        </div>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="新增客户"
        description="只录入你确实在对话中接触过的人；不要导入购买名单或抓取通讯录。"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setAddOpen(false)}
            >
              取消
            </Button>
            <Button size="sm" onClick={handleAdd}>
              保存
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <Field label="客户称呼" hint="建议用对方希望被称呼的名字">
            <TextInput
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              placeholder="例如：阿卜杜拉"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="WhatsApp 号码（可选）" hint="填了才能生成 wa.me 深链">
              <TextInput
                value={form.waE164}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    waE164: event.target.value,
                  }))
                }
                placeholder="+966500000000"
              />
            </Field>
            <Field label="国家 / 地区">
              <TextInput
                value={form.country}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    country: event.target.value,
                  }))
                }
                placeholder="沙特"
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="阿语语体">
              <Select
                value={form.variant}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    variant: event.target.value as Variant,
                  }))
                }
              >
                <option value="saudi">沙特口语</option>
                <option value="msa">标准阿语</option>
              </Select>
            </Field>
            <Field label="性别（仅用于沟通礼仪）">
              <Select
                value={form.genderKnown}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    genderKnown: event.target.value as
                      | 'male'
                      | 'female'
                      | 'unknown',
                  }))
                }
              >
                <option value="unknown">不确定 / 不记录</option>
                <option value="male">男</option>
                <option value="female">女</option>
              </Select>
            </Field>
          </div>
          <Field label="来源" hint="例如 WhatsApp 私聊、电商平台、转介绍">
            <TextInput
              value={form.source}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  source: event.target.value,
                }))
              }
            />
          </Field>
          <Field label="备注" hint="可选；不要记录敏感个人信息">
            <Textarea
              value={form.note}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  note: event.target.value,
                }))
              }
              placeholder="例如：对方对某主题感兴趣；下次周五 16:00 后再联系。"
            />
          </Field>
          {error ? (
            <p className="rounded-lg bg-[#fdf2ef] px-3 py-2 text-[12px] text-[#833024]">
              {error}
            </p>
          ) : null}
        </div>
      </Modal>
    </div>
  )
}
