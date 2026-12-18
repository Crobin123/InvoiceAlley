import type { Doc, DocType } from '../types'

export const DOC_TYPES: { id: DocType; label: string; short: string; hint: string }[] = [
  { id: 'invoice', label: 'Invoice', short: 'Invoice', hint: 'Request payment for work or goods' },
  { id: 'quote', label: 'Quote', short: 'Quote', hint: 'A fixed price offer before work starts' },
  { id: 'estimate', label: 'Estimate', short: 'Estimate', hint: 'An approximate cost that may change' },
  { id: 'proforma', label: 'Proforma Invoice', short: 'Proforma', hint: 'A preliminary invoice, often for customs or prepayment' },
  { id: 'receipt', label: 'Receipt', short: 'Receipt', hint: 'Proof that a payment was received' },
  { id: 'credit', label: 'Credit Note', short: 'Credit', hint: 'Refund or reduce an earlier invoice' },
  { id: 'po', label: 'Purchase Order', short: 'PO', hint: 'Order goods or services from a supplier' },
]

export const docLabel = (t: DocType) => DOC_TYPES.find((d) => d.id === t)?.label ?? 'Document'

/** Document types that have a "valid until" / "due" style second date. */
export const hasSecondDate = (t: DocType) => t === 'invoice' || t === 'quote' || t === 'estimate' || t === 'proforma' || t === 'po'
/** Offer-like documents whose "paid" status reads as "accepted". */
export const isOffer = (t: DocType) => t === 'quote' || t === 'estimate' || t === 'proforma'

export const CURRENCIES = [
  'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NZD', 'CHF', 'JPY', 'CNY', 'INR', 'SGD', 'HKD',
  'SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'ZAR', 'NGN', 'KES', 'GHS', 'EGP', 'AED', 'SAR',
  'BRL', 'MXN', 'ARS', 'COP', 'CLP', 'PHP', 'IDR', 'MYR', 'THB', 'VND', 'PKR', 'BDT',
  'KRW', 'TRY', 'ILS',
]

export const LOCALES: { id: string; label: string }[] = [
  { id: 'en-US', label: 'English (US) · 12/31/2026' },
  { id: 'en-GB', label: 'English (UK) · 31/12/2026' },
  { id: 'en-CA', label: 'English (Canada)' },
  { id: 'en-AU', label: 'English (Australia)' },
  { id: 'en-IN', label: 'English (India) · 1,00,000' },
  { id: 'de-DE', label: 'Deutsch · 1.000,00' },
  { id: 'fr-FR', label: 'Français · 1 000,00' },
  { id: 'es-ES', label: 'Español' },
  { id: 'it-IT', label: 'Italiano' },
  { id: 'nl-NL', label: 'Nederlands' },
  { id: 'pt-BR', label: 'Português (Brasil)' },
  { id: 'ja-JP', label: '日本語' },
]

export function money(n: number, currency: string, locale: string) {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(n || 0)
  } catch {
    return `${currency} ${(n || 0).toFixed(2)}`
  }
}

export function fmtDate(iso: string, locale: string) {
  if (!iso) return ''
  const d = new Date(iso + 'T00:00:00')
  if (isNaN(d.getTime())) return iso
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(d)
  } catch {
    return iso
  }
}

export const today = () => toISO(new Date())
export const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export function addDays(iso: string, days: number) {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return toISO(d)
}

const round = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

export function totals(doc: Doc) {
  const subtotal = round(doc.items.reduce((s, i) => s + (i.qty || 0) * (i.rate || 0), 0))
  const discountAmt = round(
    doc.discountType === 'percent' ? (subtotal * (doc.discount || 0)) / 100 : doc.discount || 0,
  )
  const afterDiscount = Math.max(0, subtotal - discountAmt)
  // Lines can be marked tax-free; the discount is shared across lines in proportion to their value.
  const taxableLines = doc.items.reduce((s, i) => s + (i.taxable === false ? 0 : (i.qty || 0) * (i.rate || 0)), 0)
  const taxBase = subtotal > 0 ? taxableLines * (afterDiscount / subtotal) : 0
  const tax = round((taxBase * (doc.taxRate || 0)) / 100)
  const total = round(afterDiscount + tax + (doc.shipping || 0))
  const paid = doc.type === 'receipt' ? total : round(doc.amountPaid || 0)
  const due = round(total - paid)
  const depositPct = doc.type === 'invoice' || isOffer(doc.type) ? Math.min(100, Math.max(0, doc.depositPercent || 0)) : 0
  const deposit = round((total * depositPct) / 100)
  return { subtotal, discountAmt, tax, total, paid, due, deposit, depositPct, someTaxFree: doc.items.some((i) => i.taxable === false) }
}

export type EffectiveStatus = 'draft' | 'sent' | 'partial' | 'paid' | 'overdue'
export function effectiveStatus(doc: Doc): EffectiveStatus {
  if (doc.type === 'receipt') return 'paid'
  if (doc.status === 'paid') return 'paid'
  if (doc.type === 'invoice' && doc.status === 'sent' && doc.dueDate && doc.dueDate < today()) return 'overdue'
  if (doc.type === 'invoice' && doc.status === 'sent' && (doc.amountPaid || 0) > 0) return 'partial'
  return doc.status
}

/** Returns rgba() for a hex color at the given alpha. */
export function tint(hex: string, alpha: number) {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(full, 16)
  if (isNaN(n)) return `rgba(0,0,0,${alpha})`
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`
}

export const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)

/**
 * Adds dashes to phone numbers as they are typed: 4415257896 → 441-525-7896,
 * 14415257896 → 1-441-525-7896. International numbers starting with "+" and
 * unusual lengths are left as typed, so nobody's number gets mangled.
 */
export function formatPhone(next: string, prev = ''): string {
  if (/^\s*\+/.test(next) || /[a-z]/i.test(next)) return next // international or extension: keep as typed
  let digits = next.replace(/\D/g, '')
  // Backspacing over a dash removes the digit before it instead of getting stuck.
  if (next.length < prev.length && digits === prev.replace(/\D/g, '')) digits = digits.slice(0, -1)
  if (digits.length === 11 && digits[0] === '1') return `1-${digits.slice(1, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`
  if (digits.length > 10) return next.replace(/[^\d\s()+-]/g, '')
  if (digits.length > 6) return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
  if (digits.length > 3) return `${digits.slice(0, 3)}-${digits.slice(3)}`
  return digits
}

/** Adds https:// when someone types a bare address like paypal.me/name. */
export function normalizeUrl(u: string) {
  const t = u.trim()
  if (!t) return ''
  return /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`
}
