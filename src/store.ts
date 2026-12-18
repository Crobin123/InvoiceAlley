import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CatalogItem, Client, Doc, DocType, LangId, Party, Profile, Status } from './types'
import { addDays, hasSecondDate, today, uid } from './lib/format'
import { LANGUAGES } from './lib/i18n'
import type { Preset } from './lib/presets'

export const emptyParty = (): Party => ({ name: '', email: '', phone: '', address: '', taxId: '' })

const defaultProfile = (): Profile => ({
  from: emptyParty(),
  logo: '',
  currency: guessCurrency(),
  locale: guessLocale(),
  language: guessLanguage(),
  template: 'modern',
  accent: '#0f766e',
  taxLabel: 'Tax',
  taxRate: 0,
  dueDays: 14,
  notes: 'Thank you for your business!',
  terms: '',
  payment: '',
  paymentLink: '',
  signature: '',
  signatureName: '',
  prefixes: { ...DEFAULT_PREFIXES },
  next: { invoice: 1, quote: 1, estimate: 1, proforma: 1, receipt: 1, credit: 1, po: 1 },
})

const DEFAULT_PREFIXES: Record<DocType, string> = {
  invoice: 'INV-', quote: 'QUO-', estimate: 'EST-', proforma: 'PRO-', receipt: 'REC-', credit: 'CRN-', po: 'PO-',
}

function guessLanguage(): LangId {
  const l = (typeof navigator !== 'undefined' ? navigator.language : 'en').slice(0, 2)
  return (LANGUAGES.find((x) => x.id === l)?.id ?? 'en') as LangId
}

/** Second date (due / valid until / delivery) offset for a new document. */
const secondDateDays = (type: DocType, dueDays: number) =>
  type === 'invoice' ? dueDays : type === 'po' ? 14 : 30

/** Fills in fields added in later versions so older saved data keeps working. */
export function normalizeDoc(d: Partial<Doc>): Doc {
  const defaults: Pick<Doc, 'language' | 'columns' | 'signature' | 'signatureName' | 'paymentLink' | 'showQr' | 'depositPercent' | 'paidAt'> = {
    depositPercent: 0,
    paidAt: '',
    language: 'en',
    columns: 'standard',
    signature: '',
    signatureName: '',
    paymentLink: '',
    showQr: true,
  }
  return { ...defaults, ...d } as Doc
}
export function normalizeProfile(p: Partial<Profile> | undefined): Profile {
  const base = defaultProfile()
  return {
    ...base,
    ...(p ?? {}),
    prefixes: { ...base.prefixes, ...(p?.prefixes ?? {}) },
    next: { ...base.next, ...(p?.next ?? {}) },
  }
}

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
  welcomeDismissed: boolean
  dismissWelcome: () => void
  newDoc: (type?: DocType, base?: Partial<Doc>) => string
  applyPreset: (p: Preset) => string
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
      dark: typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches,
      welcomeDismissed: false,
      dismissWelcome: () => set({ welcomeDismissed: true }),

      newDoc: (type = 'invoice', base = {}) => {
        const p = get().profile
        const issue = today()
        const doc: Doc = {
          id: uid(),
          type,
          number: formatNumber(p, type),
          status: type === 'receipt' ? 'paid' : 'draft',
          issueDate: issue,
          dueDate: hasSecondDate(type) ? addDays(issue, secondDateDays(type, p.dueDays)) : '',
          currency: p.currency,
          locale: p.locale,
          language: p.language,
          columns: 'standard',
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
          paidAt: '',
          depositPercent: 0,
          notes: p.notes,
          terms: p.terms,
          payment: p.payment,
          paymentLink: p.paymentLink,
          showQr: true,
          signature: p.signature,
          signatureName: p.signatureName,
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

      applyPreset: (p) =>
        get().newDoc(p.type, {
          columns: p.columns,
          template: p.design,
          accent: p.accent,
          items: p.items.map((i) => ({ ...i, id: uid() })),
          notes: p.notes,
          terms: p.terms,
          shipping: p.shipping ?? 0,
          discount: p.discount ?? 0,
        }),

      updateDoc: (id, patch) =>
        set((s) => ({
          docs: s.docs.map((d) => {
            if (d.id !== id) return d
            // Remember when a document became paid, so "Paid this month" counts it in the right month.
            const paidAt = patch.status === undefined ? d.paidAt : patch.status === 'paid' ? (d.status === 'paid' && d.paidAt) || today() : ''
            return { ...d, ...patch, paidAt, updatedAt: Date.now() }
          }),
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
          paidAt: '',
          issueDate: issue,
          dueDate: hasSecondDate(d.type) ? addDays(issue, secondDateDays(d.type, get().profile.dueDays)) : '',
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
          paidAt: '',
          issueDate: issue,
          dueDate: hasSecondDate(type) ? addDays(issue, secondDateDays(type, get().profile.dueDays)) : '',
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
          docs: d.docs.map(normalizeDoc),
          clients: Array.isArray(d.clients) ? d.clients : [],
          catalog: Array.isArray(d.catalog) ? d.catalog : [],
          profile: normalizeProfile(d.profile),
          currentId: d.docs[0]?.id ?? null,
        })
        return true
      },

      resetAll: () =>
        set({ docs: [], clients: [], catalog: [], profile: defaultProfile(), currentId: null }),
    }),
    {
      name: 'invoicealley',
      version: 2,
      migrate: (persisted) => {
        const s = (persisted ?? {}) as Partial<State>
        return {
          ...s,
          docs: Array.isArray(s.docs) ? s.docs.map(normalizeDoc) : [],
          profile: normalizeProfile(s.profile),
        } as State
      },
      // Always fill in missing fields, even when the saved version number matches, so older data never breaks a page.
      merge: (persisted, current) => {
        const s = (persisted ?? {}) as Partial<State>
        return {
          ...current,
          ...s,
          docs: Array.isArray(s.docs) ? s.docs.map(normalizeDoc) : current.docs,
          clients: Array.isArray(s.clients) ? s.clients : current.clients,
          catalog: Array.isArray(s.catalog) ? s.catalog : current.catalog,
          profile: normalizeProfile(s.profile),
        }
      },
      onRehydrateStorage: () => (state) => {
        if (state) document.documentElement.classList.toggle('dark', state.dark)
      },
    },
  ),
)
