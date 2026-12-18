import { useEffect, useRef, useState } from 'react'
import { Eraser, PenLine, Type, Upload } from 'lucide-react'
import { readLogo } from '../lib/pdf'
import { toast } from './ui'

const FONTS = [
  { id: 'Dancing Script', label: 'Flowing' },
  { id: 'Great Vibes', label: 'Elegant' },
  { id: 'Caveat', label: 'Handwritten' },
]

/** Crops transparent space around a drawing so the signature sits neatly on the page. */
function trimCanvas(src: HTMLCanvasElement): string {
  const ctx = src.getContext('2d')!
  const { width, height } = src
  const data = ctx.getImageData(0, 0, width, height).data
  let top = height, left = width, right = 0, bottom = 0
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3] > 10) {
        if (x < left) left = x
        if (x > right) right = x
        if (y < top) top = y
        if (y > bottom) bottom = y
      }
  if (right < left) return ''
  const pad = 8
  left = Math.max(0, left - pad)
  top = Math.max(0, top - pad)
  right = Math.min(width, right + pad)
  bottom = Math.min(height, bottom + pad)
  const out = document.createElement('canvas')
  out.width = right - left
  out.height = bottom - top
  out.getContext('2d')!.drawImage(src, left, top, out.width, out.height, 0, 0, out.width, out.height)
  return out.toDataURL('image/png')
}

export default function SignaturePad({ value, onChange }: { value: string; onChange: (dataUrl: string) => void }) {
  const [mode, setMode] = useState<'draw' | 'type' | 'upload'>('draw')
  const [typed, setTyped] = useState('')
  const [font, setFont] = useState(FONTS[0].id)
  const canvas = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  // Typed signatures are rendered to an image so they look identical in the PDF.
  useEffect(() => {
    if (mode !== 'type') return
    const name = typed.trim()
    if (!name) return
    let cancelled = false
    const size = 96
    ;(document.fonts?.load(`${size}px "${font}"`) ?? Promise.resolve()).then(() => {
      if (cancelled) return
      const c = document.createElement('canvas')
      c.width = 1200
      c.height = 260
      const ctx = c.getContext('2d')!
      ctx.font = `${size}px "${font}"`
      ctx.fillStyle = '#1c1917'
      ctx.textBaseline = 'middle'
      ctx.fillText(name, 20, 130, 1160)
      onChange(trimCanvas(c))
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typed, font, mode])

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * e.currentTarget.width, y: ((e.clientY - r.top) / r.height) * e.currentTarget.height }
  }

  const clear = () => {
    const c = canvas.current
    c?.getContext('2d')?.clearRect(0, 0, c.width, c.height)
    onChange('')
  }

  const tabs = [
    { id: 'draw' as const, label: 'Draw', icon: PenLine },
    { id: 'type' as const, label: 'Type', icon: Type },
    { id: 'upload' as const, label: 'Upload', icon: Upload },
  ]

  return (
    <div>
      <div className="mb-3 inline-flex gap-1 rounded-xl bg-stone-100 p-1 dark:bg-stone-800">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setMode(t.id)}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              mode === t.id ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-950 dark:text-white' : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {mode === 'draw' && (
        <div>
          <div className="relative overflow-hidden rounded-xl border-2 border-dashed border-stone-200 bg-white dark:border-stone-700">
            <canvas
              ref={canvas}
              width={900}
              height={260}
              className="block h-[130px] w-full touch-none cursor-crosshair"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                drawing.current = true
                last.current = pos(e)
              }}
              onPointerMove={(e) => {
                if (!drawing.current || !last.current) return
                const ctx = e.currentTarget.getContext('2d')!
                const p = pos(e)
                ctx.strokeStyle = '#1c1917'
                ctx.lineWidth = 4
                ctx.lineCap = 'round'
                ctx.lineJoin = 'round'
                ctx.beginPath()
                ctx.moveTo(last.current.x, last.current.y)
                ctx.lineTo(p.x, p.y)
                ctx.stroke()
                last.current = p
              }}
              onPointerUp={(e) => {
                drawing.current = false
                last.current = null
                onChange(trimCanvas(e.currentTarget))
              }}
            />
            <div className="pointer-events-none absolute inset-x-6 bottom-7 border-b border-stone-200" />
            <span className="pointer-events-none absolute bottom-2 left-6 text-[11px] text-stone-400">Sign above the line with your mouse, finger or stylus</span>
          </div>
        </div>
      )}

      {mode === 'type' && (
        <div className="space-y-3">
          <input className="input" placeholder="Type your full name" value={typed} onChange={(e) => setTyped(e.target.value)} />
          <div className="grid grid-cols-3 gap-2">
            {FONTS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFont(f.id)}
                className={`cursor-pointer truncate rounded-xl border-2 bg-white px-3 py-2 text-2xl text-stone-900 transition ${
                  font === f.id ? 'border-brand-600' : 'border-stone-200 hover:border-stone-300 dark:border-stone-700'
                }`}
                style={{ fontFamily: `"${f.id}", cursive` }}
                title={f.label}
              >
                {typed.trim() || 'Signature'}
              </button>
            ))}
          </div>
        </div>
      )}

      {mode === 'upload' && (
        <div>
          <button className="btn-outline" onClick={() => fileRef.current?.click()}>
            <Upload size={16} /> Choose a signature image
          </button>
          <p className="mt-2 text-xs text-stone-500">Tip: a photo of your signature on white paper works. PNG with a transparent background looks best.</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              try {
                onChange(await readLogo(f, 600))
              } catch {
                toast('Sorry, that image could not be read')
              }
            }}
          />
        </div>
      )}

      {value && (
        <div className="mt-3 flex items-center gap-3 rounded-xl bg-stone-50 p-3 dark:bg-stone-950">
          <div className="flex h-14 flex-1 items-center rounded-lg bg-white px-3">
            <img src={value} alt="Your signature" className="max-h-12 max-w-full object-contain" />
          </div>
          <button className="btn-ghost text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950" onClick={clear}>
            <Eraser size={16} /> Remove
          </button>
        </div>
      )}
    </div>
  )
}
