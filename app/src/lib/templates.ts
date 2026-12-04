import type { Product, Template } from '../types'

export const templateVariables = ['name', 'book', 'price', 'link'] as const
export type TemplateVariable = (typeof templateVariables)[number]
export type VariableValues = Record<string, string>

export function renderText(
  text: string,
  values: VariableValues,
): string {
  return text.replace(
    /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g,
    (_match, key: string) => values[key]?.trim() || `{{${key}}}`,
  )
}

export function renderTemplate(
  template: Pick<Template, 'bodyAr'>,
  values: VariableValues,
): string {
  return renderText(template.bodyAr, values)
}

export function missingVariables(
  template: Pick<Template, 'variables'>,
  values: VariableValues,
): string[] {
  return template.variables.filter((key) => !values[key]?.trim())
}

export function hasPlaceholder(text: string): boolean {
  return /\{\{\s*[a-zA-Z0-9_]+\s*\}\}/.test(text)
}

const SENSITIVE_TERMS = [
  '政治',
  '教派',
  '宗教争议',
  '酒精',
  '猪肉',
  '色情',
  'سياسة',
  'مذهب',
  'طائفة',
  'نزاع ديني',
  'خمر',
  'لحم الخنزير',
  'إباحي',
  'جنس',
]

export function scanSensitive(text: string): string[] {
  const normalized = text.toLowerCase()
  return SENSITIVE_TERMS.filter((term) => normalized.includes(term.toLowerCase()))
}

export function buildWaLink(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, '')
  if (!digits) return ''
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}

export function defaultVariables(product?: Product): VariableValues {
  return {
    name: '',
    book: product?.titleAr ?? '',
    price: product ? String(product.priceSar) : '',
    link: product?.checkoutUrl ?? '',
  }
}

export function sampleVariables(product?: Product): VariableValues {
  return {
    name: 'أحمد',
    book: product?.titleAr || 'كتاب تجريبي',
    price: product ? String(product.priceSar) : '49',
    link: product?.checkoutUrl || 'https://example.com/checkout',
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(area)
      return ok
    } catch {
      return false
    }
  }
}
