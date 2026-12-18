import { useRef } from 'react'
import {
  ArrowDown, ArrowUp, Bookmark, Building2, Eraser, FileText, ImagePlus, ListPlus, Palette, PenLine, Plus,
  Receipt, Save, StickyNote, Trash2, UserRound, X,
} from 'lucide-react'
import SignaturePad from './SignaturePad'
import { COLUMN_OPTIONS, LANGUAGES, columnLabels, strings } from '../lib/i18n'
import type { Doc, DocType, LineItem, Party, TemplateId } from '../types'
import { useStore } from '../store'
import { CURRENCIES, DOC_TYPES, LOCALES, formatPhone, hasSecondDate, isOffer, money, totals, uid } from '../lib/format'
import { readLogo } from '../lib/pdf'
import { Field, NumberInput, Section, toast } from './ui'

export const ACCENTS = ['#0f766e', '#2563eb', '#7c3aed', '#db2777', '#e11d48', '#ea580c', '#ca8a04', '#0891b2', '#334155', '#111827']

export const TEMPLATES: { id: TemplateId; name: string; hint: string }[] = [
  { id: 'modern', name: 'Modern', hint: 'Bold color header' },
  { id: 'classic', name: 'Classic', hint: 'Timeless & clean' },
  { id: 'minimal', name: 'Minimal', hint: 'Elegant serif' },
  { id: 'bold', name: 'Sidebar', hint: 'Statement layout' },
  { id: 'midnight', name: 'Midnight', hint: 'Dark mode design' },
]

