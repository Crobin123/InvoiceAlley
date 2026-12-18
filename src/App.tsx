import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  BookOpen, ChevronDown, Download, Eye, FileText, LayoutTemplate, Loader2, Lock, Mail, Moon, Pencil, Plus, Printer,
  MonitorDown, Settings as Cog, Sparkles, Sun, Users, X,
} from 'lucide-react'
import { useStore } from './store'
import { DOC_TYPES, docLabel, fmtDate, money, normalizeUrl, totals } from './lib/format'
import { downloadPdf } from './lib/pdf'
import DocumentPage, { PAGE_H, PAGE_W } from './components/DocumentPage'
import Editor from './components/Editor'
import Documents from './components/Documents'
import Library from './components/Library'
import Settings from './components/Settings'
import Templates from './components/Templates'
import TemplateDetail from './components/TemplateDetail'
import Guides, { type GuideActions } from './components/Guides'
import HomeContent from './components/HomeContent'
import Legal from './components/Legal'
import Link from './components/Link'
import { PRESETS, type Preset } from './lib/presets'
import { navigate, parsePath, paths, usePath, type View } from './lib/router'
import { pageMeta } from './lib/seo'
import { useInstall } from './lib/install'
import { Menu, MenuItem, Toaster, toast } from './components/ui'
import type { Doc, DocType } from './types'

/** Accepts either a full path ("/guides/faq/") or a short name ("guides/faq", "settings"). */
function toPath(r: string) {
  if (r.startsWith('/')) return r
  if (r === 'editor' || r === '') return '/'
  if (r === 'library') return paths.library
  return `/${r.replace(/\/+$/, '')}/`
}

