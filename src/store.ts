import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CatalogItem, Client, Doc, DocType, Party, Profile, Status } from './types'
import { addDays, today, uid } from './lib/format'

export const emptyParty = (): Party => ({ name: '', email: '', phone: '', address: '', taxId: '' })

const defaultProfile = (): Profile => ({
  from: emptyParty(),
  logo: '',
  currency: guessCurrency(),
  locale: guessLocale(),
  template: 'modern',
  accent: '#0f766e',
  taxLabel: 'Tax',
  taxRate: 0,
  dueDays: 14,
  notes: 'Thank you for your business!',
  terms: '',
  payment: '',
  prefixes: { invoice: 'INV-', quote: 'QUO-', receipt: 'REC-', credit: 'CRN-' },
  next: { invoice: 1, quote: 1, receipt: 1, credit: 1 },
})

function guessLocale() {
  const l = typeof navigator !== 'undefined' ? navigator.language : 'en-US'
  return l && l.includes('-') ? l : 'en-US'
}
function guessCurrency() {
  const region = guessLocale().split('-')[1]
  const map: Record<string, string> = {
    US: 'USD', GB: 'GBP', CA: 'CAD', AU: 'AUD', NZ: 'NZD', IN: 'INR', JP: 'JPY', CH: 'CHF',
    SG: 'SGD', ZA: 'ZAR', NG: 'NGN', KE: 'KES', BR: 'BRL', MX: 'MXN', PH: 'PHP', AE: 'AED',
    DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR', IE: 'EUR', PT: 'EUR', BE: 'EUR', AT: 'EUR', FI: 'EUR',
  }
  return map[region] ?? 'USD'
}

export const formatNumber = (p: Profile, t: DocType) =>
  `${p.prefixes[t]}${String(p.next[t]).padStart(4, '0')}`

interface State {
  docs: Doc[]
  currentId: string | null
  profile: Profile
  clients: Client[]
  catalog: CatalogItem[]
  dark: boolean
  newDoc: (type?: DocType, base?: Partial<Doc>) => string
  updateDoc: (id: string, patch: Partial<Doc>) => void
  deleteDoc: (id: string) => void
  duplicateDoc: (id: string) => string | null
  convertDoc: (id: string, type: DocType) => string | null
  open: (id: string) => void
  setStatus: (id: string, status: Status) => void
  updateProfile: (patch: Partial<Profile>) => void
  saveClient: (c: Party & { id?: string }) => string
  deleteClient: (id: string) => void
  saveCatalog: (c: Omit<CatalogItem, 'id'> & { id?: string }) => void
  deleteCatalog: (id: string) => void
  toggleDark: () => void
  importData: (data: unknown) => boolean
  resetAll: () => void
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      docs: [],
      currentId: null,
      profile: defaultProfile(),
      clients: [],
      catalog: [],
      dark: false,

      newDoc: (type = 'invoice', base = {}) => {
        const p = get().profile
        const issue = today()
        const doc: Doc = {
          id: uid(),
          type,
          number: formatNumber(p, type),
          status: type === 'receipt' ? 'paid' : 'draft',
          issueDate: issue,
          dueDate: type === 'receipt' || type === 'credit' ? '' : addDays(issue, type === 'quote' ? 30 : p.dueDays),
          currency: p.currency,
          locale: p.locale,
          from: { ...p.from },
          to: emptyParty(),
          logo: p.logo,
          items: [{ id: uid(), description: '', qty: 1, rate: 0 }],
          taxLabel: p.taxLabel,
          taxRate: p.taxRate,
          discountType: 'percent',
          discount: 0,
          shipping: 0,
          amountPaid: 0,
          notes: p.notes,
          terms: p.terms,
          payment: p.payment,
          template: p.template,
          accent: p.accent,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          ...base,
        }
        // keep the fresh identity/number even when copying from a base doc
        doc.id = uid()
        doc.type = type
        doc.number = formatNumber(p, type)
        set((s) => ({
          docs: [doc, ...s.docs],
          currentId: doc.id,
          profile: { ...s.profile, next: { ...s.profile.next, [type]: s.profile.next[type] + 1 } },
        }))
        return doc.id
      },

      updateDoc: (id, patch) =>
        set((s) => ({
          docs: s.docs.map((d) => (d.id === id ? { ...d, ...patch, updatedAt: Date.now() } : d)),
        })),

      deleteDoc: (id) =>
        set((s) => {
          const docs = s.docs.filter((d) => d.id !== id)
          return { docs, currentId: s.currentId === id ? (docs[0]?.id ?? null) : s.currentId }
        }),

      duplicateDoc: (id) => {
        const d = get().docs.find((x) => x.id === id)
        if (!d) return null
        const issue = today()
        return get().newDoc(d.type, {
          ...d,
          items: d.items.map((i) => ({ ...i, id: uid() })),
          status: d.type === 'receipt' ? 'paid' : 'draft',
          amountPaid: 0,
          issueDate: issue,
          dueDate: d.dueDate ? addDays(issue, get().profile.dueDays) : '',
          createdAt: Date.now(),
        })
      },

      convertDoc: (id, type) => {
        const d = get().docs.find((x) => x.id === id)
        if (!d) return null
        const issue = today()
        return get().newDoc(type, {
          ...d,
          items: d.items.map((i) => ({ ...i, id: uid() })),
          status: type === 'receipt' ? 'paid' : 'draft',
          amountPaid: 0,
          issueDate: issue,
          dueDate: type === 'invoice' ? addDays(issue, get().profile.dueDays) : type === 'quote' ? addDays(issue, 30) : '',
          createdAt: Date.now(),
        })
      },

      open: (id) => set({ currentId: id }),

      setStatus: (id, status) => get().updateDoc(id, { status }),

      updateProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),

      saveClient: (c) => {
        const id = c.id ?? uid()
        set((s) => {
          const exists = s.clients.some((x) => x.id === id)
          const client: Client = { ...emptyParty(), ...c, id }
          return { clients: exists ? s.clients.map((x) => (x.id === id ? client : x)) : [...s.clients, client] }
        })
        return id
      },
      deleteClient: (id) => set((s) => ({ clients: s.clients.filter((c) => c.id !== id) })),

      saveCatalog: (c) =>
        set((s) => {
          const id = c.id ?? uid()
          const item = { ...c, id }
          const exists = s.catalog.some((x) => x.id === id)
          return { catalog: exists ? s.catalog.map((x) => (x.id === id ? item : x)) : [...s.catalog, item] }
        }),
      deleteCatalog: (id) => set((s) => ({ catalog: s.catalog.filter((c) => c.id !== id) })),

      toggleDark: () => {
        const dark = !get().dark
        document.documentElement.classList.toggle('dark', dark)
        set({ dark })
      },

      importData: (data) => {
        const d = data as Partial<State>
        if (!d || typeof d !== 'object' || !Array.isArray(d.docs)) return false
        set({
          docs: d.docs,
          clients: Array.isArray(d.clients) ? d.clients : [],
          catalog: Array.isArray(d.catalog) ? d.catalog : [],
          profile: { ...defaultProfile(), ...(d.profile ?? {}) },
          currentId: d.docs[0]?.id ?? null,
        })
        return true
      },

      resetAll: () =>
        set({ docs: [], clients: [], catalog: [], profile: defaultProfile(), currentId: null }),
    }),
    { name: 'invoicealley', version: 1 },
  ),
)
