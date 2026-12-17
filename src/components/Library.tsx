import { useState } from 'react'
import { Package, Pencil, Plus, Trash2, Users } from 'lucide-react'
import { emptyParty, useStore } from '../store'
import { money } from '../lib/format'
import type { CatalogItem, Client } from '../types'
import { PartyFields } from './Editor'
import { Field, NumberInput, Section } from './ui'

export default function Library() {
  const { clients, saveClient, deleteClient, catalog, saveCatalog, deleteCatalog, profile } = useStore()
  const [client, setClient] = useState<Client | null>(null)
  const [item, setItem] = useState<CatalogItem | null>(null)

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-2">
      <div className="lg:col-span-2">
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">Clients & items</h1>
        <p className="text-sm text-stone-500">Save people you bill and things you sell, then add them to any document in one click.</p>
      </div>

      <Section
        title={`Clients (${clients.length})`}
        icon={<Users size={16} />}
        right={
          <button className="btn-ghost px-2 py-1 text-xs" onClick={() => setClient({ id: '', ...emptyParty() })}>
            <Plus size={14} /> New client
          </button>
        }
      >
        {client && (
          <div className="mb-4 rounded-xl border border-brand-500/30 bg-brand-50/50 p-4 dark:bg-brand-800/10">
            <PartyFields party={client} onChange={(p) => setClient({ ...client, ...p })} namePlaceholder="Client name" />
            <div className="mt-3 flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => setClient(null)}>Cancel</button>
              <button
                className="btn-primary"
                disabled={!client.name.trim()}
                onClick={() => {
                  saveClient({ ...client, id: client.id || undefined })
                  setClient(null)
                }}
              >
                Save client
              </button>
            </div>
          </div>
        )}
        {clients.length === 0 && !client ? (
          <Empty text="No saved clients yet. Use “Save client” on any document, or add one here." />
        ) : (
          <ul className="divide-y divide-stone-100 dark:divide-stone-800">
            {clients.map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800 dark:bg-brand-800/30 dark:text-brand-100">
                  {c.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-stone-900 dark:text-white">{c.name}</span>
                  <span className="block truncate text-xs text-stone-500">{c.email || c.address.split('\n')[0]}</span>
                </span>
                <button className="btn-icon btn-ghost" aria-label="Edit" onClick={() => setClient(c)}>
                  <Pencil size={15} />
                </button>
                <button className="btn-icon btn-ghost hover:text-rose-600" aria-label="Delete" onClick={() => confirm(`Delete ${c.name}?`) && deleteClient(c.id)}>
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        title={`Items & services (${catalog.length})`}
        icon={<Package size={16} />}
        right={
          <button className="btn-ghost px-2 py-1 text-xs" onClick={() => setItem({ id: '', description: '', rate: 0 })}>
            <Plus size={14} /> New item
          </button>
        }
      >
        {item && (
          <div className="mb-4 grid grid-cols-[1fr_120px] gap-3 rounded-xl border border-brand-500/30 bg-brand-50/50 p-4 dark:bg-brand-800/10">
            <Field label="Description">
              <input className="input" value={item.description} onChange={(e) => setItem({ ...item, description: e.target.value })} />
            </Field>
            <Field label="Rate">
              <NumberInput value={item.rate} onChange={(rate) => setItem({ ...item, rate })} />
            </Field>
            <div className="col-span-2 flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => setItem(null)}>Cancel</button>
              <button
                className="btn-primary"
                disabled={!item.description.trim()}
                onClick={() => {
                  saveCatalog({ ...item, id: item.id || undefined })
                  setItem(null)
                }}
              >
                Save item
              </button>
            </div>
          </div>
        )}
        {catalog.length === 0 && !item ? (
          <Empty text="No saved items yet. Click the bookmark icon on any line item, or add one here." />
        ) : (
          <ul className="divide-y divide-stone-100 dark:divide-stone-800">
            {catalog.map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-2.5">
                <span className="min-w-0 flex-1 truncate text-sm text-stone-900 dark:text-white">{c.description}</span>
                <span className="text-sm font-medium tabular-nums text-stone-600 dark:text-stone-300">{money(c.rate, profile.currency, profile.locale)}</span>
                <button className="btn-icon btn-ghost" aria-label="Edit" onClick={() => setItem(c)}>
                  <Pencil size={15} />
                </button>
                <button className="btn-icon btn-ghost hover:text-rose-600" aria-label="Delete" onClick={() => deleteCatalog(c.id)}>
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  )
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-xl bg-stone-50 p-6 text-center text-sm text-stone-500 dark:bg-stone-950">{text}</p>
}
