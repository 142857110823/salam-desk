import {
  CheckCircle2,
  Copy,
  ExternalLink,
  ImagePlus,
  Package,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Product, SourceLanguage, TranslationStatus } from '../types'
import { saveProduct } from '../db/actions'
import { db } from '../db/database'
import { copyText } from '../lib/templates'
import { PageHeader } from '../components/PageHeader'
import {
  Badge,
  Button,
  Field,
  Select,
  Textarea,
  TextInput,
} from '../components/ui'

function isHttpsUrl(value: string): boolean {
  if (!value.trim()) return true
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

type ProductDraft = Omit<Product, 'id' | 'createdAt'>

const emptyDraft: ProductDraft = {
  demo: false,
  titleZh: '',
  titleAr: '',
  titleEn: '',
  descZh: '',
  descAr: '',
  descEn: '',
  priceSar: 49,
  checkoutUrl: '',
  sampleUrl: '',
  coverDataUrl: undefined,
  sourceLanguage: 'zh',
  translationStatus: 'pending',
  flags: {
    religiousClear: false,
    politicalClear: false,
    alcoholPorkClear: false,
    sexualClear: false,
  },
  status: 'draft',
}

const translationLabels: Record<TranslationStatus, string> = {
  pending: '待翻译',
  in_progress: '翻译中',
  done: '已完成',
}

const sourceLabels: Record<SourceLanguage, string> = {
  zh: '中文原稿',
  en: '英文原稿',
  ar: '阿语原稿',
}

export function ProductPage() {
  const products = useLiveQuery(() => db.products.toArray(), [], [])
  const [editingId, setEditingId] = useState<number | 'new' | null>(null)
  const [form, setForm] = useState<ProductDraft>(emptyDraft)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (editingId === null && products.length > 0) {
      setEditingId(products[0].id ?? null)
    }
  }, [editingId, products])

  useEffect(() => {
    if (editingId === 'new') {
      setForm(emptyDraft)
      return
    }
    const selected = products.find((item) => item.id === editingId)
    if (!selected) return
    setForm({
      demo: Boolean(selected.demo),
      titleZh: selected.titleZh,
      titleAr: selected.titleAr,
      titleEn: selected.titleEn,
      descZh: selected.descZh,
      descAr: selected.descAr,
      descEn: selected.descEn,
      priceSar: selected.priceSar,
      checkoutUrl: selected.checkoutUrl,
      sampleUrl: selected.sampleUrl ?? '',
      coverDataUrl: selected.coverDataUrl,
      sourceLanguage: selected.sourceLanguage,
      translationStatus: selected.translationStatus,
      flags: { ...selected.flags },
      status: selected.status,
    })
  }, [editingId, products])

  const selected = products.find((item) => item.id === editingId)
  const urlValid = isHttpsUrl(form.checkoutUrl)
  const allFlags = Object.values(form.flags).every(Boolean)
  const contentComplete =
    Boolean(form.titleZh.trim()) &&
    Boolean(form.titleAr.trim()) &&
    Boolean(form.titleEn.trim()) &&
    Boolean(form.descZh.trim()) &&
    Boolean(form.descAr.trim()) &&
    Boolean(form.descEn.trim()) &&
    form.priceSar > 0 &&
    form.translationStatus === 'done' &&
    allFlags
  const ready = contentComplete && urlValid

  const showNotice = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2200)
  }

  const handleCover = (file: File | undefined) => {
    setError('')
    if (!file) return
    if (file.size > 300 * 1024) {
      setError('封面图不能超过 300KB。请先压缩。')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setForm((current) => ({
        ...current,
        coverDataUrl: String(reader.result),
      }))
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    setError('')
    if (!form.titleZh.trim() || !form.titleAr.trim() || !form.titleEn.trim()) {
      setError('中文、阿语、英语书名都必须填写。')
      return
    }
    if (!urlValid) {
      setError('安全支付链接必须是 https，或留空等待支付通道确定。')
      return
    }
    const id = await saveProduct({
      ...form,
      demo: false,
      status: ready ? 'ready' : 'draft',
      id: selected?.id,
    })
    setEditingId(id)
    showNotice(ready ? '已保存，状态为可发送' : '已保存为草稿')
  }

  const handleCopyBlurb = async (lang: 'ar' | 'en') => {
    const text =
      lang === 'ar'
        ? [
            form.titleAr,
            form.descAr,
            `السعر: ${form.priceSar} ريال`,
            form.checkoutUrl,
          ]
            .filter(Boolean)
            .join('\n\n')
        : [
            form.titleEn,
            form.descEn,
            `Price: ${form.priceSar} SAR`,
            form.checkoutUrl,
          ]
            .filter(Boolean)
            .join('\n\n')
    const ok = await copyText(text)
    if (ok) showNotice(lang === 'ar' ? '阿语简介已复制' : '英语简介已复制')
  }

  return (
    <div>
      <PageHeader
        title="产品与结账"
        description="支持多本书。这里只存书名、简介、价格和安全支付链接，不托管 PDF；文件由 MoR 托管。"
        actions={
          <>
            <Link
              to="/"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#d9cfbf] bg-white px-3 text-[13px] font-medium text-ink transition-colors hover:bg-[#f6f1e8]"
            >
              <ExternalLink size={14} />
              打开公开商城
            </Link>
            <Button size="sm" onClick={handleSave}>
              <Save size={14} />
              保存
            </Button>
          </>
        }
      />

      {notice ? (
        <div className="mb-3 rounded-lg border border-[#c8ded1] bg-[#f1f8f4] px-3 py-2 text-[12px] text-[#23543e]">
          {notice}
        </div>
      ) : null}
      {error ? (
        <div className="mb-3 rounded-lg border border-[#ecc8bf] bg-[#fdf2ef] px-3 py-2 text-[12px] text-[#833024]">
          {error}
        </div>
      ) : null}

      <section className="mb-4 rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[14px] font-semibold text-ink">产品列表</h2>
            <p className="mt-0.5 text-[11px] text-ink/40">
              共 {products.length} 本；只有「可发送」的产品会出现在发送流程和落地页。
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setEditingId('new')}
          >
            <Plus size={14} />
            新增产品
          </Button>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => setEditingId(product.id ?? null)}
              className={`rounded-xl border px-3.5 py-3 text-left transition-colors ${
                editingId === product.id
                  ? 'border-[#0e5a50] bg-[#f1f8f4]'
                  : 'border-[#eee6d9] bg-white hover:border-[#cfc3b1]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="line-clamp-1 text-[13px] font-medium text-ink">
                  {product.titleZh}
                </p>
                <Badge tone={product.status === 'ready' ? 'green' : 'amber'}>
                  {product.status === 'ready' ? '可发送' : '草稿'}
                </Badge>
              </div>
              <p className="mt-1 text-[11px] text-ink/45">
                {product.priceSar} SAR ·{' '}
                {translationLabels[product.translationStatus]}
                {product.demo ? ' · 演示' : ''}
              </p>
            </button>
          ))}
          {products.length === 0 ? (
            <p className="col-span-full rounded-xl border border-dashed border-[#d9cfbf] px-4 py-6 text-center text-[12px] text-ink/45">
              还没有产品。点「新增产品」开始。
            </p>
          ) : null}
        </div>
      </section>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone={ready ? 'green' : 'amber'}>
          {ready ? '当前产品资料完整，可发送' : '草稿：资料或翻译未完成'}
        </Badge>
        {selected?.demo ? <Badge tone="sand">演示产品</Badge> : null}
        <span className="text-[11px] text-ink/40">
          支付通道未定；结账链接可以留空，界面会显示“安全支付链接（待配置）”。
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <section className="space-y-4 rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-semibold text-ink">
              {editingId === 'new' ? '新增产品' : '编辑产品'}
            </h2>
            {editingId !== 'new' && selected ? (
              <Badge tone="neutral">#{selected.id}</Badge>
            ) : null}
          </div>

          <div className="rounded-xl border border-[#eee6d9] bg-[#fbf8f2] p-3.5">
            <p className="text-[12px] font-medium text-ink/70">中文</p>
            <div className="mt-2 space-y-3">
              <Field label="中文书名">
                <TextInput
                  value={form.titleZh}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      titleZh: event.target.value,
                    }))
                  }
                  placeholder="例如：出海阿语市场入门"
                />
              </Field>
              <Field label="中文简介">
                <Textarea
                  value={form.descZh}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      descZh: event.target.value,
                    }))
                  }
                  placeholder="这本书解决什么问题、适合谁、包含什么。"
                />
              </Field>
            </div>
          </div>

          <div className="rounded-xl border border-[#eee6d9] bg-[#fbf8f2] p-3.5">
            <p className="text-[12px] font-medium text-ink/70">
              阿语 <span className="text-ink/35">· AI 起草，不做母语审核</span>
            </p>
            <div className="mt-2 space-y-3">
              <Field label="阿语书名">
                <TextInput
                  dir="rtl"
                  lang="ar"
                  className="font-arabic"
                  value={form.titleAr}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      titleAr: event.target.value,
                    }))
                  }
                  placeholder="كتابك الإلكتروني"
                />
              </Field>
              <Field label="阿语简介">
                <Textarea
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-[17px] leading-[2]"
                  value={form.descAr}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      descAr: event.target.value,
                    }))
                  }
                  placeholder="وصف مختصر للكتاب…"
                />
              </Field>
            </div>
          </div>

          <div className="rounded-xl border border-[#eee6d9] bg-[#fbf8f2] p-3.5">
            <p className="text-[12px] font-medium text-ink/70">英语</p>
            <div className="mt-2 space-y-3">
              <Field label="English title">
                <TextInput
                  value={form.titleEn}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      titleEn: event.target.value,
                    }))
                  }
                  placeholder="Your ebook title"
                />
              </Field>
              <Field label="English description">
                <Textarea
                  value={form.descEn}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      descEn: event.target.value,
                    }))
                  }
                  placeholder="What the book solves, who it is for."
                />
              </Field>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="价格（SAR）">
              <TextInput
                type="number"
                min={1}
                step={1}
                value={form.priceSar}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    priceSar: Number(event.target.value),
                  }))
                }
              />
            </Field>
            <Field label="原稿语言">
              <Select
                value={form.sourceLanguage}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    sourceLanguage: event.target.value as SourceLanguage,
                  }))
                }
              >
                {(
                  Object.entries(sourceLabels) as Array<
                    [SourceLanguage, string]
                  >
                ).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="翻译状态">
              <Select
                value={form.translationStatus}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    translationStatus: event.target
                      .value as TranslationStatus,
                  }))
                }
              >
                {(
                  Object.entries(translationLabels) as Array<
                    [TranslationStatus, string]
                  >
                ).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="免费试读链接" hint="1 章或 3 页；可选">
              <TextInput
                value={form.sampleUrl ?? ''}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    sampleUrl: event.target.value,
                  }))
                }
                placeholder="https://…"
              />
            </Field>
          </div>

          <Field
            label="安全支付链接"
            hint="https；支付通道未定时可留空"
          >
            <TextInput
              value={form.checkoutUrl}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  checkoutUrl: event.target.value,
                }))
              }
              placeholder="https://…"
            />
          </Field>
          {!urlValid ? (
            <p className="flex items-start gap-2 rounded-lg bg-[#fdf7e9] px-3 py-2 text-[12px] leading-5 text-[#7a4d0c]">
              <ShieldAlert size={14} className="mt-0.5 shrink-0" />
              请填 https 链接，或留空等待支付通道确定。应用不预设 Gumroad 或其他通道。
            </p>
          ) : null}

          <div className="rounded-xl border border-[#eee6d9] bg-[#fbf8f2] p-3.5">
            <p className="text-[12px] font-medium text-ink/70">内容自检</p>
            <p className="mt-0.5 text-[11px] leading-5 text-ink/45">
              四项全部确认后，产品才能标记为「可发送」。这是为了避免宗教争议、政治敏感、酒精猪肉、色情内容。
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {(
                [
                  ['religiousClear', '不含宗教争议内容'],
                  ['politicalClear', '不含政治敏感内容'],
                  ['alcoholPorkClear', '不含酒精、猪肉内容'],
                  ['sexualClear', '不含色情内容'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-start gap-2 rounded-lg bg-white px-2.5 py-2 text-[11px] leading-5 text-ink/60"
                >
                  <input
                    type="checkbox"
                    checked={form.flags[key]}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        flags: {
                          ...current.flags,
                          [key]: event.target.checked,
                        },
                      }))
                    }
                    className="mt-0.5 h-4 w-4 accent-[#0e5a50]"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-semibold text-ink">封面</h2>
              <Badge tone="neutral">≤ 300KB</Badge>
            </div>
            <div className="mt-3 flex items-center justify-center rounded-xl border border-dashed border-[#d9cfbf] bg-[#fbf8f2] p-4">
              {form.coverDataUrl ? (
                <img
                  src={form.coverDataUrl}
                  alt="封面预览"
                  className="max-h-48 rounded-lg object-contain shadow-sm"
                />
              ) : (
                <div className="py-6 text-center">
                  <ImagePlus size={26} className="mx-auto text-ink/25" />
                  <p className="mt-2 text-[12px] text-ink/40">未上传封面</p>
                </div>
              )}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#d9cfbf] bg-white px-3 text-[12px] font-medium text-ink transition-colors hover:bg-[#f6f1e8]">
                <ImagePlus size={14} />
                选择图片
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => handleCover(event.target.files?.[0])}
                />
              </label>
              {form.coverDataUrl ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      coverDataUrl: undefined,
                    }))
                  }
                >
                  <Trash2 size={14} />
                  移除
                </Button>
              ) : null}
            </div>
            <p className="mt-2 text-[11px] leading-5 text-ink/40">
              封面只存本机 IndexedDB，不上传服务器。不要把 PDF 放进仓库或页面。
            </p>
          </section>

          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
            <h2 className="text-[14px] font-semibold text-ink">三语预览</h2>
            <div className="mt-3 space-y-3">
              <div className="rounded-xl bg-[#f7f2e9] px-3.5 py-3">
                <p className="text-[10px] text-ink/35">阿语</p>
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic mt-1 text-[18px] font-semibold leading-[1.9] text-ink"
                >
                  {form.titleAr || 'عنوان الكتاب'}
                </p>
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic mt-1 text-[14px] leading-[2] text-ink/70"
                >
                  {form.descAr || 'وصف مختصر للكتاب…'}
                </p>
              </div>
              <div className="rounded-xl bg-[#f7f2e9] px-3.5 py-3">
                <p className="text-[10px] text-ink/35">English</p>
                <p className="mt-1 text-[15px] font-semibold text-ink">
                  {form.titleEn || 'Your ebook title'}
                </p>
                <p className="mt-1 text-[12px] leading-5 text-ink/65">
                  {form.descEn || 'Short description.'}
                </p>
              </div>
              <div className="rounded-xl bg-[#f7f2e9] px-3.5 py-3">
                <p className="text-[10px] text-ink/35">中文</p>
                <p className="mt-1 text-[15px] font-semibold text-ink">
                  {form.titleZh || '中文书名'}
                </p>
                <p className="mt-1 text-[12px] leading-5 text-ink/65">
                  {form.descZh || '中文简介'}
                </p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleCopyBlurb('ar')}
              >
                <Copy size={14} />
                复制阿语
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleCopyBlurb('en')}
              >
                <Copy size={14} />
                复制英语
              </Button>
            </div>
          </section>

          <section className="rounded-2xl border border-[#c8ded1] bg-[#f1f8f4] p-4">
            <div className="flex items-start gap-2.5">
              <Package size={17} className="mt-0.5 text-[#2d6a4f]" />
              <div className="text-[12px] leading-5 text-[#23543e]/80">
                <p className="font-medium text-[#23543e]">交付边界</p>
                <ul className="mt-1 space-y-1">
                  <li>PDF 存储、下载、税务：由 MoR 负责。</li>
                  <li>本站只存安全支付链接和手工对账记录。</li>
                  <li>支付通道未定前，不写具体支付方式。</li>
                </ul>
              </div>
            </div>
          </section>

          {ready ? (
            <p className="flex items-center gap-1.5 text-[12px] text-[#2d6a4f]">
              <CheckCircle2 size={14} />
              资料、翻译与自检已完成，可进入发送流程。
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
