export type DocType = 'invoice' | 'quote' | 'estimate' | 'proforma' | 'receipt' | 'credit' | 'po'
export type Status = 'draft' | 'sent' | 'paid'
export type TemplateId = 'classic' | 'modern' | 'minimal' | 'bold' | 'midnight'
export type Columns = 'standard' | 'hourly' | 'daily' | 'products'
export type LangId = 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'nl' | 'sv' | 'pl' | 'tr' | 'id' | 'ja' | 'zh' | 'ko' | 'hi' | 'ru'

export interface Party {
  name: string
  email: string
  phone: string
  address: string
  taxId: string
}

export interface Client extends Party {
  id: string
}

export interface LineItem {
  id: string
  description: string
  qty: number
  rate: number
  /** false = this line is excluded from tax (e.g. tax-exempt labor). */
  taxable?: boolean
}

export interface CatalogItem {
  id: string
  description: string
  rate: number
}

export interface Doc {
  id: string
  type: DocType
  number: string
  status: Status
  issueDate: string
  dueDate: string
  currency: string
  locale: string
  language: LangId
  columns: Columns
  from: Party
  to: Party
  logo: string
  items: LineItem[]
  taxLabel: string
  taxRate: number
  discountType: 'percent' | 'fixed'
  discount: number
  shipping: number
  amountPaid: number
  /** Deposit requested up front, as a % of the total (0 = none). */
  depositPercent: number
  /** Date the document was marked paid (YYYY-MM-DD), for "paid this month". */
  paidAt: string
  notes: string
  terms: string
  payment: string
  paymentLink: string
  showQr: boolean
  signature: string
  signatureName: string
  template: TemplateId
  accent: string
  createdAt: number
  updatedAt: number
}

export interface Profile {
  from: Party
  logo: string
  currency: string
  locale: string
  language: LangId
  template: TemplateId
  accent: string
  taxLabel: string
  taxRate: number
  dueDays: number
  notes: string
  terms: string
  payment: string
  paymentLink: string
  signature: string
  signatureName: string
  prefixes: Record<DocType, string>
  next: Record<DocType, number>
}
