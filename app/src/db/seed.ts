import {
  defaultLeads,
  defaultProducts,
  defaultRules,
  defaultSettings,
  defaultTemplates,
} from '../data/defaults'
import { db } from './database'

export async function seedIfEmpty(): Promise<void> {
  const count = await db.settings.count()
  if (count > 0) return

  const now = new Date()
  const createdAt = now.toISOString()

  await db.transaction(
    'rw',
    [
      db.leads,
      db.templates,
      db.messageLogs,
      db.rules,
      db.products,
      db.settings,
    ],
    async () => {
      await db.rules.bulkPut(defaultRules)

      const templateIds = await db.templates.bulkAdd(
        defaultTemplates.map((template) => ({ ...template, createdAt })),
        { allKeys: true },
      )

      const leadIds = await db.leads.bulkAdd(defaultLeads(now), {
        allKeys: true,
      })

      await db.products.bulkAdd(defaultProducts(now))
      await db.settings.add(defaultSettings(now))

      const greetTemplateId = templateIds[0]
      const introTemplateId = templateIds[3]
      const firstLeadId = leadIds[0]
      const secondLeadId = leadIds[1]

      if (greetTemplateId && firstLeadId) {
        await db.messageLogs.add({
          demo: true,
          leadId: firstLeadId,
          templateId: greetTemplateId,
          renderedText: defaultTemplates[0].bodyAr,
          channel: 'manual',
          sentAt: new Date(now.getTime() - 2 * 86_400_000).toISOString(),
          gateResult: 'pass',
          confirmedSent: true,
        })
      }

      if (introTemplateId && secondLeadId) {
        await db.messageLogs.add({
          demo: true,
          leadId: secondLeadId,
          templateId: introTemplateId,
          renderedText: defaultTemplates[3].bodyAr,
          channel: 'manual',
          sentAt: new Date(now.getTime() - 3 * 86_400_000).toISOString(),
          gateResult: 'pass',
          confirmedSent: true,
        })
      }
    },
  )
}
