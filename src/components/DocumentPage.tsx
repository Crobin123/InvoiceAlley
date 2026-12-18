import type { CSSProperties, ReactNode } from 'react'
import type { Doc, Party } from '../types'
import { effectiveStatus, fmtDate, hasSecondDate, isOffer, money, normalizeUrl, tint, totals } from '../lib/format'
import QrCode from './QrCode'
import { columnLabels, strings, type Strings } from '../lib/i18n'

export const PAGE_W = 794 // A4 at 96 dpi
export const PAGE_H = 1123

interface Palette {
  bg: string
  ink: string
  text: string
  muted: string
  faint: string
  line: string
  rowLine: string
  accent: string
}

const LIGHT = { bg: '#ffffff', ink: '#1c1917', text: '#44403c', muted: '#78716c', faint: '#a8a29e', line: '#e7e5e4', rowLine: '#f0efed' }
const DARK = { bg: '#0f1115', ink: '#f5f5f4', text: '#d6d3d1', muted: '#a8a29e', faint: '#78716c', line: '#2b2f36', rowLine: '#22262c' }

/** Relative brightness 0..1 of a hex color. */
function luminance(hex: string) {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  if (isNaN(n)) return 0.5
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
}

/** A single, print-accurate A4 page for any document type, template and language. */
export default function DocumentPage({ doc }: { doc: Doc }) {
  const s = strings(doc.language)
  const t = totals(doc)
  const m = (n: number) => money(n, doc.currency, doc.locale)
  const d = (x: string) => fmtDate(x, doc.locale)
  const dark = doc.template === 'midnight'
  const accent = dark && luminance(doc.accent) < 0.25 ? '#e7e5e4' : doc.accent
  const pal: Palette = { ...(dark ? DARK : LIGHT), accent }
  const a = accent
  const title = s.docs[doc.type] ?? s.docs.invoice
  const status = effectiveStatus(doc)

  const toLabel = doc.type === 'po' ? s.vendor : isOffer(doc.type) ? s.preparedFor : s.billTo
  const dateRows: [string, string][] = [[doc.type === 'receipt' ? s.paymentDate : s.issueDate, d(doc.issueDate)]]
  if (doc.dueDate && hasSecondDate(doc.type))
    dateRows.push([doc.type === 'invoice' ? s.dueDate : doc.type === 'po' ? s.deliveryDate : s.validUntil, d(doc.dueDate)])

  const dueLabel =
    doc.type === 'invoice' ? s.balanceDue : doc.type === 'receipt' ? s.amountPaid : doc.type === 'credit' ? s.totalCredit : s.total
  const dueValue = doc.type === 'invoice' ? t.due : t.total
  const stampText = status === 'paid' ? (isOffer(doc.type) ? s.accepted : s.paid) : ''

  const items = doc.items.filter((i) => i.description || i.rate || i.qty !== 1)
  const base: CSSProperties = {
    width: PAGE_W,
    minHeight: PAGE_H,
    fontFamily: '"Inter Variable", Inter, system-ui, sans-serif',
    background: pal.bg,
    color: pal.text,
  }
  const common = { doc, s, m, pal }

  const totalsBlock = <TotalsBlock {...common} t={t} dueLabel={dueLabel} dueValue={dueValue} stamp={stampText} />
  const table = <ItemsTable {...common} items={items} />
  const footer = <Footer {...common} />

  if (doc.template === 'bold') {
    return (
      <div className="relative flex text-[13px]" style={base}>
        <aside className="flex w-[250px] shrink-0 flex-col gap-8 px-8 py-12" style={{ background: tint(a, 0.07) }}>
          {doc.logo ? <img src={doc.logo} alt="" className="max-h-16 max-w-[180px] self-start object-contain" /> : null}
          <PartyBlock label={s.from} party={doc.from} pal={pal} s={s} />
          <PartyBlock label={toLabel} party={doc.to} pal={pal} s={s} />
          <div className="space-y-3">
            <Meta label={s.number} value={doc.number} pal={pal} />
            {dateRows.map(([k, v]) => (
              <Meta key={k} label={k} value={v} pal={pal} />
            ))}
          </div>
          <div className="mt-auto rounded-xl p-4 text-white" style={{ background: a }}>
            <div className="text-[11px] font-medium uppercase tracking-wider opacity-80">{dueLabel}</div>
            <div className="mt-1 text-2xl font-bold">{m(dueValue)}</div>
          </div>
        </aside>
        <main className="flex flex-1 flex-col px-10 py-12">
          <div className="text-[50px] font-extrabold leading-[1.05] tracking-tight" style={{ color: a }}>
            {title}
          </div>
          <div className="mt-2 text-sm" style={{ color: pal.faint }}>
            {doc.number}
          </div>
          {table}
          {totalsBlock}
          {footer}
        </main>
      </div>
    )
  }

  if (doc.template === 'modern' || doc.template === 'midnight') {
    return (
      <div className="relative flex flex-col text-[13px]" style={base}>
        <header
          className="flex items-start justify-between px-12 pb-10 pt-12"
          style={dark ? { borderBottom: `3px solid ${a}` } : { background: a, color: 'white' }}
        >
          <div>
            <div className="text-4xl font-bold tracking-tight" style={dark ? { color: pal.ink } : undefined}>
              {title}
            </div>
            <div className="mt-1 text-sm" style={{ opacity: 0.8, color: dark ? a : undefined }}>
              {doc.number}
            </div>
          </div>
          <div className="text-right">
            {doc.logo ? (
              <div className="mb-3 inline-block rounded-xl bg-white p-2.5">
                <img src={doc.logo} alt="" className="max-h-12 max-w-[160px] object-contain" />
              </div>
            ) : null}
            <div className="text-base font-semibold" style={dark ? { color: pal.ink } : undefined}>
              {doc.from.name}
            </div>
          </div>
        </header>
        <div className="grid grid-cols-3 gap-8 px-12 py-8" style={{ background: dark ? '#161a20' : tint(a, 0.05) }}>
          <PartyBlock label={toLabel} party={doc.to} pal={pal} s={s} />
          <PartyBlock label={s.from} party={doc.from} pal={pal} s={s} hideName />
          <div className="space-y-3 text-right">
            {dateRows.map(([k, v]) => (
              <Meta key={k} label={k} value={v} pal={pal} />
            ))}
            <Meta label={dueLabel} value={m(dueValue)} pal={pal} strong />
          </div>
        </div>
        <div className="flex flex-1 flex-col px-12 pb-12">
          {table}
          {totalsBlock}
          {footer}
        </div>
      </div>
    )
  }

  if (doc.template === 'minimal') {
    return (
      <div className="relative flex flex-col px-16 py-16 text-[13px]" style={base}>
        <header className="flex items-start justify-between gap-6">
          <div>
            {doc.logo ? <img src={doc.logo} alt="" className="mb-6 max-h-14 max-w-[180px] object-contain" /> : null}
            <div className="font-serif text-5xl font-medium" style={{ color: pal.ink }}>
              {title}
            </div>
          </div>
          <div className="space-y-1 pt-2 text-right">
            <div className="font-medium" style={{ color: pal.ink }}>
              {doc.number}
            </div>
            {dateRows.map(([k, v]) => (
              <div key={k}>
                <span style={{ color: pal.faint }}>{k} </span>
                {v}
              </div>
            ))}
          </div>
        </header>
        <div className="mt-14 grid grid-cols-2 gap-12 pt-8" style={{ borderTop: `1px solid ${pal.line}` }}>
          <PartyBlock label={s.from} party={doc.from} pal={pal} s={s} muted />
          <PartyBlock label={toLabel} party={doc.to} pal={pal} s={s} muted />
        </div>
        {table}
        {totalsBlock}
        {footer}
      </div>
    )
  }

  // classic
  return (
    <div className="relative flex flex-col text-[13px]" style={base}>
      <div style={{ height: 8, background: a }} />
      <div className="flex flex-1 flex-col px-12 py-11">
        <header className="flex items-start justify-between gap-8">
          <div className="max-w-[55%]">
            {doc.logo ? <img src={doc.logo} alt="" className="mb-4 max-h-16 max-w-[200px] object-contain" /> : null}
            <PartyBlock party={doc.from} pal={pal} s={s} large />
          </div>
          <div className="text-right">
            <div className="text-[34px] font-bold uppercase leading-tight tracking-wide" style={{ color: a }}>
              {title}
            </div>
            <table className="ml-auto mt-4 text-[13px]">
              <tbody>
                <tr>
                  <td className="pr-4" style={{ color: pal.faint }}>{s.number}</td>
                  <td className="font-semibold" style={{ color: pal.ink }}>{doc.number}</td>
                </tr>
                {dateRows.map(([k, v]) => (
                  <tr key={k}>
                    <td className="pr-4 pt-1" style={{ color: pal.faint }}>{k}</td>
                    <td className="pt-1" style={{ color: pal.ink }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </header>
        <div className="mt-10 flex items-end justify-between gap-8">
          <PartyBlock label={toLabel} party={doc.to} pal={pal} s={s} />
          <div className="rounded-xl px-5 py-3 text-right" style={{ background: tint(a, 0.08) }}>
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: a }}>
              {dueLabel}
            </div>
            <div className="text-2xl font-bold" style={{ color: pal.ink }}>{m(dueValue)}</div>
          </div>
        </div>
        {table}
        {totalsBlock}
        {footer}
      </div>
    </div>
  )
}

function PartyBlock({
  label,
  party,
  pal,
  s,
  large,
  muted,
  hideName,
}: {
  label?: string
  party: Party
  pal: Palette
  s: Strings
  large?: boolean
  muted?: boolean
  hideName?: boolean
}) {
  return (
    <div className="min-w-0">
      {label ? (
        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: muted ? pal.faint : pal.accent }}>
          {label}
        </div>
      ) : null}
      {!hideName && (
        <div className={`${large ? 'text-lg' : 'text-sm'} font-semibold`} style={{ color: pal.ink }}>
          {party.name || <span style={{ color: pal.line }}>—</span>}
        </div>
      )}
      {party.address ? <div className="whitespace-pre-line leading-relaxed">{party.address}</div> : null}
      {party.email ? <div className="break-all">{party.email}</div> : null}
      {party.phone ? <div>{party.phone}</div> : null}
      {party.taxId ? (
        <div style={{ color: pal.muted }}>
          {s.taxId}: {party.taxId}
        </div>
      ) : null}
    </div>
  )
}

