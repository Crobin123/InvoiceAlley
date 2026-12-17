export type DocType = 'invoice' | 'quote' | 'receipt' | 'credit'
export type Status = 'draft' | 'sent' | 'paid'
export type TemplateId = 'classic' | 'modern' | 'minimal' | 'bold'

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
  notes: string
  terms: string
  payment: string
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
  template: TemplateId
  accent: string
  taxLabel: string
  taxRate: number
  dueDays: number
  notes: string
  terms: string
  payment: string
  prefixes: Record<DocType, string>
  next: Record<DocType, number>
}
