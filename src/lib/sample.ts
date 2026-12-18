import type { Doc, TemplateId } from '../types'
import type { Preset } from './presets'
import { addDays, today } from './format'

const from = {
  name: 'Northwind Studio',
  email: 'hello@northwind.example',
  phone: '+1 555 010 2030',
  address: '12 Harbour Street\nPortland, OR 97201',
  taxId: '',
}
const to = {
  name: 'Acme Corporation',
  email: 'accounts@acme.example',
  phone: '',
  address: '400 Market Ave\nSan Francisco, CA 94105',
  taxId: '',
}

/** Example document used for previews in the gallery and guides. */
export function sampleDoc(p: Partial<Preset> & { design?: TemplateId }): Doc {
  // Pre-rendered pages use a fixed date so their content only changes when the site does; browsers show today.
  const issue = typeof window === 'undefined' ? '2026-01-15' : today()
  const type = p.type ?? 'invoice'
  return {
    id: 'sample',
    type,
    number: { invoice: 'INV-0042', quote: 'QUO-0042', estimate: 'EST-0042', proforma: 'PRO-0042', receipt: 'REC-0042', credit: 'CRN-0042', po: 'PO-0042' }[type],
    status: type === 'receipt' ? 'paid' : 'sent',
    issueDate: issue,
    dueDate: type === 'receipt' || type === 'credit' ? '' : addDays(issue, 14),
    currency: 'USD',
    locale: 'en-US',
    language: 'en',
    columns: p.columns ?? 'standard',
    from,
    to,
    logo: '',
    items: (p.items ?? [
      { description: 'Brand identity design', qty: 1, rate: 2400 },
      { description: 'Website design and build', qty: 1, rate: 5800 },
      { description: 'Monthly support retainer', qty: 3, rate: 450 },
    ]).map((i, n) => ({ ...i, id: String(n) })),
    taxLabel: 'Tax',
    taxRate: 0,
    discountType: 'percent',
    discount: p.discount ?? 0,
    shipping: p.shipping ?? 0,
    amountPaid: 0,
    depositPercent: 0,
    paidAt: '',
    notes: p.notes ?? 'Thank you for your business!',
    terms: p.terms ?? '',
    payment: type === 'invoice' || type === 'proforma' ? 'Bank: First Example Bank\nAccount: 1234 5678' : '',
    paymentLink: '',
    showQr: true,
    signature: '',
    signatureName: '',
    template: p.design ?? 'modern',
    accent: p.accent ?? '#0f766e',
    createdAt: 0,
    updatedAt: 0,
  }
}
