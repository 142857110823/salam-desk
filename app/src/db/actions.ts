import type {
  Lead,
  MessageLog,
  Order,
  Product,
  Rule,
  Settings,
  Stage,
  Template,
} from '../types'
import { db } from './database'
import { seedIfEmpty } from './seed'

export const APP_VERSION = '0.1.0'
export const SCHEMA_VERSION = 1

export async function updateLead(
  id: number,
  patch: Partial<Lead>,
): Promise<void> {
  await db.leads.update(id, patch)
}

export async function addLead(
  input: Omit<Lead, 'id' | 'createdAt'>,
): Promise<number> {
  return db.leads.add({ ...input, createdAt: new Date().toISOString() })
}

export async function setLeadStage(id: number, stage: Stage): Promise<void> {
  await db.leads.update(id, { stage })
}

export async function setConsent(id: number, consent: boolean): Promise<void> {
  await db.leads.update(id, { consentToLink: consent })
}

export async function setDnd(id: number, dnd: boolean): Promise<void> {
  await db.leads.update(id, { doNotDisturb: dnd })
}

export async function updateLeadNote(id: number, note: string): Promise<void> {
  await db.leads.update(id, { note })
}

export async function setNextAction(
  id: number,
  iso: string,
): Promise<void> {
  await db.leads.update(id, { nextActionAt: iso })
}

export async function markReplied(id: number): Promise<void> {
  await db.leads.update(id, { lastReplyAt: new Date().toISOString() })
}

export async function softDeleteLead(id: number): Promise<void> {
  await db.leads.update(id, {
    deletedAt: new Date().toISOString(),
    stage: 'paused',
  })
}

export async function addTemplate(
  input: Omit<Template, 'id' | 'createdAt'>,
): Promise<number> {
  return db.templates.add({
    ...input,
    createdAt: new Date().toISOString(),
  })
}

export async function purgeArchivedLeads(
  olderThanDays = 365,
): Promise<number> {
  const cutoff = Date.now() - olderThanDays * 86_400_000
  const archived = await db.leads
    .filter(
      (lead) =>
        Boolean(lead.deletedAt) &&
        new Date(lead.deletedAt!).getTime() < cutoff,
    )
    .toArray()
  const ids = archived
    .map((lead) => lead.id)
    .filter((id): id is number => typeof id === 'number')

  if (ids.length === 0) return 0

  await db.transaction('rw', [db.leads, db.messageLogs], async () => {
    await db.messageLogs.where('leadId').anyOf(ids).delete()
    await db.leads.bulkDelete(ids)
  })

  return ids.length
}

export async function logMessage(
  input: Omit<MessageLog, 'id'>,
): Promise<number> {
  return db.messageLogs.add(input)
}

export async function confirmSent(
  leadId: number,
  logId: number,
  nextActionAt?: string,
): Promise<void> {
  await db.transaction('rw', [db.leads, db.messageLogs], async () => {
    await db.messageLogs.update(logId, { confirmedSent: true })
    const patch: Partial<Lead> = {
      lastContactAt: new Date().toISOString(),
    }
    if (nextActionAt) patch.nextActionAt = nextActionAt
    await db.leads.update(leadId, patch)
  })
}

export async function saveRule(rule: Rule): Promise<void> {
  await db.rules.put(rule)
}

export async function saveProduct(
  product: Omit<Product, 'id' | 'createdAt'> & {
    id?: number
    createdAt?: string
  },
): Promise<number> {
  const record: Product = {
    ...product,
    createdAt: product.createdAt ?? new Date().toISOString(),
  }
  if (product.id) {
    await db.products.put(record)
    return product.id
  }
  return db.products.add(record)
}

export async function saveSettings(settings: Settings): Promise<void> {
  await db.settings.put(settings)
}

export async function addOrder(order: Omit<Order, 'id'>): Promise<number> {
  return db.orders.add(order)
}

export async function updateOrderStatus(
  id: number,
  status: Order['status'],
): Promise<void> {
  await db.orders.update(id, { status })
}

export interface Snapshot {
  schema_version: number
  app_version: string
  exported_at: string
  data: {
    leads: Lead[]
    templates: Template[]
    messageLogs: MessageLog[]
    rules: Rule[]
    products: Product[]
    orders: Order[]
    settings: Settings[]
  }
}

export async function exportSnapshot(): Promise<Snapshot> {
  const [leads, templates, messageLogs, rules, products, orders, settings] =
    await Promise.all([
      db.leads.toArray(),
      db.templates.toArray(),
      db.messageLogs.toArray(),
      db.rules.toArray(),
      db.products.toArray(),
      db.orders.toArray(),
      db.settings.toArray(),
    ])

  return {
    schema_version: SCHEMA_VERSION,
    app_version: APP_VERSION,
    exported_at: new Date().toISOString(),
    data: { leads, templates, messageLogs, rules, products, orders, settings },
  }
}

export async function importSnapshot(raw: string): Promise<void> {
  const parsed = JSON.parse(raw) as Partial<Snapshot>
  if (!parsed || !parsed.data || typeof parsed.data !== 'object') {
    throw new Error('文件格式不正确：缺少 data 字段')
  }
  if (parsed.schema_version !== SCHEMA_VERSION) {
    throw new Error(
      `数据版本不匹配：文件为 ${parsed.schema_version ?? '未知'}，当前为 ${SCHEMA_VERSION}`,
    )
  }
  const data = parsed.data
  const arrays = [
    data.leads,
    data.templates,
    data.messageLogs,
    data.rules,
    data.products,
    data.orders,
    data.settings,
  ]
  if (arrays.some((value) => !Array.isArray(value))) {
    throw new Error('文件格式不正确：数据表缺失或不是数组')
  }

  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear()
    }
    await db.leads.bulkAdd(data.leads ?? [])
    await db.templates.bulkAdd(data.templates ?? [])
    await db.messageLogs.bulkAdd(data.messageLogs ?? [])
    await db.rules.bulkPut(data.rules ?? [])
    await db.products.bulkAdd(data.products ?? [])
    await db.orders.bulkAdd(data.orders ?? [])
    await db.settings.bulkAdd(data.settings ?? [])
  })
}

export async function clearAllData(): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear()
    }
  })
}

export async function resetDemoData(): Promise<void> {
  await clearAllData()
  await seedIfEmpty()
}
