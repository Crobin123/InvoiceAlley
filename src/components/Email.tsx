import { useEffect, useState } from 'react'

const USER = 'support'
const DOMAIN = 'invoicealley.com'

/**
 * Shows the support email. The clickable address is only assembled in the visitor's
 * browser, which keeps it out of the page source that spam robots scan.
 */
export default function Email({ className = '' }: { className?: string }) {
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  if (!ready)
    return (
      <span className={className}>
        {USER} [at] {DOMAIN}
      </span>
    )
  const addr = `${USER}@${DOMAIN}`
  return (
    <a href={`mailto:${addr}`} className={className}>
      {addr}
    </a>
  )
}
