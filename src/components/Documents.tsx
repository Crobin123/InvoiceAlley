import { useMemo, useState } from 'react'
import { CheckCircle2, Copy, Download, FileText, MoreHorizontal, Search, Send, Trash2 } from 'lucide-react'
import { useStore } from '../store'
import { docLabel, effectiveStatus, fmtDate, isOffer, money, today, totals, DOC_TYPES } from '../lib/format'
import { downloadFile } from '../lib/pdf'
import { Menu, MenuItem, StatusBadge, toast } from './ui'
import type { DocType } from '../types'

export default function Documents({ onOpen }: { onOpen: (id: string) => void }) {
  const { docs, setStatus, duplicateDoc, deleteDoc, convertDoc } = useStore()
  const [q, setQ] = useState('')
  const [type, setType] = useState<'all' | DocType>('all')
  const [status, setStatusF] = useState<'all' | 'draft' | 'sent' | 'partial' | 'paid' | 'overdue'>('all')

  const rows = useMemo(
    () =>
      docs
        .map((d) => ({ d, t: totals(d), s: effectiveStatus(d) }))
        .filter(({ d, s }) => (type === 'all' || d.type === type) && (status === 'all' || s === status))
        .filter(({ d }) => {
          const n = q.trim().toLowerCase()
          return !n || d.number.toLowerCase().includes(n) || d.to.name.toLowerCase().includes(n)
        })
        .sort((a, b) => (b.d.issueDate || '').localeCompare(a.d.issueDate || '') || b.d.createdAt - a.d.createdAt),
    [docs, q, type, status],
  )

  // Per-currency invoice stats so mixed currencies are never added together.
  const stats = useMemo(() => {
    const by: Record<string, { outstanding: number; overdue: number; paid: number; locale: string }> = {}
    const monthStart = today().slice(0, 8) + '01'
    let overdueCount = 0
    for (const d of docs) {
      if (d.type !== 'invoice') continue
      const t = totals(d)
      const s = effectiveStatus(d)
      const b = (by[d.currency] ??= { outstanding: 0, overdue: 0, paid: 0, locale: d.locale })
      if (s === 'sent' || s === 'partial' || s === 'overdue') b.outstanding += t.due
      if (s === 'overdue') {
        b.overdue += t.due
        overdueCount++
      }
      if (s === 'paid' && (d.paidAt || d.issueDate) >= monthStart) b.paid += t.total
    }
    return { by: Object.entries(by), overdueCount }
  }, [docs])

  const fmtAll = (key: 'outstanding' | 'overdue' | 'paid') =>
    stats.by.length ? stats.by.map(([c, v]) => money(v[key], c, v.locale)).join(' · ') : '—'

  const exportCsv = () => {
    const esc = (s: string | number) => `"${String(s).replace(/"/g, '""')}"`
    const lines = [
      ['Type', 'Number', 'Client', 'Issue date', 'Due date', 'Currency', 'Subtotal', 'Tax', 'Total', 'Paid', 'Balance', 'Status'],
      ...docs.map((d) => {
        const t = totals(d)
        return [docLabel(d.type), d.number, d.to.name, d.issueDate, d.dueDate, d.currency, t.subtotal, t.tax, t.total, t.paid, t.due, effectiveStatus(d)]
      }),
    ]
    downloadFile('invoicealley-documents.csv', lines.map((l) => l.map(esc).join(',')).join('\n'), 'text/csv')
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">Documents</h1>
          <p className="text-sm text-stone-500">Everything you've created, saved privately in this browser.</p>
        </div>
        <button className="btn-outline" onClick={exportCsv} disabled={!docs.length}>
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Outstanding" value={fmtAll('outstanding')} tone="sky" />
        <Stat label={`Overdue${stats.overdueCount ? ` (${stats.overdueCount})` : ''}`} value={fmtAll('overdue')} tone="rose" />
        <Stat label="Paid this month" value={fmtAll('paid')} tone="emerald" />
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-stone-100 p-3 dark:border-stone-800">
          <div className="relative min-w-48 flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input className="input pl-9" placeholder="Search by number or client…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input w-auto" value={type} onChange={(e) => setType(e.target.value as typeof type)}>
            <option value="all">All types</option>
            {DOC_TYPES.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
          <select className="input w-auto" value={status} onChange={(e) => setStatusF(e.target.value as typeof status)}>
            <option value="all">Any status</option>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="overdue">Overdue</option>
            <option value="partial">Partly paid</option>
            <option value="paid">Paid</option>
          </select>
        </div>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center text-stone-500">
            <FileText size={32} className="text-stone-300" />
            {docs.length ? 'No documents match your filters.' : 'No documents yet. Create your first invoice!'}
          </div>
        ) : (
          <ul className="divide-y divide-stone-100 dark:divide-stone-800">
            {rows.map(({ d, t, s }) => (
              <li key={d.id} className="flex items-center gap-3 px-4 py-3 transition hover:bg-stone-50 dark:hover:bg-stone-800/40">
                <button className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 text-left" onClick={() => onOpen(d.id)}>
                  <span
                    className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white sm:flex"
                    style={{ background: d.accent }}
                  >
                    {d.type === 'po' ? 'PO' : docLabel(d.type).slice(0, 3).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-stone-900 dark:text-white">{d.to.name || 'Untitled client'}</span>
                    <span className="block text-xs text-stone-500">
                      {d.number} · {fmtDate(d.issueDate, d.locale)}
                      {d.dueDate && d.type === 'invoice' ? ` · due ${fmtDate(d.dueDate, d.locale)}` : ''}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block font-semibold tabular-nums text-stone-900 dark:text-white">{money(t.total, d.currency, d.locale)}</span>
                    <StatusBadge status={s} label={isOffer(d.type) && s === 'paid' ? 'accepted' : undefined} />
                  </span>
                </button>
                <Menu
                  button={(toggle) => (
                    <button className="btn-icon btn-ghost" onClick={toggle} aria-label="More actions">
                      <MoreHorizontal size={18} />
                    </button>
                  )}
                >
                  {(close) => (
                    <>
                      {d.type !== 'receipt' && s !== 'paid' && (
                        <MenuItem onClick={() => (setStatus(d.id, 'paid'), close(), toast('Marked as paid'))}>
                          <CheckCircle2 size={16} /> Mark as {isOffer(d.type) ? 'accepted' : 'paid'}
                        </MenuItem>
                      )}
                      {d.status === 'draft' && d.type !== 'receipt' && (
                        <MenuItem onClick={() => (setStatus(d.id, 'sent'), close())}>
                          <Send size={16} /> Mark as sent
                        </MenuItem>
                      )}
                      {isOffer(d.type) && (
                        <MenuItem onClick={() => { const id = convertDoc(d.id, 'invoice'); close(); if (id) onOpen(id) }}>
                          <FileText size={16} /> Convert to invoice
                        </MenuItem>
                      )}
                      {d.type === 'invoice' && (
                        <MenuItem onClick={() => { const id = convertDoc(d.id, 'receipt'); close(); if (id) onOpen(id) }}>
                          <FileText size={16} /> Create receipt
                        </MenuItem>
                      )}
                      <MenuItem onClick={() => { const id = duplicateDoc(d.id); close(); if (id) onOpen(id) }}>
                        <Copy size={16} /> Duplicate
                      </MenuItem>
                      <MenuItem
                        danger
                        onClick={() => {
                          close()
                          if (confirm(`Delete ${d.number}? This can't be undone.`)) deleteDoc(d.id)
                        }}
                      >
                        <Trash2 size={16} /> Delete
                      </MenuItem>
                    </>
                  )}
                </Menu>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone: 'sky' | 'rose' | 'emerald' }) {
  const dot = { sky: 'bg-sky-500', rose: 'bg-rose-500', emerald: 'bg-emerald-500' }[tone]
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 text-sm text-stone-500">
        <span className={`h-2 w-2 rounded-full ${dot}`} />
        {label}
      </div>
      <div className="mt-2 truncate text-xl font-bold tabular-nums text-stone-900 dark:text-white" title={value}>
        {value}
      </div>
    </div>
  )
}
