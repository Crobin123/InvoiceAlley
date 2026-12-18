import { useMemo } from 'react'
import QRCode from 'qrcode'

/** A crisp QR code drawn as vector shapes, so it scans reliably from screens and printed PDFs. */
export default function QrCode({ value, size = 92, color = '#1c1917' }: { value: string; size?: number; color?: string }) {
  const path = useMemo(() => {
    try {
      const { modules } = QRCode.create(value, { errorCorrectionLevel: 'M' })
      const n = modules.size
      let d = ''
      for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++) if (modules.get(r, c)) d += `M${c + 4} ${r + 4}h1v1h-1z`
      return { d, n: n + 8 }
    } catch {
      return null
    }
  }, [value])
  if (!path) return null
  return (
    <svg width={size} height={size} viewBox={`0 0 ${path.n} ${path.n}`} shapeRendering="crispEdges" role="img" aria-label="Payment QR code">
      <rect width={path.n} height={path.n} fill="#ffffff" rx="2" />
      <path d={path.d} fill={color} />
    </svg>
  )
}
