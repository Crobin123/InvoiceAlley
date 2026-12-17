import type { CSSProperties, ReactNode } from 'react'
import type { Doc, Party } from '../types'
import { docLabel, effectiveStatus, fmtDate, money, tint, totals } from '../lib/format'

export const PAGE_W = 794 // A4 at 96 dpi
export const PAGE_H = 1123

/** A single, print-accurate A4 page for any document type and template. */
export default function DocumentPage({ doc }: { doc: Doc }) {
  const t = totals(doc)
  const m = (n: number) => money(n, doc.currency, doc.locale)
  const d = (s: string) => fmtDate(s, doc.locale)
  const a = doc.accent
  const title = docLabel(doc.type)
  const status = effectiveStatus(doc)

  const dateRows: [string, string][] = [
    [doc.type === 'receipt' ? 'Payment date' : 'Issue date', d(doc.issueDate)],
  ]
  if (doc.dueDate && (doc.type === 'invoice' || doc.type === 'quote'))
    dateRows.push([doc.type === 'quote' ? 'Valid until' : 'Due date', d(doc.dueDate)])

  const dueLabel =
    doc.type === 'receipt' ? 'Amount paid' : doc.type === 'quote' ? 'Quote total' : doc.type === 'credit' ? 'Total credit' : 'Balance due'
  const dueValue = doc.type === 'invoice' ? t.due : t.total

  const items = doc.items.filter((i) => i.description || i.rate || i.qty !== 1)

  const base: CSSProperties = { width: PAGE_W, minHeight: PAGE_H, fontFamily: 'Inter, system-ui, sans-serif' }

  const totalsBlock = (
    <TotalsBlock
      doc={doc}
      t={t}
      m={m}
      accent={a}
      dueLabel={dueLabel}
      dueValue={dueValue}
      variant={doc.template}
      paid={status === 'paid'}
    />
  )

  const footer = <Footer doc={doc} accent={a} serif={doc.template === 'minimal'} />

  if (doc.template === 'bold') {
    return (
      <div className="relative flex bg-white text-[13px] text-stone-700" style={base}>
        <aside className="flex w-[250px] shrink-0 flex-col gap-8 px-8 py-12" style={{ background: tint(a, 0.07) }}>
          {doc.logo ? <img src={doc.logo} alt="" className="max-h-16 max-w-[180px] self-start object-contain" /> : null}
          <PartyBlock label="From" party={doc.from} accent={a} />
          <PartyBlock label={doc.type === 'quote' ? 'Prepared for' : 'Bill to'} party={doc.to} accent={a} />
          <div className="space-y-3">
            <Meta label="Number" value={doc.number} accent={a} />
            {dateRows.map(([k, v]) => (
              <Meta key={k} label={k} value={v} accent={a} />
            ))}
          </div>
          <div className="mt-auto rounded-xl p-4 text-white" style={{ background: a }}>
            <div className="text-[11px] font-medium uppercase tracking-wider opacity-80">{dueLabel}</div>
            <div className="mt-1 text-2xl font-bold">{m(dueValue)}</div>
          </div>
        </aside>
        <main className="flex flex-1 flex-col px-10 py-12">
          <h1 className="text-[56px] font-extrabold leading-none tracking-tight" style={{ color: a }}>
            {title}
          </h1>
          <div className="mt-2 text-sm text-stone-400">{doc.number}</div>
          <ItemsTable doc={doc} items={items} m={m} accent={a} variant="bold" />
          {totalsBlock}
          {footer}
        </main>
      </div>
    )
  }

  if (doc.template === 'modern') {
    return (
      <div className="relative flex flex-col bg-white text-[13px] text-stone-700" style={base}>
        <header className="flex items-start justify-between px-12 pb-10 pt-12 text-white" style={{ background: a }}>
          <div>
            <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
            <div className="mt-1 text-sm opacity-80">{doc.number}</div>
          </div>
          <div className="text-right">
            {doc.logo ? (
              <div className="mb-3 inline-block rounded-xl bg-white p-2.5">
                <img src={doc.logo} alt="" className="max-h-12 max-w-[160px] object-contain" />
              </div>
            ) : null}
            <div className="text-base font-semibold">{doc.from.name}</div>
          </div>
        </header>
        <div className="grid grid-cols-3 gap-8 px-12 py-8" style={{ background: tint(a, 0.05) }}>
          <PartyBlock label={doc.type === 'quote' ? 'Prepared for' : 'Bill to'} party={doc.to} accent={a} />
          <PartyBlock label="From" party={doc.from} accent={a} hideName />
          <div className="space-y-3 text-right">
            {dateRows.map(([k, v]) => (
              <Meta key={k} label={k} value={v} accent={a} />
            ))}
            <Meta label={dueLabel} value={m(dueValue)} accent={a} strong />
          </div>
        </div>
        <div className="flex flex-1 flex-col px-12 pb-12">
          <ItemsTable doc={doc} items={items} m={m} accent={a} variant="modern" />
          {totalsBlock}
          {footer}
        </div>
      </div>
    )
  }

  if (doc.template === 'minimal') {
    return (
      <div className="relative flex flex-col bg-white px-16 py-16 text-[13px] text-stone-600" style={base}>
        <header className="flex items-start justify-between">
          <div>
            {doc.logo ? <img src={doc.logo} alt="" className="mb-6 max-h-14 max-w-[180px] object-contain" /> : null}
            <h1 className="font-serif text-5xl font-medium text-stone-900">{title}</h1>
          </div>
          <div className="space-y-1 pt-2 text-right">
            <div className="font-medium text-stone-900">{doc.number}</div>
            {dateRows.map(([k, v]) => (
              <div key={k}>
                <span className="text-stone-400">{k} </span>
                {v}
              </div>
            ))}
          </div>
        </header>
        <div className="mt-14 grid grid-cols-2 gap-12 border-t border-stone-200 pt-8">
          <PartyBlock label="From" party={doc.from} accent={a} muted />
          <PartyBlock label={doc.type === 'quote' ? 'Prepared for' : 'Bill to'} party={doc.to} accent={a} muted />
        </div>
        <ItemsTable doc={doc} items={items} m={m} accent={a} variant="minimal" />
        {totalsBlock}
        {footer}
      </div>
    )
  }

  // classic
  return (
    <div className="relative flex flex-col bg-white text-[13px] text-stone-700" style={base}>
      <div style={{ height: 8, background: a }} />
      <div className="flex flex-1 flex-col px-12 py-11">
        <header className="flex items-start justify-between gap-8">
          <div className="max-w-[55%]">
            {doc.logo ? <img src={doc.logo} alt="" className="mb-4 max-h-16 max-w-[200px] object-contain" /> : null}
            <PartyBlock party={doc.from} accent={a} large />
          </div>
          <div className="text-right">
            <h1 className="text-4xl font-bold uppercase tracking-wide" style={{ color: a }}>
              {title}
            </h1>
            <table className="ml-auto mt-4 text-[13px]">
              <tbody>
                <tr>
                  <td className="pr-4 text-stone-400">Number</td>
                  <td className="font-semibold text-stone-800">{doc.number}</td>
                </tr>
                {dateRows.map(([k, v]) => (
                  <tr key={k}>
                    <td className="pr-4 pt-1 text-stone-400">{k}</td>
                    <td className="pt-1 text-stone-800">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </header>
        <div className="mt-10 flex items-end justify-between gap-8">
          <PartyBlock label={doc.type === 'quote' ? 'Prepared for' : 'Bill to'} party={doc.to} accent={a} />
          <div className="rounded-xl px-5 py-3 text-right" style={{ background: tint(a, 0.08) }}>
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: a }}>
              {dueLabel}
            </div>
            <div className="text-2xl font-bold text-stone-900">{m(dueValue)}</div>
          </div>
        </div>
        <ItemsTable doc={doc} items={items} m={m} accent={a} variant="classic" />
        {totalsBlock}
        {footer}
      </div>
    </div>
  )
}

function PartyBlock({
  label,
  party,
  accent,
  large,
  muted,
  hideName,
}: {
  label?: string
  party: Party
  accent: string
  large?: boolean
  muted?: boolean
  hideName?: boolean
}) {
  return (
    <div className="min-w-0">
      {label ? (
        <div
          className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: muted ? '#a8a29e' : accent }}
        >
          {label}
        </div>
      ) : null}
      {!hideName && (
        <div className={`${large ? 'text-lg' : 'text-sm'} font-semibold text-stone-900`}>
          {party.name || <span className="text-stone-300">—</span>}
        </div>
      )}
      {party.address ? <div className="whitespace-pre-line leading-relaxed">{party.address}</div> : null}
      {party.email ? <div className="break-all">{party.email}</div> : null}
      {party.phone ? <div>{party.phone}</div> : null}
      {party.taxId ? <div className="text-stone-500">Tax ID: {party.taxId}</div> : null}
    </div>
  )
}

