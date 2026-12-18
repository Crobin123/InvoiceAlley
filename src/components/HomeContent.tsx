import { FileSignature, Globe2, LayoutTemplate, Lock, Palette, WifiOff } from 'lucide-react'
import { PRESETS } from '../lib/presets'
import { paths } from '../lib/router'
import { FAQ } from './Guides'
import Link from './Link'

const FEATURES = [
  { icon: LayoutTemplate, title: `${PRESETS.length} free templates`, text: 'Ready-made invoices for freelancers, contractors, photographers, landlords, shops and more.' },
  { icon: Globe2, title: '16 languages, 39 currencies', text: 'Invoice clients abroad with fully translated labels and local number and date formats.' },
  { icon: FileSignature, title: 'Signatures', text: 'Draw, type or upload your signature and add it to any invoice, quote or purchase order.' },
  { icon: Palette, title: '5 designs, any color', text: 'Modern, Classic, Minimal, Sidebar and the dark Midnight design, in your brand color.' },
  { icon: Lock, title: 'Private by design', text: 'No account and no servers. Your documents are stored only in your own browser.' },
  { icon: WifiOff, title: 'Works offline', text: 'Install it on your phone or computer and create invoices even without internet.' },
]

/** Explains the site below the editor, for new visitors (and search engines). */
export default function HomeContent() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <section>
        <h2 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">Everything you need to bill clients, free</h2>
        <p className="mt-2 max-w-3xl text-stone-500">
          InvoiceAlley is a free online invoice generator. Create invoices, quotes, estimates, proforma invoices, receipts, credit
          notes and purchase orders, then download a clean PDF with no watermark.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-5">
              <f.icon size={22} className="text-brand-600" />
              <h3 className="mt-3 font-semibold text-stone-900 dark:text-white">{f.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-stone-500">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">How to make an invoice in 3 steps</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          {[
            ['Fill in the details', 'Add your business, your client and the items or services you are charging for. Totals update instantly.'],
            ['Make it yours', 'Add your logo and signature, pick a design and color, and choose the language and currency.'],
            ['Download and send', 'Click Download PDF and email it to your client. Everything is saved for next time.'],
          ].map(([t, d], i) => (
            <li key={t} className="card p-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">{i + 1}</span>
              <h3 className="mt-3 font-semibold text-stone-900 dark:text-white">{t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-stone-500">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">Popular invoice templates</h2>
          <Link href={paths.templates} className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-500">
            See all {PRESETS.length} templates →
          </Link>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Link
              key={p.id}
              href={paths.template(p.id)}
              className="rounded-full bg-white px-3.5 py-1.5 text-sm text-stone-700 ring-1 ring-stone-200 transition hover:ring-brand-500 dark:bg-stone-900 dark:text-stone-200 dark:ring-stone-700"
            >
              {p.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">Frequently asked questions</h2>
        <div className="mt-4 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white dark:divide-stone-800 dark:border-stone-800 dark:bg-stone-900">
          {FAQ.slice(0, 6).map(([q, a]) => (
            <details key={q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-stone-900 dark:text-white">
                {q}
                <span className="text-xl text-stone-400 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 leading-relaxed text-stone-600 dark:text-stone-300">{a}</p>
            </details>
          ))}
        </div>
        <Link href={paths.guide('faq')} className="mt-3 inline-block text-sm font-medium text-brand-700 hover:underline dark:text-brand-500">
          More questions and answers →
        </Link>
      </section>
    </div>
  )
}