function Meta({ label, value, pal, strong }: { label: string; value: string; pal: Palette; strong?: boolean }) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: pal.accent }}>
        {label}
      </div>
      <div className={strong ? 'text-lg font-bold' : 'font-medium'} style={{ color: pal.ink }}>
        {value}
      </div>
    </div>
  )
}

interface Common {
  doc: Doc
  s: Strings
  m: (n: number) => string
  pal: Palette
}

function ItemsTable({ doc, s, m, pal, items }: Common & { items: Doc['items'] }) {
  const variant = doc.template
  const filled = variant === 'modern' || variant === 'midnight'
  const [qtyLabel, rateLabel] = columnLabels(s, doc.columns)
  const head: CSSProperties =
    variant === 'modern'
      ? { background: pal.accent, color: 'white' }
      : variant === 'midnight'
        ? { background: '#1b1f26', color: pal.accent }
        : variant === 'minimal'
          ? { color: pal.faint, borderBottom: `1px solid ${pal.line}` }
          : { color: pal.accent, borderBottom: `2px solid ${pal.accent}` }
  const th = `py-2.5 text-[11px] font-semibold uppercase tracking-wider ${filled ? 'px-3' : 'px-1'}`
  const td = `py-3 align-top ${filled ? 'px-3' : 'px-1'}`
  return (
    <table className="mt-10 w-full border-collapse">
      <thead>
        <tr style={head}>
          <th className={`${th} text-left ${filled ? 'rounded-l-lg' : ''}`}>{s.description}</th>
          <th className={`${th} w-20 text-right`}>{qtyLabel}</th>
          <th className={`${th} w-28 text-right`}>{rateLabel}</th>
          <th className={`${th} w-32 text-right ${filled ? 'rounded-r-lg' : ''}`}>{s.amount}</th>
        </tr>
      </thead>
      <tbody>
        {items.length === 0 ? (
          <tr>
            <td colSpan={4} className="py-8 text-center" style={{ color: pal.faint }}>
              {s.empty}
            </td>
          </tr>
        ) : (
          items.map((i, idx) => (
            <tr
              key={i.id}
              style={{
                borderBottom: `1px solid ${pal.rowLine}`,
                background: filled && idx % 2 ? tint(pal.accent, 0.04) : undefined,
              }}
            >
              <td className={`${td} whitespace-pre-line`} style={{ color: pal.ink }}>
                {i.description}
              </td>
              <td className={`${td} text-right tabular-nums`}>{fmtQty(i.qty, doc.locale)}</td>
              <td className={`${td} text-right tabular-nums`}>{m(i.rate)}</td>
              <td className={`${td} text-right font-medium tabular-nums`} style={{ color: pal.ink }}>
                {m(i.qty * i.rate)}
              </td>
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
  s,
  m,
  pal,
  t,
  dueLabel,
  dueValue,
  stamp,
}: Common & { t: ReturnType<typeof totals>; dueLabel: string; dueValue: number; stamp: string }) {
  const rows: [string, string][] = [[s.subtotal, m(t.subtotal)]]
  if (t.discountAmt)
    rows.push([doc.discountType === 'percent' ? `${s.discount} (${doc.discount}%)` : s.discount, `−${m(t.discountAmt)}`])
  // The default English "Tax" label follows the document language; a custom name (VAT, GST…) is kept.
  const taxName = !doc.taxLabel.trim() || doc.taxLabel.trim() === 'Tax' ? s.tax : doc.taxLabel
  if (doc.taxRate) rows.push([`${taxName} (${doc.taxRate}%)`, m(t.tax)])
  if (doc.shipping) rows.push([s.shipping, m(doc.shipping)])
  const showPaid = doc.type === 'invoice' && t.paid > 0
  const minimal = doc.template === 'minimal'
  return (
    <div className="mt-6 flex items-start justify-between gap-6">
      <div className="pl-6 pt-6">
        {stamp && (
          <div
            className="rotate-[-12deg] rounded-lg border-4 px-5 py-1 text-3xl font-extrabold tracking-[0.2em] opacity-80"
            style={{ color: '#16a34a', borderColor: '#16a34a' }}
          >
            {stamp}
          </div>
        )}
      </div>
      <div className="w-[310px] text-[13px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between px-1 py-1.5">
            <span style={{ color: pal.muted }}>{k}</span>
            <span className="tabular-nums" style={{ color: pal.ink }}>{v}</span>
          </div>
        ))}
        <div className="flex justify-between px-1 pb-1.5 pt-2.5 font-semibold" style={{ borderTop: `1px solid ${pal.line}`, color: pal.ink }}>
          <span>{s.total}</span>
          <span className="tabular-nums">{m(t.total)}</span>
        </div>
        {showPaid && (
          <div className="flex justify-between px-1 py-1.5">
            <span style={{ color: pal.muted }}>{s.amountPaid}</span>
            <span className="tabular-nums">−{m(t.paid)}</span>
          </div>
        )}
        {t.deposit > 0 && (
          <div className="flex justify-between px-1 py-1.5 font-medium" style={{ color: pal.accent }}>
            <span>{`${s.deposit} (${t.depositPct}%)`}</span>
            <span className="tabular-nums">{m(t.deposit)}</span>
          </div>
        )}
        {(doc.type === 'invoice' || minimal) && (
          <div
            className="mt-2 flex items-center justify-between rounded-lg px-3 py-2.5 font-bold"
            style={
              minimal
                ? { borderTop: `2px solid ${pal.accent}`, borderRadius: 0, color: pal.accent }
                : { background: tint(pal.accent, 0.12), color: pal.accent }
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

function Footer({ doc, s, pal }: Common) {
  const showPayment = doc.type !== 'receipt' && doc.type !== 'credit' && doc.type !== 'po'
  const blocks = (
    [
      [s.paymentDetails, showPayment ? doc.payment : ''],
      [s.notes, doc.notes],
      [s.terms, doc.terms],
    ] as [string, string][]
  ).filter(([, v]) => v.trim())
  const hasSig = !!(doc.signature || doc.signatureName.trim())
  const link = showPayment ? normalizeUrl(doc.paymentLink || '') : ''
  if (!blocks.length && !hasSig && !link) return <div className="flex-1" />
  return (
    <div className="mt-auto pt-12">
      {(blocks.length > 0 || link) && (
        <div className="grid grid-cols-2 gap-x-10 gap-y-6 pt-6" style={{ borderTop: `1px solid ${pal.rowLine}` }}>
          {link && (
            <div className="flex items-start gap-4">
              {doc.showQr && <QrCode value={link} size={88} />}
              <div className="min-w-0">
                <div
                  className={`mb-1.5 ${doc.template === 'minimal' ? 'font-serif text-sm' : 'text-[11px] font-semibold uppercase tracking-wider'}`}
                  style={{ color: doc.template === 'minimal' ? pal.ink : pal.accent }}
                >
                  {s.payOnline}
                </div>
                <a href={link} className="block break-all font-medium underline underline-offset-2" style={{ color: pal.ink }}>
                  {link.replace(/^https?:\/\//, '')}
                </a>
                {doc.showQr && (
                  <div className="mt-1 text-[11px]" style={{ color: pal.faint }}>
                    {s.scanToPay}
                  </div>
                )}
              </div>
            </div>
          )}
          {blocks.map(([k, v]) => (
            <Section key={k} title={k} pal={pal} serif={doc.template === 'minimal'}>
              {v}
            </Section>
          ))}
        </div>
      )}
      {hasSig && (
        <div className="mt-8 flex justify-end">
          <div className="w-[240px] text-center">
            <div className="flex h-[70px] items-end justify-center">
              {doc.signature ? (
                <img
                  src={doc.signature}
                  alt=""
                  className="max-h-[70px] max-w-[230px] object-contain"
                  style={doc.template === 'midnight' ? { filter: 'invert(1) hue-rotate(180deg)' } : undefined}
                />
              ) : null}
            </div>
            <div className="mt-1 pt-1.5" style={{ borderTop: `1px solid ${pal.muted}` }}>
              {doc.signatureName.trim() ? (
                <div className="font-medium" style={{ color: pal.ink }}>
                  {doc.signatureName}
                </div>
              ) : null}
              <div className="text-[11px] uppercase tracking-wider" style={{ color: pal.faint }}>
                {s.signature}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Section({ title, children, pal, serif }: { title: string; children: ReactNode; pal: Palette; serif?: boolean }) {
  return (
    <div>
      <div
        className={`mb-1.5 ${serif ? 'font-serif text-sm' : 'text-[11px] font-semibold uppercase tracking-wider'}`}
        style={{ color: serif ? pal.ink : pal.accent }}
      >
        {title}
      </div>
      <div className="whitespace-pre-line leading-relaxed" style={{ color: pal.text }}>
        {children}
      </div>
    </div>
  )
}