export default function Editor({ doc }: { doc: Doc }) {
  const { updateDoc, profile, updateProfile, clients, saveClient, catalog, saveCatalog } = useStore()
  const up = (patch: Partial<Doc>) => updateDoc(doc.id, patch)
  const upFrom = (p: Partial<Party>) => up({ from: { ...doc.from, ...p } })
  const upTo = (p: Partial<Party>) => up({ to: { ...doc.to, ...p } })
  const upItem = (id: string, p: Partial<LineItem>) =>
    up({ items: doc.items.map((i) => (i.id === id ? { ...i, ...p } : i)) })
  const moveItem = (idx: number, dir: -1 | 1) => {
    const items = [...doc.items]
    const j = idx + dir
    if (j < 0 || j >= items.length) return
    ;[items[idx], items[j]] = [items[j], items[idx]]
    up({ items })
  }
  const fileRef = useRef<HTMLInputElement>(null)
  const t = totals(doc)
  const m = (n: number) => money(n, doc.currency, doc.locale)
  const [qtyLabel, rateLabel] = columnLabels(strings('en'), doc.columns)
  const changeLanguage = (language: Doc['language']) => {
    const lang = LANGUAGES.find((l) => l.id === language)!
    // Switch number/date format too, unless it already matches the language.
    const locale = doc.locale.split('-')[0] === language ? doc.locale : lang.locale
    up({ language, locale })
  }

  const changeType = (type: DocType) => {
    if (type === doc.type) return
    const oldP = profile.prefixes[doc.type]
    const number = doc.number.startsWith(oldP) ? profile.prefixes[type] + doc.number.slice(oldP.length) : doc.number
    up({
      type,
      number,
      status: type === 'receipt' ? 'paid' : doc.status === 'paid' && doc.type === 'receipt' ? 'draft' : doc.status,
    })
  }

  return (
    <div className="space-y-4">
      <Section title="Document" icon={<FileText size={16} />}>
        <div className="mb-4 flex flex-wrap gap-1 rounded-xl bg-stone-100 p-1 dark:bg-stone-800">
          {DOC_TYPES.map((d) => (
            <button
              key={d.id}
              title={d.hint}
              onClick={() => changeType(d.id)}
              className={`flex-1 cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:text-sm ${
                doc.type === d.id
                  ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-950 dark:text-white'
                  : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              {d.short}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Number">
            <input className="input" value={doc.number} onChange={(e) => up({ number: e.target.value })} />
          </Field>
          <Field label={doc.type === 'receipt' ? 'Payment date' : 'Issue date'}>
            <input type="date" className="input" value={doc.issueDate} onChange={(e) => up({ issueDate: e.target.value })} />
          </Field>
          {hasSecondDate(doc.type) && (
            <Field label={doc.type === 'invoice' ? 'Due date' : doc.type === 'po' ? 'Delivery date' : 'Valid until'}>
              <input type="date" className="input" value={doc.dueDate} onChange={(e) => up({ dueDate: e.target.value })} />
            </Field>
          )}
          <Field label="Currency">
            <select className="input" value={doc.currency} onChange={(e) => up({ currency: e.target.value })}>
              {CURRENCIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Number & date format">
            <select className="input" value={doc.locale} onChange={(e) => up({ locale: e.target.value })}>
              {!LOCALES.some((l) => l.id === doc.locale) && <option value={doc.locale}>{doc.locale}</option>}
              {LOCALES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Document language">
            <select className="input" value={doc.language} onChange={(e) => changeLanguage(e.target.value as Doc['language'])}>
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </Field>
          {doc.type !== 'receipt' && (
            <Field label="Status">
              <select className="input" value={doc.status} onChange={(e) => up({ status: e.target.value as Doc['status'] })}>
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="paid">{isOffer(doc.type) ? 'Accepted' : 'Paid'}</option>
              </select>
            </Field>
          )}
        </div>
      </Section>

      <Section
        title="Your business"
        icon={<Building2 size={16} />}
        right={
          <button
            className="btn-ghost px-2 py-1 text-xs"
            onClick={() => {
              updateProfile({ from: { ...doc.from }, logo: doc.logo })
              toast('Saved as your default business details')
            }}
          >
            <Save size={14} /> Save as default
          </button>
        }
      >
        <div className="mb-4 flex items-center gap-4">
          <button
            onClick={() => fileRef.current?.click()}
            className="group relative flex h-20 w-32 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-stone-200 bg-stone-50 transition hover:border-brand-500 dark:border-stone-700 dark:bg-stone-950"
          >
            {doc.logo ? (
              <img src={doc.logo} alt="Logo" className="max-h-16 max-w-28 object-contain" />
            ) : (
              <span className="flex flex-col items-center gap-1 text-xs text-stone-400 group-hover:text-brand-600">
                <ImagePlus size={20} /> Add logo
              </span>
            )}
          </button>
          <div className="text-xs text-stone-500">
            PNG, JPG or SVG. It's resized and stored only in your browser.
            {doc.logo && (
              <button className="mt-1 flex cursor-pointer items-center gap-1 text-rose-600 hover:underline" onClick={() => up({ logo: '' })}>
                <X size={12} /> Remove logo
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              try {
                up({ logo: await readLogo(f) })
              } catch {
                toast('Sorry, that image could not be read')
              }
            }}
          />
        </div>
        <PartyFields party={doc.from} onChange={upFrom} namePlaceholder="Your business name" />
      </Section>

      <Section
        title={doc.type === 'po' ? 'Vendor (supplier)' : isOffer(doc.type) ? 'Prepared for' : 'Bill to'}
        icon={<UserRound size={16} />}
        right={
          <button
            className="btn-ghost px-2 py-1 text-xs"
            disabled={!doc.to.name.trim()}
            onClick={() => {
              const existing = clients.find((c) => c.name.trim().toLowerCase() === doc.to.name.trim().toLowerCase())
              saveClient({ ...doc.to, id: existing?.id })
              toast(existing ? 'Client updated' : 'Client saved for next time')
            }}
          >
            <Save size={14} /> Save client
          </button>
        }
      >
        {clients.length > 0 && (
          <select
            className="input mb-3"
            value=""
            onChange={(e) => {
              const c = clients.find((x) => x.id === e.target.value)
              if (c) {
                const { id: _id, ...party } = c
                void _id
                up({ to: party })
              }
            }}
          >
            <option value="">Choose a saved client…</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
        <PartyFields party={doc.to} onChange={upTo} namePlaceholder="Client or company name" />
      </Section>

      <Section
        title="Items"
        icon={<ListPlus size={16} />}
        right={
          catalog.length > 0 ? (
            <select
              className="input w-auto py-1 text-xs"
              value=""
              onChange={(e) => {
                const c = catalog.find((x) => x.id === e.target.value)
                if (!c) return
                const blank = doc.items.length === 1 && !doc.items[0].description && !doc.items[0].rate
                const item = { id: uid(), description: c.description, qty: 1, rate: c.rate }
                up({ items: blank ? [item] : [...doc.items, item] })
              }}
            >
              <option value="">+ From saved items</option>
              {catalog.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.description.split('\n')[0]} · {m(c.rate)}
                </option>
              ))}
            </select>
          ) : null
        }
      >
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-stone-500">
          <span>Columns:</span>
          {COLUMN_OPTIONS.map((c) => (
            <button
              key={c.id}
              onClick={() => up({ columns: c.id })}
              className={`cursor-pointer rounded-full border px-2.5 py-1 transition ${
                doc.columns === c.id
                  ? 'border-brand-600 bg-brand-50 font-medium text-brand-800 dark:bg-brand-800/20 dark:text-brand-100'
                  : 'border-stone-200 hover:border-stone-300 dark:border-stone-700'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="hidden grid-cols-[1fr_72px_104px_96px_92px] gap-2 px-1 pb-2 text-xs font-medium text-stone-400 sm:grid">
          <span>Description</span>
          <span className="text-right">{qtyLabel}</span>
          <span className="text-right">{rateLabel}</span>
          <span className="text-right">Amount</span>
          <span />
        </div>
        <div className="space-y-2">
          {doc.items.map((i, idx) => (
            <div
              key={i.id}
              className="group grid grid-cols-[1fr_1fr] gap-2 rounded-xl border border-stone-100 p-2 sm:grid-cols-[1fr_72px_104px_96px_92px] sm:items-start sm:border-0 sm:p-0 dark:border-stone-800"
            >
              <textarea
                rows={1}
                className="input col-span-2 resize-y sm:col-span-1"
                placeholder="Item or service description"
                value={i.description}
                onChange={(e) => upItem(i.id, { description: e.target.value })}
              />
              <NumberInput className="text-right" value={i.qty} onChange={(qty) => upItem(i.id, { qty })} aria-label={qtyLabel} placeholder={qtyLabel} />
              <NumberInput className="text-right" value={i.rate} onChange={(rate) => upItem(i.id, { rate })} aria-label={rateLabel} placeholder={rateLabel} />
              <div className="flex items-center justify-end px-1 py-2 text-sm font-medium tabular-nums text-stone-900 dark:text-white">
                {m(i.qty * i.rate)}
              </div>
              <div className="flex items-center justify-end gap-0.5 text-stone-400 sm:opacity-40 sm:group-hover:opacity-100">
                {doc.taxRate > 0 && (
                  <button
                    title={i.taxable === false ? 'Tax-free line. Click to apply tax.' : 'Tax applies. Click to make this line tax-free.'}
                    aria-pressed={i.taxable !== false}
                    className={`cursor-pointer rounded px-1 text-[11px] font-bold ${
                      i.taxable === false ? 'text-stone-300 line-through dark:text-stone-600' : 'text-brand-700 dark:text-brand-500'
                    }`}
                    onClick={() => upItem(i.id, { taxable: i.taxable === false })}
                  >
                    %
                  </button>
                )}
                <button title="Move up" className="cursor-pointer rounded p-1 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800" onClick={() => moveItem(idx, -1)}>
                  <ArrowUp size={14} />
                </button>
                <button title="Move down" className="cursor-pointer rounded p-1 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800" onClick={() => moveItem(idx, 1)}>
                  <ArrowDown size={14} />
                </button>
                <button
                  title="Save to item library"
                  className="cursor-pointer rounded p-1 hover:bg-stone-100 hover:text-brand-700 dark:hover:bg-stone-800"
                  onClick={() => {
                    if (!i.description.trim()) return toast('Add a description first')
                    saveCatalog({ description: i.description, rate: i.rate })
                    toast('Saved to your item library')
                  }}
                >
                  <Bookmark size={14} />
                </button>
                <button
                  title="Remove"
                  className="cursor-pointer rounded p-1 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950"
                  onClick={() => up({ items: doc.items.filter((x) => x.id !== i.id) })}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <button
            className="btn-outline flex-1 border-dashed"
            onClick={() => up({ items: [...doc.items, { id: uid(), description: '', qty: 1, rate: 0 }] })}
          >
            <Plus size={16} /> Add line item
          </button>
          <button
            className="btn-ghost text-stone-500 hover:text-rose-600"
            title="Remove all line items and start fresh"
            onClick={() => {
              if (doc.items.some((i) => i.description || i.rate) && !confirm('Remove all line items?')) return
              up({ items: [{ id: uid(), description: '', qty: 1, rate: 0 }] })
            }}
          >
            <Eraser size={16} /> Clear items
          </button>
        </div>
        {doc.taxRate > 0 && (
          <p className="mt-2 text-xs text-stone-500">
            Tip: click the <b>%</b> button on a line to make it tax-free (for example, tax-exempt labor or services).
          </p>
        )}
      </Section>

      <Section title="Tax, discount & totals" icon={<Receipt size={16} />}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label="Tax name">
            <input className="input" value={doc.taxLabel} placeholder="VAT, GST…" onChange={(e) => up({ taxLabel: e.target.value })} />
          </Field>
          <Field label="Tax rate %">
            <NumberInput value={doc.taxRate} onChange={(taxRate) => up({ taxRate })} />
          </Field>
          <Field label="Discount">
            <div className="flex">
              <NumberInput className="rounded-r-none" value={doc.discount} onChange={(discount) => up({ discount })} />
              <select
                className="input w-16 rounded-l-none border-l-0 px-2"
                value={doc.discountType}
                onChange={(e) => up({ discountType: e.target.value as Doc['discountType'] })}
              >
                <option value="percent">%</option>
                <option value="fixed">{doc.currency}</option>
              </select>
            </div>
          </Field>
          <Field label="Shipping">
            <NumberInput value={doc.shipping} onChange={(shipping) => up({ shipping })} />
          </Field>
          {(doc.type === 'invoice' || isOffer(doc.type)) && (
            <Field label="Deposit required (%)" hint="Optional. Shows the amount to pay up front.">
              <NumberInput value={doc.depositPercent} onChange={(v) => up({ depositPercent: Math.min(100, Math.max(0, v)) })} />
            </Field>
          )}
          {doc.type === 'invoice' && (
            <Field label="Amount already paid" hint="Deposits or instalments received.">
              <NumberInput value={doc.amountPaid} onChange={(amountPaid) => up({ amountPaid })} />
            </Field>
          )}
        </div>
        <dl className="mt-4 space-y-1.5 rounded-xl bg-stone-50 p-4 text-sm dark:bg-stone-950">
          <Row k="Subtotal" v={m(t.subtotal)} />
          {t.discountAmt ? <Row k="Discount" v={`−${m(t.discountAmt)}`} /> : null}
          {doc.taxRate ? <Row k={`${doc.taxLabel || 'Tax'} (${doc.taxRate}%)${t.someTaxFree ? ' on taxable lines' : ''}`} v={m(t.tax)} /> : null}
          {doc.shipping ? <Row k="Shipping" v={m(doc.shipping)} /> : null}
          <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-semibold text-stone-900 dark:border-stone-800 dark:text-white">
            <dt>{doc.type === 'invoice' && t.paid ? 'Balance due' : 'Total'}</dt>
            <dd className="tabular-nums">{m(doc.type === 'invoice' ? t.due : t.total)}</dd>
          </div>
          {t.deposit > 0 ? <Row k={`Deposit required (${t.depositPct}%)`} v={m(t.deposit)} /> : null}
        </dl>
      </Section>

      <Section title="Notes & payment" icon={<StickyNote size={16} />}>
        <div className="space-y-3">
          {doc.type !== 'receipt' && doc.type !== 'credit' && doc.type !== 'po' && (
            <div className="rounded-xl border border-stone-200 p-3 dark:border-stone-800">
              <Field label="Online payment link (optional)">
                <input
                  className="input"
                  inputMode="url"
                  placeholder="e.g. paypal.me/yourname, venmo.com/u/yourname or a Stripe payment link"
                  value={doc.paymentLink}
                  onChange={(e) => up({ paymentLink: e.target.value })}
                />
              </Field>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-stone-600 dark:text-stone-300">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-brand-700"
                    checked={doc.showQr}
                    onChange={(e) => up({ showQr: e.target.checked })}
                  />
                  Show a QR code clients can scan to pay
                </label>
                {doc.paymentLink.trim() && (
                  <button
                    className="btn-ghost px-2 py-1 text-xs"
                    onClick={() => {
                      updateProfile({ paymentLink: doc.paymentLink })
                      toast('Payment link saved for new documents')
                    }}
                  >
                    <Save size={14} /> Save as default
                  </button>
                )}
              </div>
              <p className="mt-1 text-xs text-stone-500">The link is clickable in the PDF. Payments go straight to your own account; InvoiceAlley never handles money.</p>
            </div>
          )}
          {doc.type !== 'receipt' && doc.type !== 'credit' && doc.type !== 'po' && (
            <Field label="Payment details">
              <textarea
                rows={3}
                className="input"
                placeholder={'Bank name, account number, IBAN / SWIFT\nor a PayPal / payment link'}
                value={doc.payment}
                onChange={(e) => up({ payment: e.target.value })}
              />
            </Field>
          )}
          <Field label="Notes">
            <textarea rows={2} className="input" value={doc.notes} onChange={(e) => up({ notes: e.target.value })} />
          </Field>
          <Field label="Terms & conditions">
            <textarea
              rows={2}
              className="input"
              placeholder="e.g. Payment due within 14 days. Late payments incur 2% monthly interest."
              value={doc.terms}
              onChange={(e) => up({ terms: e.target.value })}
            />
          </Field>
        </div>
      </Section>

      <Section
        title="Signature"
        icon={<PenLine size={16} />}
        right={
          <button
            className="btn-ghost px-2 py-1 text-xs"
            disabled={!doc.signature && !doc.signatureName}
            onClick={() => {
              updateProfile({ signature: doc.signature, signatureName: doc.signatureName })
              toast('Signature saved for new documents')
            }}
          >
            <Save size={14} /> Save as default
          </button>
        }
      >
        <SignaturePad value={doc.signature} onChange={(signature) => up({ signature })} />
        <Field label="Name and title under the signature (optional)" className="mt-3">
          <input
            className="input"
            placeholder="e.g. Jane Smith, Director"
            value={doc.signatureName}
            onChange={(e) => up({ signatureName: e.target.value })}
          />
        </Field>
      </Section>

      <Section title="Design" icon={<Palette size={16} />}>
        <DesignPicker
          template={doc.template}
          accent={doc.accent}
          onTemplate={(template) => up({ template })}
          onAccent={(accent) => up({ accent })}
        />
      </Section>
    </div>
  )
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between text-stone-500 dark:text-stone-400">
      <dt>{k}</dt>
      <dd className="tabular-nums text-stone-800 dark:text-stone-200">{v}</dd>
    </div>
  )
}

export function PartyFields({
  party,
  onChange,
  namePlaceholder,
}: {
  party: Party
  onChange: (p: Partial<Party>) => void
  namePlaceholder: string
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Field label="Name" className="sm:col-span-2">
        <input className="input" placeholder={namePlaceholder} value={party.name} onChange={(e) => onChange({ name: e.target.value })} />
      </Field>
      <Field label="Email">
        <input className="input" type="email" value={party.email} onChange={(e) => onChange({ email: e.target.value })} />
      </Field>
      <Field label="Phone">
        <input
          className="input"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="555-123-4567 or +44 20 7946 0958"
          value={party.phone}
          onChange={(e) => onChange({ phone: formatPhone(e.target.value, party.phone) })}
        />
      </Field>
      <Field label="Address" className="sm:col-span-2">
        <textarea rows={2} className="input" value={party.address} onChange={(e) => onChange({ address: e.target.value })} />
      </Field>
      <Field label="Tax / VAT ID (optional)" className="sm:col-span-2">
        <input className="input" value={party.taxId} onChange={(e) => onChange({ taxId: e.target.value })} />
      </Field>
    </div>
  )
}

export function DesignPicker({
  template,
  accent,
  onTemplate,
  onAccent,
}: {
  template: TemplateId
  accent: string
  onTemplate: (t: TemplateId) => void
  onAccent: (a: string) => void
}) {
  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {TEMPLATES.map((tp) => (
          <button
            key={tp.id}
            onClick={() => onTemplate(tp.id)}
            className={`cursor-pointer rounded-xl border-2 p-2 text-left transition ${
              template === tp.id
                ? 'border-brand-600 bg-brand-50 dark:bg-brand-800/20'
                : 'border-stone-200 hover:border-stone-300 dark:border-stone-700'
            }`}
          >
            <TemplateThumb id={tp.id} accent={accent} />
            <div className="mt-2 text-sm font-medium text-stone-900 dark:text-white">{tp.name}</div>
            <div className="text-xs text-stone-500">{tp.hint}</div>
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {ACCENTS.map((c) => (
          <button
            key={c}
            title={c}
            onClick={() => onAccent(c)}
            className={`h-7 w-7 cursor-pointer rounded-full ring-offset-2 transition dark:ring-offset-stone-900 ${accent === c ? 'ring-2 ring-stone-900 dark:ring-white' : 'hover:scale-110'}`}
            style={{ background: c }}
          />
        ))}
        <label className="relative flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-stone-200 pl-1 pr-3 text-xs text-stone-600 dark:border-stone-700 dark:text-stone-300">
          <span className="h-5 w-5 rounded-full" style={{ background: accent }} />
          Custom
          <input type="color" className="absolute inset-0 cursor-pointer opacity-0" value={accent} onChange={(e) => onAccent(e.target.value)} />
        </label>
      </div>
    </div>
  )
}

function TemplateThumb({ id, accent }: { id: TemplateId; accent: string }) {
  const line = (w: string, c = '#e7e5e4') => <div className="h-1 rounded" style={{ width: w, background: c }} />
  return (
    <div className={`flex aspect-[3/4] w-full overflow-hidden rounded-md border ${id === 'midnight' ? 'border-stone-700 bg-[#0f1115]' : 'border-stone-200 bg-white'}`}>
      {id === 'bold' && <div className="w-1/3" style={{ background: accent + '22' }} />}
      <div className="flex flex-1 flex-col gap-1.5">
        {id === 'modern' && <div className="h-1/4" style={{ background: accent }} />}
        {id === 'classic' && <div className="h-1" style={{ background: accent }} />}
        {id === 'midnight' && <div className="h-1/5 border-b-2" style={{ borderColor: accent }} />}
        <div className="flex flex-1 flex-col gap-1.5 p-2">
          {id !== 'modern' && id !== 'midnight' && line('55%', id === 'minimal' ? '#57534e' : accent)}
          {line('35%', id === 'midnight' ? '#2b2f36' : undefined)}
          <div className="mt-1.5 h-1.5 rounded-sm" style={{ background: id === 'minimal' ? '#e7e5e4' : accent + (id === 'modern' ? '' : '55') }} />
          {line('100%', id === 'midnight' ? '#2b2f36' : undefined)}
          {line('100%', id === 'midnight' ? '#2b2f36' : undefined)}
          {line('100%', id === 'midnight' ? '#2b2f36' : undefined)}
          <div className="mt-auto self-end">{line('40px', accent)}</div>
        </div>
      </div>
    </div>
  )
}
