import { useRef } from 'react'
import { Building2, Database, Download, Hash, ImagePlus, Palette, PenLine, SlidersHorizontal, Trash2, Upload, X } from 'lucide-react'
import SignaturePad from './SignaturePad'
import { LANGUAGES } from '../lib/i18n'
import type { LangId } from '../types'
import { formatNumber, useStore } from '../store'
import { CURRENCIES, DOC_TYPES, LOCALES } from '../lib/format'
import { downloadFile, readLogo } from '../lib/pdf'
import { DesignPicker, PartyFields } from './Editor'
import { Field, NumberInput, Section, toast } from './ui'

export default function Settings() {
  const s = useStore()
  const { profile: p, updateProfile } = s
  const logoRef = useRef<HTMLInputElement>(null)
  const importRef = useRef<HTMLInputElement>(null)

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-8 sm:px-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">Settings</h1>
        <p className="text-sm text-stone-500">Defaults used for every new document. Existing documents are not changed.</p>
      </div>

      <Section title="Your business" icon={<Building2 size={16} />}>
        <div className="mb-4 flex items-center gap-4">
          <button
            onClick={() => logoRef.current?.click()}
            className="flex h-20 w-32 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-stone-200 bg-stone-50 hover:border-brand-500 dark:border-stone-700 dark:bg-stone-950"
          >
            {p.logo ? <img src={p.logo} alt="Logo" className="max-h-16 max-w-28 object-contain" /> : <ImagePlus className="text-stone-400" />}
          </button>
          {p.logo && (
            <button className="flex cursor-pointer items-center gap-1 text-xs text-rose-600 hover:underline" onClick={() => updateProfile({ logo: '' })}>
              <X size={12} /> Remove logo
            </button>
          )}
          <input
            ref={logoRef}
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) updateProfile({ logo: await readLogo(f) })
            }}
          />
        </div>
        <PartyFields party={p.from} onChange={(x) => updateProfile({ from: { ...p.from, ...x } })} namePlaceholder="Your business name" />
      </Section>

      <Section title="Defaults" icon={<SlidersHorizontal size={16} />}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Currency">
            <select className="input" value={p.currency} onChange={(e) => updateProfile({ currency: e.target.value })}>
              {CURRENCIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Number & date format">
            <select className="input" value={p.locale} onChange={(e) => updateProfile({ locale: e.target.value })}>
              {!LOCALES.some((l) => l.id === p.locale) && <option value={p.locale}>{p.locale}</option>}
              {LOCALES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Document language">
            <select className="input" value={p.language} onChange={(e) => updateProfile({ language: e.target.value as LangId })}>
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Payment due (days)">
            <NumberInput value={p.dueDays} onChange={(dueDays) => updateProfile({ dueDays: Math.max(0, Math.round(dueDays)) })} />
          </Field>
          <Field label="Tax name">
            <input className="input" value={p.taxLabel} onChange={(e) => updateProfile({ taxLabel: e.target.value })} />
          </Field>
          <Field label="Tax rate %">
            <NumberInput value={p.taxRate} onChange={(taxRate) => updateProfile({ taxRate })} />
          </Field>
        </div>
        <div className="mt-3 space-y-3">
          <Field label="Online payment link (shown with a QR code)">
            <input className="input" inputMode="url" placeholder="e.g. paypal.me/yourname" value={p.paymentLink} onChange={(e) => updateProfile({ paymentLink: e.target.value })} />
          </Field>
          <Field label="Payment details">
            <textarea rows={3} className="input" value={p.payment} onChange={(e) => updateProfile({ payment: e.target.value })} />
          </Field>
          <Field label="Notes">
            <textarea rows={2} className="input" value={p.notes} onChange={(e) => updateProfile({ notes: e.target.value })} />
          </Field>
          <Field label="Terms & conditions">
            <textarea rows={2} className="input" value={p.terms} onChange={(e) => updateProfile({ terms: e.target.value })} />
          </Field>
        </div>
      </Section>

      <Section title="Default signature" icon={<PenLine size={16} />}>
        <SignaturePad value={p.signature} onChange={(signature) => updateProfile({ signature })} />
        <Field label="Name and title under the signature (optional)" className="mt-3">
          <input className="input" placeholder="e.g. Jane Smith, Director" value={p.signatureName} onChange={(e) => updateProfile({ signatureName: e.target.value })} />
        </Field>
      </Section>

      <Section title="Numbering" icon={<Hash size={16} />}>
        <div className="space-y-2">
          {DOC_TYPES.map((d) => (
            <div key={d.id} className="grid grid-cols-[1fr_100px_100px] items-end gap-3 sm:grid-cols-[140px_120px_120px_1fr]">
              <div className="pb-2 text-sm font-medium text-stone-700 dark:text-stone-300">{d.label}</div>
              <Field label="Prefix">
                <input
                  className="input"
                  value={p.prefixes[d.id]}
                  onChange={(e) => updateProfile({ prefixes: { ...p.prefixes, [d.id]: e.target.value } })}
                />
              </Field>
              <Field label="Next number">
                <NumberInput
                  value={p.next[d.id]}
                  onChange={(n) => updateProfile({ next: { ...p.next, [d.id]: Math.max(1, Math.round(n)) } })}
                />
              </Field>
              <div className="hidden pb-2 text-sm text-stone-400 sm:block">Next: {formatNumber(p, d.id)}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Default design" icon={<Palette size={16} />}>
        <DesignPicker
          template={p.template}
          accent={p.accent}
          onTemplate={(template) => updateProfile({ template })}
          onAccent={(accent) => updateProfile({ accent })}
        />
      </Section>

      <Section title="Your data" icon={<Database size={16} />}>
        <p className="mb-4 text-sm text-stone-500">
          InvoiceAlley has no servers and no accounts: everything is stored only in this browser. Download a backup now and then,
          or use it to move your data to another device.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            className="btn-outline"
            onClick={() => {
              const { docs, clients, catalog, profile } = useStore.getState()
              downloadFile(
                `invoicealley-backup-${new Date().toISOString().slice(0, 10)}.json`,
                JSON.stringify({ app: 'invoicealley', version: 1, docs, clients, catalog, profile }, null, 2),
                'application/json',
              )
            }}
          >
            <Download size={16} /> Download backup
          </button>
          <button className="btn-outline" onClick={() => importRef.current?.click()}>
            <Upload size={16} /> Restore backup
          </button>
          <button
            className="btn-ghost text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950"
            onClick={() => confirm('Delete all documents, clients, items and settings from this browser?') && s.resetAll()}
          >
            <Trash2 size={16} /> Erase everything
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              try {
                const data = JSON.parse(await f.text())
                if (!confirm('Restoring replaces everything currently saved in this browser. Continue?')) return
                toast(s.importData(data) ? 'Backup restored' : 'That file is not an InvoiceAlley backup')
              } catch {
                toast('That file could not be read')
              }
            }}
          />
        </div>
      </Section>
    </div>
  )
}
