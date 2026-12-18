export interface PdfInfo {
  title?: string
  author?: string
  subject?: string
}

// Characters the PDF's built-in fonts can encode (Windows-1252). Text outside this set
// (for example Japanese) still appears in the picture but is left out of the text layer.
const WIN1252 = /^[\x20-\x7E\u00A0-\u00FF\u20AC\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u0152\u0153\u0160\u0161\u0178\u017D\u017E]*$/
const tidy = (t: string) => t.replace(/\u2212/g, '-').replace(/\u00A0|\u202F/g, ' ')

interface Run {
  text: string
  left: number
  right: number
  top: number
  bottom: number
  sizePx: number
  bold: boolean
}

/** Finds every line of text on the page and where it sits, so it can be made selectable in the PDF. */
function collectRuns(root: HTMLElement): Run[] {
  const runs: Run[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    const parent = node.parentElement
    if (!parent || !node.data.trim()) continue
    const cs = getComputedStyle(parent)
    const sizePx = parseFloat(cs.fontSize) || 13
    const bold = parseInt(cs.fontWeight) >= 600
    const upper = cs.textTransform === 'uppercase'
    let cur: Run | null = null
    for (const m of node.data.matchAll(/\S+/g)) {
      range.setStart(node, m.index!)
      range.setEnd(node, m.index! + m[0].length)
      const r = range.getClientRects()[0]
      if (!r || !r.width) continue
      const word = upper ? m[0].toUpperCase() : m[0]
      if (cur && Math.abs(r.top - cur.top) < sizePx * 0.5) {
        cur.text += ' ' + word
        cur.right = r.right
        cur.bottom = Math.max(cur.bottom, r.bottom)
      } else {
        if (cur) runs.push(cur)
        cur = { text: word, left: r.left, right: r.right, top: r.top, bottom: r.bottom, sizePx, bold }
      }
    }
    if (cur) runs.push(cur)
  }
  return runs
}

/** Renders the hidden full-size page to an A4 PDF (with selectable text) and downloads it. */
export async function downloadPdf(filename: string, info: PdfInfo = {}) {
  const el = document.querySelector<HTMLElement>('#print-area > div')
  if (!el) return
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([import('jspdf'), import('html2canvas-pro')])
  await document.fonts?.ready
  const canvas = await html2canvas(el, { scale: 2.5, backgroundColor: '#ffffff', useCORS: true, logging: false })
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  pdf.setProperties({ title: info.title ?? filename, author: info.author ?? '', subject: info.subject ?? '', creator: 'InvoiceAlley' })
  const pageW = 210
  const pageH = 297
  const pxPerPage = Math.floor((canvas.width * pageH) / pageW)
  const pages = Math.max(1, Math.ceil((canvas.height - 4) / pxPerPage))
  for (let p = 0; p < pages; p++) {
    const slice = document.createElement('canvas')
    slice.width = canvas.width
    slice.height = Math.min(pxPerPage, canvas.height - p * pxPerPage)
    const ctx = slice.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, slice.width, slice.height)
    ctx.drawImage(canvas, 0, -p * pxPerPage)
    if (p > 0) pdf.addPage()
    pdf.addImage(slice.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pageW, (slice.height * pageW) / slice.width)
  }

  // Invisible text layer on top of the picture: lets people select, copy and search the text.
  try {
    const box = el.getBoundingClientRect()
    const k = pageW / box.width // mm per CSS pixel
    const pagePx = (box.width * pageH) / pageW
    for (const r of collectRuns(el)) {
      const text = tidy(r.text)
      if (!WIN1252.test(text)) continue
      const top = r.top - box.top
      const page = Math.min(pages - 1, Math.floor(top / pagePx))
      pdf.setPage(page + 1)
      pdf.setFont('helvetica', r.bold ? 'bold' : 'normal')
      pdf.setFontSize((r.sizePx * k) / 0.3528)
      const natural = pdf.getTextWidth(text)
      const target = (r.right - r.left) * k
      const charSpace = text.length > 1 ? (target - natural) / (text.length - 1) : 0
      const baseline = (r.bottom - box.top - page * pagePx) * k - r.sizePx * k * 0.22
      pdf.text(text, (r.left - box.left) * k, baseline, { renderingMode: 'invisible', charSpace })
    }
    // Make links (such as a payment link) clickable in the PDF.
    for (const a of el.querySelectorAll<HTMLAnchorElement>('a[href]')) {
      const r = a.getBoundingClientRect()
      const top = r.top - box.top
      const page = Math.min(pages - 1, Math.floor(top / pagePx))
      pdf.setPage(page + 1)
      pdf.link((r.left - box.left) * k, (top - page * pagePx) * k, r.width * k, r.height * k, { url: a.href })
    }
  } catch (e) {
    console.warn('Text layer skipped', e)
  }
  pdf.save(filename.replace(/[^\w.-]+/g, '_') + '.pdf')
}

/** Reads an image file and shrinks it so it stays small in browser storage. */
export function readLogo(file: File, max = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error)
    reader.onload = () => {
      const src = String(reader.result)
      if (file.type === 'image/svg+xml') return resolve(src)
      const img = new Image()
      img.onerror = () => reject(new Error('Could not read image'))
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = Math.round(img.width * s)
        c.height = Math.round(img.height * s)
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
        resolve(c.toDataURL('image/png'))
      }
      img.src = src
    }
    reader.readAsDataURL(file)
  })
}

export function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
