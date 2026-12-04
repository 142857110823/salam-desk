import {
  Download,
  FileJson,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  APP_VERSION,
  clearAllData,
  exportSnapshot,
  importSnapshot,
  purgeArchivedLeads,
  resetDemoData,
  saveSettings,
} from '../db/actions'
import { db } from '../db/database'
import { formatRiyadh } from '../lib/time'
import { PageHeader } from '../components/PageHeader'
import { Badge, Button } from '../components/ui'

function downloadJson(filename: string, content: string) {
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

export function SettingsPage() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const settings = useLiveQuery(
    () => db.settings.toArray().then((items) => items[0]),
    [],
    undefined,
  )
  const counts = useLiveQuery(
    async () => {
      const [leads, templates, logs, orders] = await Promise.all([
        db.leads.count(),
        db.templates.count(),
        db.messageLogs.count(),
        db.orders.count(),
      ])
      return { leads, templates, logs, orders }
    },
    [],
    { leads: 0, templates: 0, logs: 0, orders: 0 },
  )

  const showNotice = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2400)
  }

  const handleExport = async () => {
    const snapshot = await exportSnapshot()
    const date = new Date().toISOString().slice(0, 10)
    downloadJson(
      `salam-desk-backup-${date}.json`,
      JSON.stringify(snapshot, null, 2),
    )
    if (settings) {
      await saveSettings({
        ...settings,
        lastExportedAt: new Date().toISOString(),
      })
    }
    showNotice('备份已导出。请把文件存到你自己的安全位置。')
  }

  const handlePurge = async () => {
    const ok = window.confirm(
      '这会永久删除归档超过 12 个月的客户及其发送记录，无法撤销。确认继续？',
    )
    if (!ok) return
    const removed = await purgeArchivedLeads(365)
    showNotice(`已清理 ${removed} 位归档客户`)
  }

  const handleImport = async (file: File | undefined) => {
    setError('')
    if (!file) return
    const text = await file.text()
    const ok = window.confirm(
      '导入会覆盖当前浏览器里的全部数据。确认继续？建议先导出备份。',
    )
    if (!ok) return
    try {
      await importSnapshot(text)
      showNotice('导入完成')
    } catch (importError) {
      setError(
        importError instanceof Error ? importError.message : '导入失败',
      )
    }
  }

  const handleResetDemo = async () => {
    const ok = window.confirm(
      '这会清空当前数据并恢复演示数据。你录入的真实客户会被删除。确认继续？',
    )
    if (!ok) return
    await resetDemoData()
    showNotice('已恢复演示数据')
  }

  const handleClear = async () => {
    const ok = window.confirm(
      '这会清空全部客户、模板、发送记录和订单，且无法撤销。确认继续？',
    )
    if (!ok) return
    const second = window.confirm(
      '最后确认：清空后只能靠之前的导出文件恢复。真的要清空吗？',
    )
    if (!second) return
    await clearAllData()
    showNotice('已清空全部数据')
  }

  return (
    <div>
      <PageHeader
        title="设置与数据"
        description="数据默认只存在本机 IndexedDB。请每周导出一次备份；不要把导出文件提交到仓库。"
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

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[14px] font-semibold text-ink">
                  数据与备份
                </h2>
                <p className="mt-0.5 text-[11px] text-ink/40">
                  JSON 导出包含客户、模板、发送记录、规则、产品和订单。
                </p>
              </div>
              <HardDrive size={18} className="text-ink/25" />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ['客户', counts.leads],
                ['模板', counts.templates],
                ['发送记录', counts.logs],
                ['订单', counts.orders],
              ].map(([label, value]) => (
                <div
                  key={String(label)}
                  className="rounded-xl border border-[#eee6d9] bg-white px-3 py-2.5"
                >
                  <p className="text-[11px] text-ink/45">{label}</p>
                  <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" onClick={handleExport}>
                <Download size={14} />
                导出 JSON 备份
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => fileRef.current?.click()}
              >
                <Upload size={14} />
                导入备份
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                className="sr-only"
                onChange={(event) => {
                  void handleImport(event.target.files?.[0])
                  event.target.value = ''
                }}
              />
            </div>

            <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-5 text-ink/40">
              <FileJson size={13} className="mt-0.5 shrink-0" />
              导出文件含客户手机号，属于个人数据。请只存在自己的设备或加密盘，不要上传网盘公开链接。
            </p>
            <p className="mt-2 text-[11px] leading-5 text-ink/45">
              上次导出：
              {settings?.lastExportedAt
                ? formatRiyadh(settings.lastExportedAt, 'yyyy-MM-dd HH:mm')
                : '从未导出'}
              {!settings?.lastExportedAt ? (
                <span className="ml-1 text-[#a86a12]">
                  建议每周导出一次。
                </span>
              ) : null}
            </p>
          </section>

          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
            <h2 className="text-[14px] font-semibold text-ink">数据保留</h2>
            <p className="mt-0.5 text-[11px] leading-5 text-ink/40">
              客户要求删除时应删除对应记录；归档超过 12 个月的客户可每年清理一次。
            </p>
            <div className="mt-3">
              <Button size="sm" variant="secondary" onClick={handlePurge}>
                <Trash2 size={14} />
                清理归档超过 12 个月的客户
              </Button>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
            <h2 className="text-[14px] font-semibold text-ink">重置</h2>
            <p className="mt-0.5 text-[11px] leading-5 text-ink/40">
              重置前先导出备份。没有备份就没有撤销。
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={handleResetDemo}>
                <RefreshCw size={14} />
                恢复演示数据
              </Button>
              <Button size="sm" variant="danger" onClick={handleClear}>
                <Trash2 size={14} />
                清空全部数据
              </Button>
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-2xl border border-[#c8ded1] bg-[#f1f8f4] p-4 sm:p-5">
            <div className="flex items-start gap-2.5">
              <ShieldCheck size={18} className="mt-0.5 text-[#2d6a4f]" />
              <div className="text-[12px] leading-5 text-[#23543e]/80">
                <p className="font-medium text-[#23543e]">安全边界</p>
                <ul className="mt-1 space-y-1">
                  <li>无后端、无密钥、无第三方追踪脚本。</li>
                  <li>不自动发送 WhatsApp，不读取聊天记录。</li>
                  <li>不托管 PDF；电子书交付由 MoR 负责。</li>
                  <li>客户手机号只存本机；导出文件由你自己保管。</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
            <h2 className="text-[14px] font-semibold text-ink">快捷入口</h2>
            <div className="mt-3 grid gap-1.5">
              {[
                ['/calendar', '合规日历与规则库'],
                ['/product', '产品与结账链接'],
                ['/orders', '订单对账'],
                ['/ar', '阿语落地页预览'],
              ].map(([to, label]) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center justify-between rounded-lg px-2.5 py-2 text-[12px] text-ink/65 transition-colors hover:bg-[#fbf8f2] hover:text-ink"
                >
                  {label}
                  <span className="text-ink/25">›</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-semibold text-ink">关于</h2>
              <Badge tone="sand">v{APP_VERSION}</Badge>
            </div>
            <div className="mt-2 space-y-1 text-[11px] leading-5 text-ink/45">
              <p>城市：{settings?.city ?? '利雅得'} · 时区：Asia/Riyadh</p>
              <p>严格度：{settings?.strictness === 'strict' ? '严格' : '宽松'}</p>
              <p>
                这是一个内部工作台，不是电子书商城，也不是自动群发工具。
              </p>
              <p>
                模板与规则来自原始截图和公开资料，未核实项均标注；模板为 AI 起草，使用前请自行核对。
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