function Meta({ label, value, accent, strong }: { label: string; value: string; accent: string; strong?: boolean }) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: accent }}>
        {label}
      </div>
      <div className={strong ? 'text-lg font-bold text-stone-900' : 'font-medium text-stone-800'}>{value}</div>
    </div>
  )
}

function ItemsTable({
  doc,
  items,
  m,
  accent,
  variant,
}: {
  doc: Doc
  items: Doc['items']
  m: (n: number) => string
  accent: string
  variant: Doc['template']
}) {
  const head: CSSProperties =
    variant === 'modern'
      ? { background: accent, color: 'white' }
      : variant === 'minimal'
        ? { color: '#a8a29e', borderBottom: '1px solid #e7e5e4' }
        : { color: accent, borderBottom: `2px solid ${accent}` }
  const th = `py-2.5 text-[11px] font-semibold uppercase tracking-wider ${variant === 'modern' ? 'px-3' : 'px-1'}`
  const td = `py-3 align-top ${variant === 'modern' ? 'px-3' : 'px-1'}`
  return (
    <table className="mt-10 w-full border-collapse">
      <thead>
        <tr style={head}>
          <th className={`${th} text-left ${variant === 'modern' ? 'rounded-l-lg' : ''}`}>Description</th>
          <th className={`${th} w-16 text-right`}>Qty</th>
          <th className={`${th} w-28 text-right`}>Rate</th>
          <th className={`${th} w-32 text-right ${variant === 'modern' ? 'rounded-r-lg' : ''}`}>Amount</th>
        </tr>
      </thead>
      <tbody>
        {items.length === 0 ? (
          <tr>
            <td colSpan={4} className="py-8 text-center text-stone-300">
              Add line items to see them here
            </td>
          </tr>
        ) : (
          items.map((i, idx) => (
            <tr
              key={i.id}
              style={{
                borderBottom: '1px solid #f0efed',
                background: variant === 'modern' && idx % 2 ? tint(accent, 0.035) : undefined,
              }}
            >
              <td className={`${td} whitespace-pre-line text-stone-800`}>{i.description}</td>
              <td className={`${td} text-right tabular-nums`}>{fmtQty(i.qty, doc.locale)}</td>
              <td className={`${td} text-right tabular-nums`}>{m(i.rate)}</td>
              <td className={`${td} text-right font-medium tabular-nums text-stone-900`}>{m(i.qty * i.rate)}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  )
}

const fmtQty = (n: number, locale: string) => {
  try {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format(n || 0)
  } catch {
    return String(n)
  }
}

function TotalsBlock({
  doc,
  t,
  m,
  accent,
  dueLabel,
  dueValue,
  variant,
  paid,
}: {
  paid?: boolean
  doc: Doc
  t: ReturnType<typeof totals>
  m: (n: number) => string
  accent: string
  dueLabel: string
  dueValue: number
  variant: Doc['template']
}) {
  const rows: [string, string][] = [['Subtotal', m(t.subtotal)]]
  if (t.discountAmt)
    rows.push([doc.discountType === 'percent' ? `Discount (${doc.discount}%)` : 'Discount', `−${m(t.discountAmt)}`])
  if (doc.taxRate) rows.push([`${doc.taxLabel || 'Tax'} (${doc.taxRate}%)`, m(t.tax)])
  if (doc.shipping) rows.push(['Shipping', m(doc.shipping)])
  const showPaid = doc.type === 'invoice' && t.paid > 0
  return (
    <div className="mt-6 flex items-start justify-between gap-6">
      <div className="pt-6 pl-6">
        {paid && (
          <div
            className="rotate-[-12deg] rounded-lg border-4 px-5 py-1 text-3xl font-extrabold tracking-[0.2em] opacity-80"
            style={{ color: '#16a34a', borderColor: '#16a34a' }}
          >
            {doc.type === 'quote' ? 'ACCEPTED' : 'PAID'}
          </div>
        )}
      </div>
      <div className="w-[300px] text-[13px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between px-1 py-1.5">
            <span className="text-stone-500">{k}</span>
            <span className="tabular-nums text-stone-800">{v}</span>
          </div>
        ))}
        <div className="flex justify-between border-t border-stone-200 px-1 pb-1.5 pt-2.5 font-semibold text-stone-900">
          <span>Total</span>
          <span className="tabular-nums">{m(t.total)}</span>
        </div>
        {showPaid && (
          <div className="flex justify-between px-1 py-1.5">
            <span className="text-stone-500">Amount paid</span>
            <span className="tabular-nums">−{m(t.paid)}</span>
          </div>
        )}
        {(doc.type === 'invoice' || variant === 'minimal') && (
          <div
            className="mt-2 flex items-center justify-between rounded-lg px-3 py-2.5 font-bold"
            style={
              variant === 'minimal'
                ? { borderTop: `2px solid ${accent}`, borderRadius: 0, color: accent }
                : { background: tint(accent, 0.1), color: accent }
            }
          >
            <span>{dueLabel}</span>
            <span className="text-base tabular-nums">{m(dueValue)}</span>
          </div>
        )}
      </div>
    </div>
  )
}

function Footer({ doc, accent, serif }: { doc: Doc; accent: string; serif?: boolean }) {
  const blocks: [string, string][] = (
    [
      ['Payment details', doc.type === 'receipt' || doc.type === 'credit' ? '' : doc.payment],
      ['Notes', doc.notes],
      ['Terms & conditions', doc.terms],
    ] as [string, string][]
  ).filter(([, v]) => v.trim())
  if (!blocks.length) return <div className="flex-1" />
  return (
    <div className="mt-auto pt-12">
      <div className="grid grid-cols-2 gap-x-10 gap-y-6 border-t border-stone-100 pt-6">
        {blocks.map(([k, v]) => (
          <Section key={k} title={k} accent={accent} serif={serif}>
            {v}
          </Section>
        ))}
      </div>
    </div>
  )
}

function Section({ title, children, accent, serif }: { title: string; children: ReactNode; accent: string; serif?: boolean }) {
  return (
    <div>
      <div
        className={`mb-1.5 ${serif ? 'font-serif text-sm text-stone-900' : 'text-[11px] font-semibold uppercase tracking-wider'}`}
        style={serif ? undefined : { color: accent }}
      >
        {title}
      </div>
      <div className="whitespace-pre-line leading-relaxed text-stone-600">{children}</div>
    </div>
  )
}
