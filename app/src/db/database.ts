import Dexie, { type Table } from 'dexie'
import type {
  Lead,
  MessageLog,
  Order,
  Product,
  Rule,
  SendPlan,
  Settings,
  Template,
} from '../types'

export class AppDatabase extends Dexie {
  leads!: Table<Lead, number>
  templates!: Table<Template, number>
  messageLogs!: Table<MessageLog, number>
  sendPlans!: Table<SendPlan, number>
  rules!: Table<Rule, string>
  products!: Table<Product, number>
  orders!: Table<Order, number>
  settings!: Table<Settings, number>

  constructor() {
    super('salam-desk')
    this.version(1).stores({
      leads: '++id, stage, nextActionAt, deletedAt',
      templates: '++id, stage, variant, status',
      messageLogs: '++id, leadId, templateId, sentAt',
      sendPlans: '++id, leadId, plannedAtRiyadh, status',
      rules: 'id, type, severity, enabled',
      products: '++id, status',
      orders: '++id, productId, leadId, status',
      settings: '++id',
    })
  }
}

export const db = new AppDatabase()
