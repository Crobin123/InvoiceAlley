import { memo } from 'react'
import type { Doc } from '../types'
import DocumentPage, { PAGE_H, PAGE_W } from './DocumentPage'

/** A small, non-interactive picture of a document page. */
export default memo(function Thumb({ doc, width }: { doc: Doc; width: number }) {
  const scale = width / PAGE_W
  return (
    <div
      className="pointer-events-none overflow-hidden rounded-md text-left bg-white shadow-sm ring-1 ring-stone-900/5 select-none"
      style={{ width, height: PAGE_H * scale }}
      aria-hidden
    >
      <div style={{ width: PAGE_W, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
        <DocumentPage doc={doc} />
      </div>
    </div>
  )
})
