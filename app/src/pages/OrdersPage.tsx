import { CircleDollarSign, Download, Plus, Receipt } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { addOrder, updateOrderStatus } from '../db/actions'
import { db } from '../db/database'
import { formatRiyadh } from '../lib/time'
import { PageHeader } from '../components/PageHeader'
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
  provider: 'MoR',
  providerOrderId: '',
  amount: 0,
  currency: 'SAR',
  paidAt: new Date().toISOString().slice(0, 16),
  leadId: '',
  note: '',
}

function parseCsv(text: string): Array<Record<string, string>> {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0)
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map((header) => header.trim())
  return lines.slice(1).map((line) => {
    const cells = line.split(',').map((cell) => cell.trim())
    return Object.fromEntries(
      headers.map((header, index) => [header, cells[index] ?? '']),
    )
  })
}

export function OrdersPage() {
  const orders = useLiveQuery(() => db.orders.toArray(), [], [])
  const products = useLiveQuery(() => db.products.toArray(), [], [])
  const leads = useLiveQuery(
    () => db.leads.filter((lead) => !lead.deletedAt).toArray(),
    [],
    [],
  )
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [importOpen, setImportOpen] = useState(false)
  const [csv, setCsv] = useState('')

  const product = products[0]
  const sorted = [...orders].sort((a, b) => b.paidAt.localeCompare(a.paidAt))
  const paidTotal = sorted
    .filter((order) => order.status === 'paid' && order.currency === 'SAR')
    .reduce((sum, order) => sum + order.amount, 0)

  const showNotice = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2200)
  }

  const handleAdd = async () => {
    setError('')
    if (!product?.id) {
      setError('先在产品页保存产品，再录入订单。')
      return
    }
    if (!form.providerOrderId.trim()) {
      setError('请填写服务商订单号，便于对账。')
      return
    }
    if (!(form.amount > 0)) {
      setError('金额必须大于 0。')
      return
    }
    if (form.currency !== 'SAR') {
      setError('首版只支持 SAR。其他币种请先在 MoR 后台换算并备注。')
      return
    }
    await addOrder({
      demo: false,
      productId: product.id,
      leadId: form.leadId ? Number(form.leadId) : undefined,
      provider: form.provider.trim() || 'MoR',
      providerOrderId: form.providerOrderId.trim(),
      amount: form.amount,
      currency: form.currency,
      status: 'paid',
      paidAt: new Date(`${form.paidAt}:00+03:00`).toISOString(),
      note: form.note.trim() || undefined,
    })
    setForm(emptyForm)
    showNotice('订单已录入')
  }

  const handleImport = async () => {
    setError('')
    if (!product?.id) {
      setError('先在产品页保存产品，再导入订单。')
      return
    }
    const rows = parseCsv(csv)
    if (rows.length === 0) {
      setError('没有解析到数据。请确认第一行是表头，且至少有一行数据。')
      return
    }
    let imported = 0
    for (const row of rows) {
      const orderId = row.order_id || row.orderId || row.id
      if (!orderId) continue
      const amount = Number(row.amount || 0)
      const currency = (row.currency || 'SAR').toUpperCase()
      const paidAtRaw = row.paid_at || row.paidAt || ''
      const paidAt = paidAtRaw
        ? new Date(paidAtRaw.replace(' ', 'T')).toISOString()
        : new Date().toISOString()
      await addOrder({
        demo: false,
        productId: product.id,
        provider: row.provider || 'MoR',
        providerOrderId: orderId,
        amount: Number.isFinite(amount) ? amount : 0,
        currency,
        status: currency === 'SAR' ? 'paid' : 'pending',
        paidAt,
        note:
          currency === 'SAR'
            ? row.email || undefined
            : `币种 ${currency} 与产品不一致，需人工核对`,
      })
      imported += 1
    }
    setCsv('')
    setImportOpen(false)
    showNotice(`已导入 ${imported} 条订单`)
  }

  return (
    <div>
      <PageHeader
        title="订单对账"
        description="首版不做 webhook 自动对账。从 MoR 后台导出 CSV，手工导入并核对金额与币种。"
        actions={
          <Button size="sm" variant="secondary" onClick={() => setImportOpen(true)}>
            <Download size={14} />
            导入 CSV
          </Button>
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

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl border border-[#eee6d9] bg-white px-3 py-2.5">
          <p className="text-[11px] text-ink/45">已付款订单</p>
          <p className="mt-1 text-[22px] font-semibold tabular-nums text-[#2d6a4f]">
            {sorted.filter((order) => order.status === 'paid').length}
          </p>
        </div>
        <div className="rounded-xl border border-[#eee6d9] bg-white px-3 py-2.5">
          <p className="text-[11px] text-ink/45">SAR 合计</p>
          <p className="mt-1 text-[22px] font-semibold tabular-nums text-[#0e5148]">
            {paidTotal}
          </p>
        </div>
        <div className="rounded-xl border border-[#eee6d9] bg-white px-3 py-2.5">
          <p className="text-[11px] text-ink/45">待核对</p>
          <p className="mt-1 text-[22px] font-semibold tabular-nums text-[#a86a12]">
            {sorted.filter((order) => order.status === 'pending').length}
          </p>
        </div>
        <div className="rounded-xl border border-[#eee6d9] bg-white px-3 py-2.5">
          <p className="text-[11px] text-ink/45">退款</p>
          <p className="mt-1 text-[22px] font-semibold tabular-nums text-[#9f3a2d]">
            {sorted.filter((order) => order.status === 'refunded').length}
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.45fr]">
        <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
          <h2 className="text-[14px] font-semibold text-ink">手工录入</h2>
          <p className="mt-0.5 text-[11px] leading-5 text-ink/40">
            只录入 MoR 后台真实可见的订单；不要用估算值。
          </p>
          <div className="mt-3 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="服务商">
                <TextInput
                  value={form.provider}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      provider: event.target.value,
                    }))
                  }
                  placeholder="MoR（待定）"
                />
              </Field>
              <Field label="订单号">
                <TextInput
                  value={form.providerOrderId}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      providerOrderId: event.target.value,
                    }))
                  }
                  placeholder="从 MoR 后台复制"
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-[0.8fr_0.7fr_1.5fr]">
              <Field label="金额">
                <TextInput
                  type="number"
                  min={0}
                  value={form.amount}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      amount: Number(event.target.value),
                    }))
                  }
                />
              </Field>
              <Field label="币种">
                <Select
                  value={form.currency}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      currency: event.target.value,
                    }))
                  }
                >
                  <option value="SAR">SAR</option>
                  <option value="USD">USD</option>
                </Select>
              </Field>
              <Field label="付款时间">
                <TextInput
                  type="datetime-local"
                  value={form.paidAt}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      paidAt: event.target.value,
                    }))
                  }
                />
              </Field>
            </div>
            <Field label="关联客户" hint="可选">
              <Select
                value={form.leadId}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    leadId: event.target.value,
                  }))
                }
              >
                <option value="">不关联</option>
                {leads.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="备注" hint="可选">
              <Textarea
                value={form.note}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    note: event.target.value,
                  }))
                }
                placeholder="例如：客户用 Mada 卡支付成功。"
              />
            </Field>
            <Button className="w-full" onClick={handleAdd}>
              <Plus size={14} />
              录入已付款订单
            </Button>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e3dbcd] bg-[#fffdf8] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[14px] font-semibold text-ink">订单列表</h2>
              <p className="mt-0.5 text-[11px] text-ink/40">
                金额或币种不一致时，不会自动标记为已付款。
              </p>
            </div>
            <Receipt size={18} className="text-ink/25" />
          </div>

          {sorted.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="还没有订单记录"
                description="先用 MoR（通道待定）跑通一笔真实付款，再回到这里手工录入或导入 CSV。"
              />
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              {sorted.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-[#eee6d9] bg-white px-3.5 py-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-ink">
                        {order.provider} · {order.providerOrderId}
                        <Badge
                          tone={
                            order.status === 'paid'
                              ? 'green'
                              : order.status === 'pending'
                                ? 'amber'
                                : 'red'
                          }
                        >
                          {order.status === 'paid'
                            ? '已付款'
                            : order.status === 'pending'
                              ? '待核对'
                              : '已退款'}
                        </Badge>
                        {order.currency !== 'SAR' ? (
                          <Badge tone="red">币种不符</Badge>
                        ) : null}
                      </p>
                      <p className="mt-1 text-[11px] text-ink/45">
                        {formatRiyadh(order.paidAt, 'yyyy-MM-dd HH:mm')} ·{' '}
                        {order.amount} {order.currency}
                        {order.leadId ? ` · 客户 #${order.leadId}` : ''}
                      </p>
                      {order.note ? (
                        <p className="mt-1 text-[11px] text-ink/40">
                          {order.note}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {order.status !== 'paid' ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            void updateOrderStatus(order.id!, 'paid')
                          }
                        >
                          标记已付
                        </Button>
                      ) : null}
                      {order.status === 'paid' ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            void updateOrderStatus(order.id!, 'refunded')
                          }
                        >
                          标记退款
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="导入 MoR 订单 CSV"
        description="支持表头 order_id, amount, currency, paid_at, email。首版只自动标记 SAR 订单为已付款。"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setImportOpen(false)}
            >
              取消
            </Button>
            <Button size="sm" onClick={handleImport}>
              <Download size={14} />
              导入
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <div className="rounded-xl bg-[#fbf8f2] px-3 py-2.5 text-[11px] leading-5 text-ink/50">
            示例表头：
            <code className="mx-1 rounded bg-white px-1 py-0.5 font-mono text-[10px]">
              order_id,amount,currency,paid_at,email
            </code>
            <br />
            非 SAR 订单会以"待核对"导入，不会被算作成交。
          </div>
          <Field label="CSV 内容">
            <Textarea
              className="min-h-40 font-mono text-[11px]"
              value={csv}
              onChange={(event) => setCsv(event.target.value)}
              placeholder={`order_id,amount,currency,paid_at,email\nGR-1001,49,SAR,2026-12-03 18:20,test@example.com`}
            />
          </Field>
          <p className="flex items-center gap-1.5 text-[11px] text-ink/40">
            <CircleDollarSign size={13} />
            金额必须与产品价格一致；不一致时请人工核对，不要直接算成交。
          </p>
        </div>
      </Modal>
    </div>
  )
}
