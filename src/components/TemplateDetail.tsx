import { useMemo } from 'react'
import { ArrowLeft, ArrowRight, Check, Lightbulb } from 'lucide-react'
import { PRESETS, type Preset } from '../lib/presets'
import { DOC_TYPES, docLabel } from '../lib/format'
import { COLUMN_OPTIONS } from '../lib/i18n'
import { sampleDoc } from '../lib/sample'
import { presetHeading } from '../lib/seo'
import { paths } from '../lib/router'
import Link from './Link'
import Thumb from './Thumb'
import { PrivacyNotice } from './ui'

/** A landing page for one template, written to answer what people search for. */
export default function TemplateDetail({ id, onUse }: { id: string; onUse: (p: Preset) => void }) {
  const p = PRESETS.find((x) => x.id === id)
  const sample = useMemo(() => (p ? sampleDoc(p) : null), [p])
  if (!p || !sample) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-stone-900 dark:text-white">Template not found</h1>
        <Link href={paths.templates} className="btn-primary mt-6">Browse all templates</Link>
      </div>
    )
  }
  const related = PRESETS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 3)
  const more = related.length < 3 ? PRESETS.filter((x) => x.category !== p.category).slice(0, 3 - related.length) : []
  const cols = COLUMN_OPTIONS.find((c) => c.id === p.columns)?.label
  const label = docLabel(p.type).toLowerCase()

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <nav className="mb-6 text-sm text-stone-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-stone-900 dark:hover:text-white">Home</Link>
        <span className="mx-2">/</span>
        <Link href={paths.templates} className="hover:text-stone-900 dark:hover:text-white">Templates</Link>
        <span className="mx-2">/</span>
        <span className="text-stone-800 dark:text-stone-200">{p.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-stone-500">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.accent }} />
            {p.category} · {docLabel(p.type)}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-white sm:text-4xl">{presetHeading(p)}</h1>
          <p className="mt-3 text-lg text-stone-600 dark:text-stone-300">{p.summary}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button className="btn-primary px-5 py-2.5 text-base" onClick={() => onUse(p)}>
              Use this template free <ArrowRight size={18} />
            </button>
            <Link href={paths.templates} className="btn-outline px-5 py-2.5 text-base">
              <ArrowLeft size={18} /> All templates
            </Link>
          </div>
          <p className="mt-3 text-sm text-stone-500">No sign-up · No watermark · Download as PDF</p>

          <h2 className="mt-10 text-xl font-semibold text-stone-900 dark:text-white">Who is this template for?</h2>
          <p className="mt-2 leading-relaxed text-stone-600 dark:text-stone-300">{p.bestFor}</p>

          <h2 className="mt-8 text-xl font-semibold text-stone-900 dark:text-white">What's included</h2>
          <ul className="mt-3 space-y-2">
            {[...p.includes, `Columns: ${cols}`, 'Your logo, business details and signature', 'Any of 5 designs and any color, in 16 languages'].map((x) => (
              <li key={x} className="flex gap-2.5 text-stone-600 dark:text-stone-300">
                <Check size={18} className="mt-0.5 shrink-0 text-brand-600" /> {x}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <Lightbulb size={20} className="mt-0.5 shrink-0" />
            <div>
              <div className="font-semibold">Pro tip</div>
              <div className="mt-0.5 leading-relaxed">{p.tip}</div>
            </div>
          </div>

          <h2 className="mt-10 text-xl font-semibold text-stone-900 dark:text-white">How to create your {p.name.toLowerCase()}</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-stone-600 marker:font-semibold marker:text-brand-700 dark:text-stone-300">
            <li>Click <b>Use this template</b>. A private copy opens in the editor.</li>
            <li>Add your business name, logo and your client's details.</li>
            <li>Replace the example line items and prices with your own.</li>
            <li>Pick a design and color, and add tax, discounts or your signature if needed.</li>
            <li>Click <b>Download PDF</b> and send the {label} to your client.</li>
          </ol>

          <div className="mt-8">
            <PrivacyNotice compact />
          </div>

          <h2 className="mt-10 text-xl font-semibold text-stone-900 dark:text-white">About this document type</h2>
          <p className="mt-2 leading-relaxed text-stone-600 dark:text-stone-300">
            {DOC_TYPES.find((d) => d.id === p.type)?.hint}. Not sure it's the right one?{' '}
            <Link href={paths.guide('document-types')} className="font-medium text-brand-700 underline underline-offset-2 dark:text-brand-500">
              Compare all seven document types
            </Link>
            .
          </p>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <button className="block w-full cursor-pointer" onClick={() => onUse(p)} aria-label={`Use the ${p.name} template`}>
            <div className="rounded-2xl bg-stone-200/60 p-5 dark:bg-stone-800/60">
              <div className="mx-auto w-fit">
                <Thumb doc={sample} width={380} />
              </div>
            </div>
          </button>
          <p className="mt-2 text-center text-xs text-stone-500">Example preview: every detail can be changed</p>
        </aside>
      </div>

      <section className="mt-16">
        <h2 className="text-xl font-semibold text-stone-900 dark:text-white">Related templates</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[...related, ...more].map((r) => (
            <Link key={r.id} href={paths.template(r.id)} className="card flex items-center gap-4 p-4 transition hover:shadow-md">
              <Thumb doc={sampleDoc(r)} width={70} />
              <div>
                <div className="font-medium text-stone-900 dark:text-white">{r.name}</div>
                <div className="mt-0.5 text-sm text-stone-500">{r.summary}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
