/** Renders the hidden full-size page to an A4 PDF and downloads it. */
export async function downloadPdf(filename: string) {
  const el = document.querySelector<HTMLElement>('#print-area > div')
  if (!el) return
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([import('jspdf'), import('html2canvas-pro')])
  await document.fonts?.ready
  const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false })
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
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
    pdf.addImage(slice.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, pageW, (slice.height * pageW) / slice.width)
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