export default function App() {
  const { docs, currentId, newDoc, open, dark, toggleDark, applyPreset } = useStore()
  const path = usePath()
  const route = useMemo(() => parsePath(path), [path])
  const view = route.view
  const doc = docs.find((d) => d.id === currentId) ?? docs[0]
  const isBrowser = typeof document !== 'undefined'
  const install = useInstall()

  const go = useCallback((r: string) => navigate(toPath(r)), [])

  // Keep the browser tab title and description in step with the page.
  useEffect(() => {
    const m = pageMeta(route)
    document.title = m.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', m.description)
  }, [route])

  const usePreset = useCallback(
    (p: Preset) => {
      applyPreset(p)
      go('/')
      toast(`${p.name} loaded. Replace the examples with your own details. They stay private on this device.`)
    },
    [applyPreset, go],
  )
  const actions: GuideActions = useMemo(
    () => ({ go, usePreset, newDoc: () => (newDoc('invoice'), go('/')) }),
    [go, usePreset, newDoc],
  )

  // Always have something to edit on first visit.
  useEffect(() => {
    if (!useStore.getState().docs.length) newDoc('invoice')
  }, [docs.length, newDoc])

  const create = (t: DocType) => {
    newDoc(t)
    go('/')
  }

  const nav: { id: View; href: string; label: string; icon: typeof FileText }[] = [
    { id: 'editor', href: paths.editor, label: 'Editor', icon: Pencil },
    { id: 'templates', href: paths.templates, label: 'Templates', icon: LayoutTemplate },
    { id: 'documents', href: paths.documents, label: 'Documents', icon: FileText },
    { id: 'library', href: paths.library, label: 'Clients & items', icon: Users },
    { id: 'guides', href: paths.guides, label: 'Guides', icon: BookOpen },
    { id: 'settings', href: paths.settings, label: 'Settings', icon: Cog },
  ]
  const active = (id: View) => view === id || (id === 'templates' && view === 'template')

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/80 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/80">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="InvoiceAlley home">
            <img src="/favicon.svg" alt="" width={32} height={32} className="h-8 w-8" />
            <span className="text-lg font-bold tracking-tight text-stone-900 dark:text-white">
              Invoice<span className="text-brand-700 dark:text-brand-500">Alley</span>
            </span>
          </Link>
          <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main">
            {nav.map((n) => (
              <Link
                key={n.id}
                href={n.href}
                aria-current={active(n.id) ? 'page' : undefined}
                className={`btn px-3 py-1.5 ${
                  active(n.id)
                    ? 'bg-stone-100 text-stone-900 dark:bg-stone-800 dark:text-white'
                    : 'text-stone-500 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            {install && (
              <button className="btn-outline hidden px-3 sm:inline-flex" onClick={install} title="Install InvoiceAlley as an app. It works offline.">
                <MonitorDown size={16} /> Install app
              </button>
            )}
            <button
              className="btn-outline px-2.5 sm:px-3"
              onClick={toggleDark}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
              <span className="hidden sm:inline">{dark ? 'Light' : 'Dark'}</span>
            </button>
            <Menu
              button={(toggle) => (
                <button className="btn-primary" onClick={toggle} aria-label="Create new document">
                  <Plus size={16} /> <span className="hidden sm:inline">New</span> <ChevronDown size={14} className="opacity-70" />
                </button>
              )}
            >
              {(close) =>
                DOC_TYPES.map((d) => (
                  <MenuItem key={d.id} onClick={() => (create(d.id), close())}>
                    <FileText size={16} className="text-stone-400" /> New {d.label.toLowerCase()}
                  </MenuItem>
                ))
              }
            </Menu>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-stone-100 px-3 py-1.5 lg:hidden dark:border-stone-800" aria-label="Main">
          {nav.map((n) => (
            <Link
              key={n.id}
              href={n.href}
              className={`btn shrink-0 px-3 py-1.5 text-xs ${
                active(n.id) ? 'bg-stone-100 text-stone-900 dark:bg-stone-800 dark:text-white' : 'text-stone-500'
              }`}
            >
              <n.icon size={14} /> {n.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        {view === 'editor' && (
          <>
            <Welcome />
            {doc ? <EditorView doc={doc} /> : <div className="min-h-[70vh]" />}
            <HomeContent />
          </>
        )}
        {view === 'templates' && <Templates onUse={usePreset} />}
        {view === 'template' && <TemplateDetail id={route.slug ?? ''} onUse={usePreset} />}
        {view === 'documents' && <Documents onOpen={(id) => (open(id), go('/'))} />}
        {view === 'library' && <Library />}
        {view === 'guides' && <Guides slug={route.slug} actions={actions} />}
        {view === 'settings' && <Settings />}
        {(view === 'privacy' || view === 'terms' || view === 'contact') && <Legal page={view} />}
        {view === 'notfound' && <NotFound />}
      </main>

      <footer className="border-t border-stone-200/70 py-8 text-center text-xs text-stone-500 dark:border-stone-800">
        <nav className="mb-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm" aria-label="Footer">
          <Link className="hover:text-stone-900 dark:hover:text-white" href={paths.templates}>Invoice templates</Link>
          <Link className="hover:text-stone-900 dark:hover:text-white" href={paths.guides}>Guides</Link>
          <Link className="hover:text-stone-900 dark:hover:text-white" href={paths.guide('faq')}>FAQ</Link>
          <Link className="hover:text-stone-900 dark:hover:text-white" href={paths.privacy}>Privacy Policy</Link>
          <Link className="hover:text-stone-900 dark:hover:text-white" href={paths.terms}>Terms of Use</Link>
          <Link className="hover:text-stone-900 dark:hover:text-white" href={paths.contact}>Contact</Link>
        </nav>
        InvoiceAlley is free forever · No sign-up · No watermark · Your data never leaves your browser
      </footer>

      {isBrowser && doc && createPortal(<div id="print-area"><DocumentPage doc={doc} /></div>, document.body)}
      <Toaster />
    </div>
  )
}

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <div className="text-6xl font-bold text-brand-700">404</div>
      <h1 className="mt-4 text-2xl font-bold text-stone-900 dark:text-white">This page doesn't exist</h1>
      <p className="mt-2 text-stone-500">The link may be old or mistyped. Here are some places to go instead:</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn-primary">Create an invoice</Link>
        <Link href={paths.templates} className="btn-outline">Browse templates</Link>
        <Link href={paths.guides} className="btn-outline">Read the guides</Link>
      </div>
    </div>
  )
}

function Welcome() {
  const { welcomeDismissed, dismissWelcome } = useStore()
  if (welcomeDismissed) return null
  return (
    <div className="relative mx-auto max-w-[1600px] px-4 pt-6 sm:px-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-800 to-stone-900 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <button
          className="absolute right-3 top-3 cursor-pointer rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
          onClick={dismissWelcome}
          aria-label="Close welcome message"
        >
          <X size={18} />
        </button>
        <div className="relative max-w-3xl">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
            <Sparkles size={14} /> 100% free · No sign-up · No watermark
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Free invoice generator: beautiful invoices in minutes.</h1>
          <p className="mt-2 text-white/80">
            Create invoices, quotes, estimates, receipts and more in 16 languages, with your logo and signature. Everything stays private on your
            device. Start typing below, or pick a template made for your work.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={paths.templates} className="btn bg-white text-brand-800 shadow-sm hover:bg-brand-50">
              <LayoutTemplate size={16} /> Browse {PRESETS.length} templates
            </Link>
            <Link href={paths.guide('getting-started')} className="btn bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20">
              <BookOpen size={16} /> How it works
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Subject and message for emailing a document to the client. */
function emailMessage(doc: Doc) {
  const label = docLabel(doc.type)
  const t = totals(doc)
  const m = (n: number) => money(n, doc.currency, doc.locale)
  const d = (iso: string) => fmtDate(iso, doc.locale)
  const what = `${label.toLowerCase()} ${doc.number}`.trim()
  const subject = `${label} ${doc.number}${doc.from.name ? ` from ${doc.from.name}` : ''}`.trim()
  let detail = ''
  if (doc.type === 'invoice') detail = ` for ${m(t.due)}${doc.dueDate ? `, due ${d(doc.dueDate)}` : ''}`
  else if (doc.type === 'quote' || doc.type === 'estimate' || doc.type === 'proforma')
    detail = ` for ${m(t.total)}${doc.dueDate ? `, valid until ${d(doc.dueDate)}` : ''}`
  else if (doc.type === 'receipt') detail = ` for your payment of ${m(t.total)}`
  else if (doc.type === 'po') detail = doc.dueDate ? ` with delivery requested by ${d(doc.dueDate)}` : ''
  else detail = ` for ${m(t.total)}`
  const lines = [
    `Hi${doc.to.name ? ' ' + doc.to.name : ''},`,
    '',
    `Please find attached ${what}${detail}.`,
  ]
  if (t.deposit > 0) lines.push(`A deposit of ${m(t.deposit)} (${t.depositPct}%) is required to get started.`)
  if (doc.paymentLink.trim() && doc.type !== 'receipt' && doc.type !== 'credit' && doc.type !== 'po')
    lines.push('', `You can pay online here: ${normalizeUrl(doc.paymentLink)}`)
  lines.push('', doc.type === 'receipt' ? 'Thank you for your business!' : 'Please let me know if you have any questions.', '', 'Thank you,', doc.from.name || '')
  return { subject, body: lines.join('\n').trim() }
}

function EditorView({ doc }: { doc: Doc }) {
  const [busy, setBusy] = useState(false)
  const [mobilePreview, setMobilePreview] = useState(false)
  const [busyEmail, setBusyEmail] = useState(false)
  const setStatus = useStore((s) => s.setStatus)
  const makePdf = async () => {
    const name = `${doc.number || docLabel(doc.type)}${doc.to.name ? ' - ' + doc.to.name : ''}`
    await downloadPdf(name, { title: `${docLabel(doc.type)} ${doc.number}`, author: doc.from.name, subject: doc.to.name ? `${docLabel(doc.type)} for ${doc.to.name}` : '' })
  }
  const pdf = async () => {
    setBusy(true)
    try {
      await makePdf()
      toast('PDF downloaded')
    } catch (e) {
      console.error(e)
      toast('Could not create the PDF. Try Print → Save as PDF instead.')
    } finally {
      setBusy(false)
    }
  }
  // Downloads the PDF, then opens the visitor's email app with a ready-written message to attach it to.
  const email = async () => {
    setBusyEmail(true)
    try {
      await makePdf()
    } catch (e) {
      console.error(e)
      toast('Could not create the PDF. Try Print → Save as PDF instead.')
      setBusyEmail(false)
      return
    }
    setBusyEmail(false)
    const { subject, body } = emailMessage(doc)
    window.location.href = `mailto:${encodeURIComponent(doc.to.email.trim())}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    if (doc.status === 'draft' && doc.type !== 'receipt') setStatus(doc.id, 'sent')
    toast('PDF downloaded. Attach it to the email that just opened.')
  }
  const actions = (
    <div className="flex items-center gap-2">
      <button className="btn-outline" onClick={() => window.print()} title="Print or save as PDF">
        <Printer size={16} /> <span className="hidden sm:inline">Print</span>
      </button>
      <button className="btn-outline" onClick={email} disabled={busyEmail} title="Download the PDF and write an email to your client">
        {busyEmail ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />} <span className="hidden sm:inline">Email</span>
      </button>
      <button className="btn-primary" onClick={pdf} disabled={busy}>
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} Download PDF
      </button>
    </div>
  )
  return (
    <>
    <div className="mx-auto grid max-w-[1600px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className={mobilePreview ? 'hidden lg:block' : ''}>
        <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
          <h2 className="text-lg font-semibold text-stone-900 dark:text-white">{docLabel(doc.type)} {doc.number}</h2>
          <button className="btn-outline" onClick={() => setMobilePreview(true)}>
            <Eye size={16} /> Preview
          </button>
        </div>
        <Editor doc={doc} />
      </div>
      <div className={`${mobilePreview ? '' : 'hidden'} lg:block`}>
        <div className="lg:sticky lg:top-22">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <button className="btn-ghost lg:hidden" onClick={() => setMobilePreview(false)}>
              <Pencil size={16} /> Edit
            </button>
            <div className="hidden text-sm text-stone-500 lg:block">
              <span className="font-medium text-stone-800 dark:text-stone-200">Live preview</span>
              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-800 ring-1 ring-brand-500/30 dark:bg-brand-800/20 dark:text-brand-100">
                <Lock size={12} /> Saved privately on this device only
              </span>
            </div>
            {actions}
          </div>
          <ScaledPage doc={doc} />
        </div>
      </div>
    </div>
    </>
  )
}

/** Shows the A4 page scaled down to fit the available width. */
function ScaledPage({ doc }: { doc: Doc }) {
  const ref = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.7)
  const [h, setH] = useState(PAGE_H)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / PAGE_W)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const el = inner.current
    if (!el) return
    const ro = new ResizeObserver(() => setH(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} className="w-full">
      <div
        className="overflow-hidden rounded-lg shadow-[0_1px_2px_rgba(0,0,0,.06),0_12px_40px_-12px_rgba(0,0,0,.25)] ring-1 ring-stone-900/5"
        style={{ height: h * scale, width: PAGE_W * scale }}
      >
        <div ref={inner} style={{ width: PAGE_W, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
          <DocumentPage doc={doc} />
        </div>
      </div>
    </div>
  )
}
