import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ExternalLink,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router-dom'
import type {
  Lead,
  Product,
  Rule,
  Stage,
  Strictness,
  Template,
  TemplateStage,
} from '../types'
import {
  confirmSent,
  logMessage,
  setConsent,
  setLeadStage,
} from '../db/actions'
import {
  recommendedTemplateStage,
  templateStageLabels,
  variantLabels,
} from '../lib/labels'
import { evaluateAt } from '../lib/rules'
import {
  buildWaLink,
  copyText,
  defaultVariables,
  missingVariables,
  renderTemplate,
  renderText,
  scanSensitive,
  type VariableValues,
} from '../lib/templates'
import { humanRiyadh } from '../lib/time'
import { EvaluationCard } from './StatusBadge'
import {
  Badge,
  Button,
  Field,
  Modal,
  Select,
  Textarea,
  TextInput,
} from './ui'

type Step = 1 | 2 | 3 | 4

const stageAfterSend: Partial<Record<TemplateStage, Stage>> = {
  greet: 'greeted',
  intro: 'intro',
  ask_consent: 'intro',
  send_link: 'consented',
  buy: 'quoted',
  price: 'quoted',
}

const variableLabels: Record<string, { label: string; placeholder: string }> = {
  name: { label: '对方称呼', placeholder: '例如：أحمد' },
  book: { label: '书名 / 主题（阿语）', placeholder: '例如：كتابك الإلكتروني' },
  price: { label: '价格（SAR）', placeholder: '例如：49' },
  link: { label: '安全支付链接', placeholder: 'https://…' },
}

function CheckItem({
  ok,
  warning = false,
  title,
  detail,
  children,
}: {
  ok: boolean
  warning?: boolean
  title: string
  detail?: string
  children?: ReactNode
}) {
  const Icon = ok ? CheckCircle2 : warning ? AlertTriangle : XCircle
  const tone = ok
    ? 'text-[#2d6a4f]'
    : warning
      ? 'text-[#a86a12]'
      : 'text-[#9f3a2d]'
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-[#eee6d9] bg-white px-3.5 py-3">
      <Icon size={16} className={`mt-0.5 shrink-0 ${tone}`} />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-ink">{title}</p>
        {detail ? (
          <p className="mt-0.5 text-[11px] leading-5 text-ink/50">{detail}</p>
        ) : null}
        {children}
      </div>
    </div>
  )
}

