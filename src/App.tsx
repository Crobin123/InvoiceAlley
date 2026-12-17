import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Download, Eye, FileText, Loader2, Moon, Pencil, Plus, Printer, Settings as Cog, Sun, Users } from 'lucide-react'
import { useStore } from './store'
import { DOC_TYPES, docLabel } from './lib/format'
import { downloadPdf } from './lib/pdf'
import DocumentPage, { PAGE_H, PAGE_W } from './components/DocumentPage'
import Editor from './components/Editor'
import Documents from './components/Documents'
import Library from './components/Library'
import Settings from './components/Settings'
import { Menu, MenuItem, Toaster, toast } from './components/ui'
import type { Doc, DocType } from './types'

type View = 'editor' | 'documents' | 'library' | 'settings'

export default function App() {
  const { docs, currentId, newDoc, open, dark, toggleDark } = useStore()
  const [view, setView] = useState<View>('editor')
  const doc = docs.find((d) => d.id === currentId) ?? docs[0]

  // Always have something to edit on first visit.
  useEffect(() => {
    if (!useStore.getState().docs.length) newDoc('invoice')
  }, [docs.length, newDoc])

  const create = (t: DocType) => {
    newDoc(t)
    setView('editor')
  }

  const nav: { id: View; label: string; icon: typeof FileText }[] = [
    { id: 'editor', label: 'Editor', icon: Pencil },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'library', label: 'Clients & items', icon: Users },
    { id: 'settings', label: 'Settings', icon: Cog },
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/80 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/80">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 sm:px-6">
          <button className="flex cursor-pointer items-center gap-2.5" onClick={() => setView('editor')}>
            <img src="./favicon.svg" alt="" className="h-8 w-8" />
            <span className="text-lg font-bold tracking-tight text-stone-900 dark:text-white">Invoice<span className="text-brand-700 dark:text-brand-500">Alley</span></span>
          </button>
          <nav className="ml-4 hidden items-center gap-1 md:flex">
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
            <button className="btn-icon btn-ghost" onClick={toggleDark} aria-label="Toggle dark mode" title="Toggle dark mode">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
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
        <nav className="flex gap-1 overflow-x-auto border-t border-stone-100 px-3 py-1.5 md:hidden dark:border-stone-800">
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
        {view === 'editor' && doc && <EditorView doc={doc} />}
        {view === 'documents' && <Documents onOpen={(id) => (open(id), setView('editor'))} />}
        {view === 'library' && <Library />}
        {view === 'settings' && <Settings />}
      </main>

      <footer className="border-t border-stone-200/70 py-6 text-center text-xs text-stone-500 dark:border-stone-800">
        InvoiceAlley is free forever · No sign-up · No watermark · Your data never leaves your browser
      </footer>

      {doc && createPortal(<div id="print-area"><DocumentPage doc={doc} /></div>, document.body)}
      <Toaster />
    </div>
  )
}

function EditorView({ doc }: { doc: Doc }) {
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
    <div className="mx-auto grid max-w-[1600px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className={mobilePreview ? 'hidden lg:block' : ''}>
        <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
          <h1 className="text-lg font-semibold text-stone-900 dark:text-white">{docLabel(doc.type)} {doc.number}</h1>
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
              <span className="font-medium text-stone-800 dark:text-stone-200">Live preview</span> · saved automatically
            </div>
            {actions}
          </div>
          <ScaledPage doc={doc} />
        </div>
      </div>
    </div>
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
