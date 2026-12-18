import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { ShieldCheck } from 'lucide-react'

export function Field({ label, children, className = '', hint }: { label: string; children: ReactNode; className?: string; hint?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone-400">{hint}</span>}
    </label>
  )
}

/** Number input that lets people type freely ("0.", "-", "") without losing their keystrokes. */
export function NumberInput({
  value,
  onChange,
  className = '',
  ...rest
}: { value: number; onChange: (n: number) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const [text, setText] = useState(String(value ?? 0))
  useEffect(() => {
    if ((parseFloat(text) || 0) !== value) setText(String(value ?? 0))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  return (
    <input
      {...rest}
      inputMode="decimal"
      className={`input tabular-nums ${className}`}
      value={text}
      onChange={(e) => {
        const v = e.target.value.replace(',', '.')
        if (!/^-?\d*\.?\d*$/.test(v)) return
        setText(v)
        onChange(parseFloat(v) || 0)
      }}
      onBlur={() => setText(String(parseFloat(text) || 0))}
    />
  )
}

export function Section({
  title,
  icon,
  children,
  right,
}: {
  title: string
  icon?: ReactNode
  children: ReactNode
  right?: ReactNode
}) {
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-stone-900 dark:text-white">
          {icon ? <span className="text-brand-600">{icon}</span> : null}
          {title}
        </h2>
        {right}
      </div>
      {children}
    </section>
  )
}

/** Small dropdown menu that closes when clicking elsewhere. */
export function Menu({ button, children }: { button: (open: () => void) => ReactNode; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open])
  return (
    <div className="relative" ref={ref}>
      {button(() => setOpen((o) => !o))}
      {open && (
        <div className="absolute right-0 z-30 mt-2 min-w-52 overflow-hidden rounded-xl border border-stone-200 bg-white p-1 shadow-xl dark:border-stone-700 dark:bg-stone-900">
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  )
}

export function MenuItem({ onClick, children, danger }: { onClick: () => void; children: ReactNode; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-stone-100 dark:hover:bg-stone-800 ${
        danger ? 'text-red-600' : 'text-stone-700 dark:text-stone-200'
      }`}
    >
      {children}
    </button>
  )
}

const statusStyles: Record<string, string> = {
  draft: 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300',
  sent: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  partial: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  overdue: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
}
export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[status]}`}>
      {label ?? (status === 'partial' ? 'partly paid' : status)}
    </span>
  )
}

/** Brief toast message shown at the bottom of the screen. */
let pushToast: ((msg: string) => void) | null = null
export const toast = (msg: string) => pushToast?.(msg)
export function Toaster() {
  const [msg, setMsg] = useState<string | null>(null)
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    pushToast = (m) => {
      setMsg(m)
      clearTimeout(t)
      t = setTimeout(() => setMsg(null), 3800)
    }
    return () => {
      pushToast = null
    }
  }, [])
  if (!msg) return null
  return (
    <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4 print:hidden">
      <div className="rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white shadow-2xl dark:bg-white dark:text-stone-900">
        {msg}
      </div>
    </div>
  )
}

/** Highlighted reassurance that nothing typed is stored in templates or sent anywhere. */
export function PrivacyNotice({ compact }: { compact?: boolean }) {
  return (
    <div
      className={`flex gap-3 rounded-2xl border-2 border-brand-500/40 bg-brand-50 text-brand-800 dark:border-brand-500/30 dark:bg-brand-800/15 dark:text-brand-100 ${
        compact ? 'p-3 text-sm' : 'p-4 sm:p-5'
      }`}
      role="note"
    >
      <ShieldCheck size={compact ? 18 : 22} className="mt-0.5 shrink-0 text-brand-700 dark:text-brand-500" />
      <div className="leading-relaxed">
        <div className="font-semibold text-brand-800 dark:text-white">Your information is never saved to a template.</div>
        <div className={compact ? 'mt-0.5' : 'mt-1'}>
          Templates are only starting points. Using one makes a <b>private copy</b> for you. Anything you type, like your name,
          address, phone number, prices or signature, is stored <b>only in this browser on your device</b>. It is never sent to us,
          never shared, and never changes the template for anyone else.
        </div>
      </div>
    </div>
  )
}
