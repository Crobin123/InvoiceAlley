import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  BookOpen, ChevronDown, Download, Eye, FileText, LayoutTemplate, Loader2, Moon, Pencil, Plus, Printer,
  Lock, Settings as Cog, Sparkles, Sun, Users, X,
} from 'lucide-react'
import { useStore } from './store'
import { DOC_TYPES, docLabel } from './lib/format'
import { downloadPdf } from './lib/pdf'
import DocumentPage, { PAGE_H, PAGE_W } from './components/DocumentPage'
import Editor from './components/Editor'
import Documents from './components/Documents'
import Library from './components/Library'
import Settings from './components/Settings'
import Templates from './components/Templates'
import Guides, { type GuideActions } from './components/Guides'
import { PRESETS, type Preset } from './lib/presets'
import { Menu, MenuItem, Toaster, toast } from './components/ui'
import type { Doc, DocType } from './types'

type View = 'editor' | 'templates' | 'documents' | 'library' | 'guides' | 'settings'
const VIEWS: View[] = ['editor', 'templates', 'documents', 'library', 'guides', 'settings']

/** Reads "#/guides/some-article" style addresses so pages can be linked and bookmarked. */
function parseHash(): { view: View; slug?: string } {
  const [v, slug] = window.location.hash.replace(/^#\/?/, '').split('/')
  return { view: (VIEWS as string[]).includes(v) ? (v as View) : 'editor', slug }
}

export default function App() {
  const { docs, currentId, newDoc, open, dark, toggleDark, applyPreset } = useStore()
  const [route, setRoute] = useState(parseHash)
  const view = route.view
  const doc = docs.find((d) => d.id === currentId) ?? docs[0]

  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = useCallback((r: string) => {
    const target = r === 'editor' ? '' : `#/${r}`
    if (target && window.location.hash !== target) {
      window.location.hash = target // triggers the hashchange listener
      return
    }
    if (!target && window.location.hash) history.pushState(null, '', window.location.pathname + window.location.search)
    setRoute(parseHash())
    window.scrollTo({ top: 0 })
  }, [])
  // Back/forward after clearing the hash with pushState fires popstate, not hashchange.
  useEffect(() => {
    const onPop = () => setRoute(parseHash())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const setView = (v: View) => go(v)

  const usePreset = useCallback(
    (p: Preset) => {
      applyPreset(p)
      go('editor')
      toast(`${p.name} loaded. Replace the examples with your own details. They stay private on this device.`)
    },
    [applyPreset, go],
  )
  const actions: GuideActions = useMemo(
    () => ({ go, usePreset, newDoc: () => (newDoc('invoice'), go('editor')) }),
    [go, usePreset, newDoc],
  )

  // Always have something to edit on first visit.
  useEffect(() => {
    if (!useStore.getState().docs.length) newDoc('invoice')
  }, [docs.length, newDoc])

  const create = (t: DocType) => {
    newDoc(t)
    go('editor')
  }

  const nav: { id: View; label: string; icon: typeof FileText }[] = [
    { id: 'editor', label: 'Editor', icon: Pencil },
    { id: 'templates', label: 'Templates', icon: LayoutTemplate },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'library', label: 'Clients & items', icon: Users },
    { id: 'guides', label: 'Guides', icon: BookOpen },
    { id: 'settings', label: 'Settings', icon: Cog },
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/80 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/80">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 sm:px-6">
          <button className="flex cursor-pointer items-center gap-2.5" onClick={() => setView('editor')}>
            <img src="./favicon.svg" alt="" className="h-8 w-8" />
            <span className="text-lg font-bold tracking-tight text-stone-900 dark:text-white">
              Invoice<span className="text-brand-700 dark:text-brand-500">Alley</span>
            </span>
          </button>
          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {nav.map((n) => (
              <button
                key={n.id}
                onClick={() => setView(n.id)}
                className={`btn px-3 py-1.5 ${
                  view === n.id
                    ? 'bg-stone-100 text-stone-900 dark:bg-stone-800 dark:text-white'
                    : 'text-stone-500 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                {n.label}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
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
                <button className="btn-primary" onClick={toggle}>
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
        <nav className="flex gap-1 overflow-x-auto border-t border-stone-100 px-3 py-1.5 lg:hidden dark:border-stone-800">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => setView(n.id)}
              className={`btn shrink-0 px-3 py-1.5 text-xs ${
                view === n.id ? 'bg-stone-100 text-stone-900 dark:bg-stone-800 dark:text-white' : 'text-stone-500'
              }`}
            >
              <n.icon size={14} /> {n.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        {view === 'editor' && doc && <EditorView doc={doc} go={go} />}
        {view === 'templates' && <Templates onUse={usePreset} onGuide={() => go('guides/templates')} />}
        {view === 'documents' && <Documents onOpen={(id) => (open(id), go('editor'))} />}
        {view === 'library' && <Library />}
        {view === 'guides' && <Guides slug={route.slug} actions={actions} />}
        {view === 'settings' && <Settings />}
      </main>

      <footer className="border-t border-stone-200/70 py-8 text-center text-xs text-stone-500 dark:border-stone-800">
        <div className="mb-2 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm">
          <button className="cursor-pointer hover:text-stone-900 dark:hover:text-white" onClick={() => go('templates')}>Templates</button>
          <button className="cursor-pointer hover:text-stone-900 dark:hover:text-white" onClick={() => go('guides')}>Guides</button>
          <button className="cursor-pointer hover:text-stone-900 dark:hover:text-white" onClick={() => go('guides/faq')}>FAQ</button>
          <button className="cursor-pointer hover:text-stone-900 dark:hover:text-white" onClick={() => go('guides/privacy-backups')}>Privacy</button>
        </div>
        InvoiceAlley is free forever · No sign-up · No watermark · Your data never leaves your browser
      </footer>

      {doc && createPortal(<div id="print-area"><DocumentPage doc={doc} /></div>, document.body)}
      <Toaster />
    </div>
  )
}

function Welcome({ go }: { go: (r: string) => void }) {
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
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Beautiful invoices in minutes, free forever.</h1>
          <p className="mt-2 text-white/80">
            Create invoices, quotes, estimates, receipts and more in 12 languages, with your logo and signature. Everything stays private on your
            device. Start typing below, or pick a template made for your work.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button className="btn bg-white text-brand-800 shadow-sm hover:bg-brand-50" onClick={() => go('templates')}>
              <LayoutTemplate size={16} /> Browse {PRESETS.length} templates
            </button>
            <button className="btn bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20" onClick={() => go('guides/getting-started')}>
              <BookOpen size={16} /> How it works
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function EditorView({ doc, go }: { doc: Doc; go: (r: string) => void }) {
  const [busy, setBusy] = useState(false)
  const [mobilePreview, setMobilePreview] = useState(false)
  const pdf = async () => {
    setBusy(true)
    try {
      await downloadPdf(`${doc.number || docLabel(doc.type)}${doc.to.name ? ' - ' + doc.to.name : ''}`)
      toast('PDF downloaded')
    } catch (e) {
      console.error(e)
      toast('Could not create the PDF. Try Print → Save as PDF instead.')
    } finally {
      setBusy(false)
    }
  }
  const actions = (
    <div className="flex items-center gap-2">
      <button className="btn-outline" onClick={() => window.print()} title="Print or save as PDF">
        <Printer size={16} /> <span className="hidden sm:inline">Print</span>
      </button>
      <button className="btn-primary" onClick={pdf} disabled={busy}>
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} Download PDF
      </button>
    </div>
  )
  return (
    <>
    <Welcome go={go} />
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
