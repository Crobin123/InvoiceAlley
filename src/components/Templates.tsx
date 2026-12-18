import { useMemo, useState } from 'react'
import { ArrowRight, BookOpen } from 'lucide-react'
import { CATEGORIES, PRESETS, type Preset } from '../lib/presets'
import { docLabel } from '../lib/format'
import { sampleDoc } from '../lib/sample'
import Thumb from './Thumb'
import { PrivacyNotice } from './ui'
import Link from './Link'
import { paths } from '../lib/router'

export default function Templates({ onUse }: { onUse: (p: Preset) => void }) {
  const [cat, setCat] = useState<string>('All')
  const list = useMemo(() => PRESETS.filter((p) => cat === 'All' || p.category === cat), [cat])
  const samples = useMemo(() => Object.fromEntries(PRESETS.map((p) => [p.id, sampleDoc(p)])), [])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white sm:text-3xl">Free invoice templates for every business</h1>
          <p className="mt-1 text-stone-500">
            Pick a starting point made for your kind of work. Each template sets up the right columns, example line items, notes and
            terms. Change anything you like, then download your PDF.
          </p>
        </div>
        <Link href={paths.guide('templates')} className="btn-outline">
          <BookOpen size={16} /> Every template explained
        </Link>
      </div>

      <div className="mb-6">
        <PrivacyNotice />
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {['All', ...CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              cat === c
                ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900'
                : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:ring-stone-300 dark:bg-stone-900 dark:text-stone-300 dark:ring-stone-700'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <article key={p.id} className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
            <button
              className="flex cursor-pointer justify-center bg-stone-100 px-6 pt-6 dark:bg-stone-800/60"
              onClick={() => onUse(p)}
              aria-label={`Use the ${p.name} template`}
            >
              <div className="h-[230px] overflow-hidden">
                <Thumb doc={samples[p.id]} width={240} />
              </div>
            </button>
            <div className="flex flex-1 flex-col p-5">
              <div className="mb-1 flex items-center gap-2 text-xs font-medium text-stone-500">
                <span className="h-2 w-2 rounded-full" style={{ background: p.accent }} />
                {p.category} · {docLabel(p.type)}
              </div>
              <h2 className="font-semibold text-stone-900 dark:text-white">
                <Link href={paths.template(p.id)} className="hover:text-brand-700 dark:hover:text-brand-500">
                  {p.name}
                </Link>
              </h2>
              <p className="mt-1 flex-1 text-sm text-stone-500">{p.summary}</p>
              <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
                <button className="btn-primary" onClick={() => onUse(p)}>
                  Use this template <ArrowRight size={16} />
                </button>
                <Link href={paths.template(p.id)} className="btn-outline" aria-label={`Details about the ${p.name} template`}>
                  Details
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
