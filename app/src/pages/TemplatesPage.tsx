import { Plus } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import type {
  RiskLevel,
  TemplateStage,
  Variant,
} from '../types'
import { addTemplate } from '../db/actions'
import { db } from '../db/database'
import {
  riskLabels,
  templateStageLabels,
  variantLabels,
} from '../lib/labels'
import { PageHeader } from '../components/PageHeader'
import { TemplateCard } from '../components/TemplateCard'
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Modal,
  Select,
  Textarea,
  TextInput,
} from '../components/ui'

const stageOptions = Object.entries(templateStageLabels) as Array<
  [TemplateStage, string]
>
const variantOptions = Object.entries(variantLabels) as Array<[Variant, string]>
const riskOptions = Object.entries(riskLabels) as Array<[RiskLevel, string]>

const emptyForm = {
  title: '',
  stage: 'greet' as TemplateStage,
  variant: 'msa' as Variant,
  bodyAr: '',
  bodyZh: '',
  translit: '',
  variables: '',
  riskLevel: 'low' as RiskLevel,
  note: '',
}

export function TemplatesPage() {
  const templates = useLiveQuery(() => db.templates.toArray(), [], [])
  const products = useLiveQuery(() => db.products.toArray(), [], [])
  const [stage, setStage] = useState<'all' | TemplateStage>('all')
  const [variant, setVariant] = useState<'all' | Variant>('all')
  const [risk, setRisk] = useState<'all' | RiskLevel>('all')
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const product = products.find((item) => item.status === 'ready') ?? products[0]

  const filtered = useMemo(
    () =>
      templates.filter((template) => {
        if (stage !== 'all' && template.stage !== stage) return false
        if (variant !== 'all' && template.variant !== variant) return false
        if (risk !== 'all' && template.riskLevel !== risk) return false
        return true
      }),
    [templates, stage, variant, risk],
  )

  const handleAdd = async () => {
    setError('')
    if (!form.title.trim() || !form.bodyAr.trim() || !form.bodyZh.trim()) {
      setError('标题、阿语正文、中文对照都必须填写。')
      return
    }
    await addTemplate({
      demo: false,
      title: form.title.trim(),
      stage: form.stage,
      variant: form.variant,
      bodyAr: form.bodyAr.trim(),
      bodyZh: form.bodyZh.trim(),
      translit: form.translit.trim(),
      variables: form.variables
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      riskLevel: form.riskLevel,
      note: form.note.trim() || undefined,
    })
    setForm(emptyForm)
    setAddOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="模板库"
        description="阿语在上、中文在下、拉丁转写可折叠。模板为 AI 起草，应用不提供母语审核；发送前请自行逐句核对。"
        actions={
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus size={14} />
            新增模板
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone="teal">共 {templates.length} 条</Badge>
        <Badge tone="amber">全部 AI 起草</Badge>
        <span className="text-[11px] text-ink/40">
          不使用母语审核签字；请自行核对语气、宗教得体性与语法。
        </span>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Select
          value={stage}
          onChange={(event) =>
            setStage(event.target.value as 'all' | TemplateStage)
          }
        >
          <option value="all">全部阶段</option>
          {stageOptions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Select
          value={variant}
          onChange={(event) =>
            setVariant(event.target.value as 'all' | Variant)
          }
        >
          <option value="all">全部语体</option>
          {variantOptions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Select
          value={risk}
          onChange={(event) =>
            setRisk(event.target.value as 'all' | RiskLevel)
          }
        >
          <option value="all">全部风险等级</option>
          {riskOptions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="没有符合条件的模板"
          description="调整筛选条件，或新增一条模板。新增后默认标记为 AI 起草。"
          action={
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus size={14} />
              新增模板
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              product={product}
            />
          ))}
        </div>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="新增模板"
        description="新增后标记为 AI 起草。发送前请自行核对，不要声称已由母语者审核。"
        wide
        footer={
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-ink/40">
              阿语正文里的变量用 {'{{book}}'}、{'{{price}}'}、{'{{link}}'} 表示。
            </span>
            <div className="flex items-center gap-2">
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
          </div>
        }
      >
        <div className="space-y-3">
          <Field label="模板标题">
            <TextInput
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              placeholder="例如：首次寒暄 · 标准阿语"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="阶段">
              <Select
                value={form.stage}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    stage: event.target.value as TemplateStage,
                  }))
                }
              >
                {stageOptions.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="语体">
              <Select
                value={form.variant}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    variant: event.target.value as Variant,
                  }))
                }
              >
                {variantOptions.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="风险等级">
              <Select
                value={form.riskLevel}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    riskLevel: event.target.value as RiskLevel,
                  }))
                }
              >
                {riskOptions.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="阿语正文" hint="AI 起草">
            <Textarea
              dir="rtl"
              lang="ar"
              className="font-arabic min-h-28 text-[18px] leading-[2]"
              value={form.bodyAr}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  bodyAr: event.target.value,
                }))
              }
              placeholder="السلام عليكم…"
            />
          </Field>
          <Field label="中文对照">
            <Textarea
              value={form.bodyZh}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  bodyZh: event.target.value,
                }))
              }
              placeholder="愿你平安……"
            />
          </Field>
          <Field label="拉丁转写" hint="可选；方便你自己读">
            <TextInput
              value={form.translit}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  translit: event.target.value,
                }))
              }
              placeholder="As-salāmu ʿalaykum…"
            />
          </Field>
          <Field label="变量" hint="逗号分隔，例如 book, price, link">
            <TextInput
              value={form.variables}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  variables: event.target.value,
                }))
              }
              placeholder="book, price, link"
            />
          </Field>
          <Field label="使用备注" hint="可选">
            <Textarea
              value={form.note}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  note: event.target.value,
                }))
              }
              placeholder="例如：发送前必须确认对方已同意收链接。"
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