export function SendFlow({
  open,
  lead,
  products,
  templates,
  rules,
  strictness,
  now,
  onClose,
}: {
  open: boolean
  lead: Lead | null
  products: Product[]
  templates: Template[]
  rules: Rule[]
  strictness: Strictness
  now: Date
  onClose: () => void
}) {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>(1)
  const [templateId, setTemplateId] = useState<number | null>(null)
  const [productId, setProductId] = useState<number | null>(null)
  const [values, setValues] = useState<VariableValues>({})
  const [notMass, setNotMass] = useState(false)
  const [variablesChecked, setVariablesChecked] = useState(false)
  const [sensitiveConfirmed, setSensitiveConfirmed] = useState(false)
  const [consentChecked, setConsentChecked] = useState(false)
  const [overrideReason, setOverrideReason] = useState('')
  const [logId, setLogId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [sendingConfirmed, setSendingConfirmed] = useState(false)

  const leadId = lead?.id
  const resetKey = `${open ? 'open' : 'closed'}:${leadId ?? 'none'}`
  const lastResetKey = useRef('')
  const readyProducts = useMemo(
    () => products.filter((product) => product.status === 'ready'),
    [products],
  )

  useEffect(() => {
    if (!open) {
      lastResetKey.current = ''
      return
    }
    if (!lead) return
    if (lastResetKey.current === resetKey) return
    lastResetKey.current = resetKey
    const initialProduct = readyProducts[0]
    setStep(1)
    setTemplateId(null)
    setProductId(initialProduct?.id ?? null)
    setValues({ ...defaultVariables(initialProduct), name: lead.name })
    setNotMass(false)
    setVariablesChecked(false)
    setSensitiveConfirmed(false)
    setConsentChecked(Boolean(lead.consentToLink))
    setOverrideReason('')
    setLogId(null)
    setError('')
    setSendingConfirmed(false)
  }, [open, lead, readyProducts, resetKey])

  const template = useMemo(
    () => templates.find((item) => item.id === templateId) ?? null,
    [templates, templateId],
  )

  const product = products.find((item) => item.id === productId)
  const needsProduct = Boolean(
    template?.variables.some((variable) =>
      ['book', 'price', 'link'].includes(variable),
    ),
  )
  const productReady = !needsProduct || product?.status === 'ready'
  const rendered = template ? renderTemplate(template, values) : ''
  const missing = template ? missingVariables(template, values) : []
  const evaluation = evaluateAt(now, rules, strictness)
  const sensitive = scanSensitive(rendered)
  const needsConsent = Boolean(
    template &&
      (template.variables.includes('link') || template.stage === 'send_link'),
  )
  const consentOk =
    !needsConsent || Boolean(lead?.consentToLink) || consentChecked
  const dndBlocked = Boolean(lead?.doNotDisturb)
  const blockedByTime = evaluation.status === 'blocked' || dndBlocked
  const needsOverride = evaluation.status === 'caution'
  const hasPhone = Boolean(lead?.waE164?.replace(/\D/g, ''))
  const canCopy = Boolean(
    template &&
      !blockedByTime &&
      productReady &&
      missing.length === 0 &&
      consentOk &&
      notMass &&
      variablesChecked &&
      (sensitive.length === 0 || sensitiveConfirmed) &&
      (!needsOverride || overrideReason.trim().length > 0),
  )

  const sortedTemplates = useMemo(() => {
    if (!lead) return templates
    const recommended = recommendedTemplateStage[lead.stage]
    return [...templates].sort((a, b) => {
      const aScore =
        (a.stage === recommended ? 2 : 0) + (a.variant === lead.variant ? 1 : 0)
      const bScore =
        (b.stage === recommended ? 2 : 0) + (b.variant === lead.variant ? 1 : 0)
      return bScore - aScore
    })
  }, [templates, lead])

  if (!lead) return null

  const handleConsentChange = async (checked: boolean) => {
    setConsentChecked(checked)
    if (checked && lead.id) {
      await setConsent(lead.id, true)
    }
  }

  const handleProductChange = (id: number) => {
    const next = products.find((item) => item.id === id)
    setProductId(id)
    setValues((current) => ({
      ...current,
      book: next?.titleAr ?? '',
      price: next ? String(next.priceSar) : '',
      link: next?.checkoutUrl ?? '',
    }))
  }

  const handleCopy = async () => {
    setError('')
    if (!canCopy || !template?.id || !lead.id) {
      setError('还有未通过的检查项，请先逐项确认。')
      return
    }
    const ok = await copyText(rendered)
    if (!ok) {
      setError('复制失败。请手动选中下方文本复制。')
      return
    }
    const id = await logMessage({
      demo: lead.demo,
      leadId: lead.id,
      templateId: template.id,
      productId: product?.id,
      renderedText: rendered,
      channel: 'manual',
      sentAt: new Date().toISOString(),
      gateResult: needsOverride ? 'override' : 'pass',
      overrideReason: needsOverride ? overrideReason.trim() : undefined,
      confirmedSent: false,
    })
    setLogId(id)
    setStep(4)
  }

  const handleConfirmSent = async () => {
    if (!lead.id || !logId || !template) return
    setSendingConfirmed(true)
    const days =
      template.stage === 'follow_up_3d'
        ? 4
        : template.stage === 'follow_up_7d'
          ? 14
          : 3
    const nextAction = new Date(Date.now() + days * 86_400_000).toISOString()
    await confirmSent(lead.id, logId, nextAction)
    const nextStage = stageAfterSend[template.stage]
    if (nextStage) {
      await setLeadStage(lead.id, nextStage)
    }
    onClose()
  }

  const handleOpenWhatsApp = () => {
    if (!hasPhone) return
    const url = buildWaLink(lead.waE164 ?? '', rendered)
    if (!url) return
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const goToProducts = () => {
    onClose()
    navigate('/desk/product')
  }

  const footer =
    step === 3 ? (
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => setStep(2)}>
          <ArrowLeft size={14} />
          上一步
        </Button>
        <Button size="sm" disabled={!canCopy} onClick={handleCopy}>
          <Copy size={14} />
          复制并记录
        </Button>
      </div>
    ) : step === 4 ? (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="secondary" size="sm" onClick={onClose}>
          关闭
        </Button>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={!hasPhone}
            onClick={handleOpenWhatsApp}
          >
            <ExternalLink size={14} />
            打开 WhatsApp
          </Button>
          <Button
            size="sm"
            disabled={sendingConfirmed}
            onClick={handleConfirmSent}
          >
            <MessageSquare size={14} />
            我已完成发送
          </Button>
        </div>
      </div>
    ) : step === 2 ? (
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
          <ArrowLeft size={14} />
          上一步
        </Button>
        <Button
          size="sm"
          disabled={missing.length > 0 || !productReady}
          onClick={() => setStep(3)}
        >
          下一步
          <ArrowRight size={14} />
        </Button>
      </div>
    ) : step === 1 ? (
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] text-ink/40">
          模板为 AI 起草，发送前请自行核对。
        </span>
        <Button
          size="sm"
          disabled={!template}
          onClick={() => {
            if (!template) return
            setStep(template.variables.length > 0 ? 2 : 3)
          }}
        >
          下一步
          <ArrowRight size={14} />
        </Button>
      </div>
    ) : null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`发送给 ${lead.name}`}
      description={`利雅得时间 ${humanRiyadh(now)} · 手动复制，不自动发送`}
      footer={footer}
      wide
    >
      <div className="mb-4 flex items-center gap-2">
        {[
          { value: 1, label: '选模板' },
          { value: 2, label: '填变量' },
          { value: 3, label: '过闸门' },
        ].map((item, index) => (
          <div key={item.value} className="flex items-center gap-2">
            <span
              className={`inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-medium ${
                step >= item.value
                  ? 'bg-[#e3efeb] text-[#0e5148]'
                  : 'bg-black/[0.04] text-ink/40'
              }`}
            >
              {index + 1}. {item.label}
            </span>
            {index < 2 ? (
              <span className="h-px w-4 bg-[#ded4c4]" aria-hidden />
            ) : null}
          </div>
        ))}
      </div>

      {step === 1 ? (
        <div className="space-y-2.5">
          {sortedTemplates.map((item) => {
            const selected = item.id === templateId
            const recommended =
              item.stage === recommendedTemplateStage[lead.stage]
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTemplateId(item.id ?? null)}
                className={`w-full rounded-xl border px-3.5 py-3 text-left transition-colors ${
                  selected
                    ? 'border-[#0e5a50] bg-[#f1f8f4] ring-1 ring-[#0e5a50]/15'
                    : 'border-[#e8dfd0] bg-white hover:border-[#cfc3b1]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-ink">
                      {item.title}
                      {recommended ? (
                        <Badge tone="teal" className="ml-1.5">
                          推荐
                        </Badge>
                      ) : null}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink/45">
                      {templateStageLabels[item.stage]} ·{' '}
                      {variantLabels[item.variant]}
                    </p>
                  </div>
                  <Badge tone="neutral">AI 起草</Badge>
                </div>
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic mt-2 line-clamp-2 text-[16px] leading-[1.9] text-ink/75"
                >
                  {item.bodyAr}
                </p>
              </button>
            )
          })}
          {sortedTemplates.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#d9cfbf] px-4 py-6 text-center text-[13px] text-ink/50">
              模板库为空，请先在模板页添加模板。
            </p>
          ) : null}
        </div>
      ) : null}

      {step === 2 && template ? (
        <div className="space-y-4">
          {needsProduct ? (
            <div className="rounded-xl border border-[#e8dfd0] bg-[#fbf8f2] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] font-medium text-ink/70">选择产品</p>
                <Badge tone={readyProducts.length > 0 ? 'green' : 'amber'}>
                  {readyProducts.length} 本可发送
                </Badge>
              </div>
              {readyProducts.length > 0 ? (
                <Select
                  className="mt-2"
                  value={productId ?? ''}
                  onChange={(event) =>
                    handleProductChange(Number(event.target.value))
                  }
                >
                  {readyProducts.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.titleZh} · {item.priceSar} SAR
                    </option>
                  ))}
                </Select>
              ) : (
                <div className="mt-2 text-[12px] leading-5 text-[#7a4d0c]">
                  没有可发送的产品。请先在产品页把至少一本书标记为可发送。
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-2"
                    onClick={goToProducts}
                  >
                    去产品页
                  </Button>
                </div>
              )}
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            {template.variables.map((variable) => {
              const meta = variableLabels[variable] ?? {
                label: variable,
                placeholder: '',
              }
              return (
                <Field key={variable} label={meta.label}>
                  <TextInput
                    value={values[variable] ?? ''}
                    placeholder={meta.placeholder}
                    onChange={(event) =>
                      setValues((current) => ({
                        ...current,
                        [variable]: event.target.value,
                      }))
                    }
                  />
                </Field>
              )
            })}
          </div>

          {template.variables.includes('link') && !product?.checkoutUrl ? (
            <p className="rounded-lg bg-[#fdf7e9] px-3 py-2 text-[12px] leading-5 text-[#7a4d0c]">
              这本书还没有安全支付链接。支付通道确定前，含链接的模板不可发送。
            </p>
          ) : null}

          <div>
            <p className="mb-1.5 text-[12px] font-medium text-ink/60">
              渲染预览
            </p>
            <div className="rounded-xl border border-[#e8dfd0] bg-[#f7f2e9] px-3.5 py-3">
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic text-[19px] leading-[2.1] text-ink"
              >
                {rendered}
              </p>
              <p className="mt-3 border-t border-[#e6dccb] pt-2.5 text-[12px] leading-5 text-ink/55">
                {renderText(template.bodyZh, values)}
              </p>
            </div>
          </div>

          {missing.length > 0 ? (
            <p className="rounded-lg bg-[#fdf2ef] px-3 py-2 text-[12px] text-[#833024]">
              还缺变量：{missing.join('、')}
            </p>
          ) : null}
        </div>
      ) : null}

      {step === 3 && template ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-[#ecd6a8] bg-[#fdf7e9] px-3.5 py-2.5 text-[11px] leading-5 text-[#7a4d0c]">
            模板为 AI 起草，应用不做母语审核。发送前请自行核对阿语、变量和对方称呼。
          </div>

          <EvaluationCard evaluation={evaluation} now={now} compact />
          {dndBlocked ? (
            <p className="rounded-lg bg-[#fdf2ef] px-3 py-2 text-[12px] leading-5 text-[#833024]">
              该客户被标记为免打扰，所有发送都会被阻断。请先在客户页关闭免打扰。
            </p>
          ) : null}

          <CheckItem
            ok={evaluation.status === 'ready' && !dndBlocked}
            warning={evaluation.status === 'caution' && !dndBlocked}
            title="1. 时段检查"
            detail={
              dndBlocked
                ? '该客户被标记为免打扰，当前不可发送。'
                : blockedByTime
                  ? `当前禁发。${
                      evaluation.nextSafeAt
                        ? `下一个安全窗口：${humanRiyadh(evaluation.nextSafeAt)}`
                        : '24 小时内无安全窗口。'
                    }`
                  : evaluation.status === 'caution'
                    ? '命中软规则，可继续，但必须在下方填写理由。'
                    : '当前时段未命中禁发规则。'
            }
          />

          <CheckItem
            ok={productReady && missing.length === 0}
            title="2. 产品与变量完整"
            detail={
              !productReady
                ? '没有可发送的产品，或产品未标记为可发送。'
                : missing.length === 0
                  ? '产品、书名、价格、链接均已填写。'
                  : `还缺：${missing.join('、')}`
            }
          >
            {!productReady ? (
              <Button
                variant="secondary"
                size="sm"
                className="mt-2"
                onClick={goToProducts}
              >
                去产品页
              </Button>
            ) : null}
          </CheckItem>

          <CheckItem
            ok={consentOk}
            title="3. 对方已同意接收链接"
            detail={
              needsConsent
                ? consentOk
                  ? '已记录对方同意。'
                  : '这条模板包含结账链接。请先在对话中征得同意。'
                : '这条模板不含链接，无需此项。'
            }
          >
            {needsConsent && !lead.consentToLink ? (
              <label className="mt-2 flex items-start gap-2 text-[11px] leading-5 text-ink/60">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(event) =>
                    void handleConsentChange(event.target.checked)
                  }
                  className="mt-0.5 h-4 w-4 accent-[#0e5a50]"
                />
                对方已在对话中明确同意我发送链接
              </label>
            ) : null}
          </CheckItem>

          <CheckItem
            ok={sensitive.length === 0 || sensitiveConfirmed}
            warning={sensitive.length > 0 && !sensitiveConfirmed}
            title="4. 敏感词检查"
            detail={
              sensitive.length === 0
                ? '未命中宗教争议、政治、教派、酒精、猪肉、色情等词。'
                : `命中：${sensitive.join('、')}。请人工确认不会冒犯对方。`
            }
          >
            {sensitive.length > 0 ? (
              <label className="mt-2 flex items-start gap-2 text-[11px] leading-5 text-ink/60">
                <input
                  type="checkbox"
                  checked={sensitiveConfirmed}
                  onChange={(event) =>
                    setSensitiveConfirmed(event.target.checked)
                  }
                  className="mt-0.5 h-4 w-4 accent-[#0e5a50]"
                />
                我已逐句确认，内容不涉及禁忌且不会冒犯对方
              </label>
            ) : null}
          </CheckItem>

          <CheckItem
            ok={notMass}
            title="5. 单独发送，不群发"
            detail="同一句话不要群发给多个客户；每位客户单独寒暄、单独发送。"
          >
            <label className="mt-2 flex items-start gap-2 text-[11px] leading-5 text-ink/60">
              <input
                type="checkbox"
                checked={notMass}
                onChange={(event) => setNotMass(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#0e5a50]"
              />
              我确认这是单独发送，不是群发
            </label>
          </CheckItem>

          <CheckItem
            ok={variablesChecked}
            title="6. 变量与对方匹配"
            detail="姓名、书名、价格、链接必须与这位客户和当前产品一致。"
          >
            <label className="mt-2 flex items-start gap-2 text-[11px] leading-5 text-ink/60">
              <input
                type="checkbox"
                checked={variablesChecked}
                onChange={(event) => setVariablesChecked(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#0e5a50]"
              />
              我已核对，变量与对方匹配
            </label>
          </CheckItem>

          {needsOverride ? (
            <Field
              label="软规则覆盖理由"
              hint="会写入日志，建议写清为什么现在必须发"
            >
              <Textarea
                value={overrideReason}
                onChange={(event) => setOverrideReason(event.target.value)}
                placeholder="例如：对方刚主动询问价格，约定现在回复；当前仅命中周五下午软提醒。"
              />
            </Field>
          ) : null}

          {error ? (
            <p className="rounded-lg bg-[#fdf2ef] px-3 py-2 text-[12px] text-[#833024]">
              {error}
            </p>
          ) : null}

          {!canCopy ? (
            <p className="flex items-start gap-2 rounded-lg bg-[#fbf8f2] px-3 py-2 text-[11px] leading-5 text-ink/50">
              <ShieldAlert size={13} className="mt-0.5 shrink-0" />
              复制按钮会保持禁用，直到所有硬检查通过；软规则需要填写理由。
            </p>
          ) : (
            <p className="flex items-start gap-2 rounded-lg bg-[#f1f8f4] px-3 py-2 text-[11px] leading-5 text-[#23543e]">
              <ShieldCheck size={13} className="mt-0.5 shrink-0" />
              检查通过。复制后请回到 WhatsApp 手动粘贴发送。
            </p>
          )}
        </div>
      ) : null}

      {step === 4 ? (
        <div className="space-y-4">
          <div className="flex flex-col items-center py-3 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e4f0e8] text-[#2d6a4f]">
              <ClipboardCheck size={24} />
            </span>
            <p className="mt-3 text-sm font-semibold text-ink">
              已复制，请手动粘贴发送
            </p>
            <p className="mt-1 max-w-sm text-[12px] leading-5 text-ink/50">
              本应用不会自动发送。打开 WhatsApp 后，长按输入框粘贴，再按发送。
            </p>
            {!hasPhone ? (
              <p className="mt-2 text-[11px] leading-5 text-[#833024]">
                这位客户没有填写 WhatsApp 号码，无法生成深链；请手动在 WhatsApp 中找到对方。
              </p>
            ) : null}
          </div>

          <div className="rounded-xl border border-[#e8dfd0] bg-[#f7f2e9] px-3.5 py-3">
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic text-[19px] leading-[2.1] text-ink"
            >
              {rendered}
            </p>
          </div>

          <div className="rounded-xl border border-[#eee6d9] bg-white px-3.5 py-3 text-[11px] leading-5 text-ink/50">
            发送完成后点“我已完成发送”，系统会记录联系时间，并把下次跟进推到 3
            天后。若对方说 إن شاء الله，不代表答应购买，不要追太紧。
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
