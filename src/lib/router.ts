import { useSyncExternalStore } from 'react'

/**
 * Tiny path-based router. Real addresses (/guides/faq/) let search engines
 * find and index every page, unlike the old "#/" addresses.
 */
export type View =
  | 'editor' | 'templates' | 'template' | 'documents' | 'library' | 'guides' | 'settings' | 'privacy' | 'terms' | 'contact' | 'notfound'

export interface Route {
  view: View
  slug?: string
}

export const paths = {
  editor: '/',
  templates: '/templates/',
  template: (id: string) => `/templates/${id}/`,
  guides: '/guides/',
  guide: (slug: string) => `/guides/${slug}/`,
  documents: '/documents/',
  library: '/clients/',
  settings: '/settings/',
  privacy: '/privacy/',
  terms: '/terms/',
  contact: '/contact/',
}

let serverPath = '/'
/** Used while pre-rendering pages at build time. */
export const setServerPath = (p: string) => {
  serverPath = p
}

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', emit)
  // An old "#/..." link clicked while the site is already open.
  window.addEventListener('hashchange', () => {
    upgradeHashLink()
    emit()
  })
}

const currentPath = () => (typeof window === 'undefined' ? serverPath : window.location.pathname)

export function usePath() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    currentPath,
    () => serverPath,
  )
}

export function navigate(path: string) {
  if (typeof window === 'undefined') return
  if (path !== window.location.pathname) window.history.pushState(null, '', path)
  emit()
  window.scrollTo({ top: 0 })
}

export function parsePath(pathname: string): Route {
  const parts = pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean)
  const [a, b] = parts
  if (!a) return { view: 'editor' }
  switch (a) {
    case 'templates':
      return b ? { view: 'template', slug: b } : { view: 'templates' }
    case 'guides':
      return { view: 'guides', slug: b }
    case 'documents':
      return { view: 'documents' }
    case 'clients':
      return { view: 'library' }
    case 'settings':
      return { view: 'settings' }
    case 'privacy':
      return { view: 'privacy' }
    case 'terms':
      return { view: 'terms' }
    case 'contact':
      return { view: 'contact' }
    case 'index.html':
      return { view: 'editor' }
    default:
      return { view: 'notfound' }
  }
}

/** Converts old "#/guides/faq" links (shared before the switch) to the new addresses. */
export function upgradeHashLink() {
  if (typeof window === 'undefined') return
  const m = window.location.hash.match(/^#\/(.*)$/)
  if (!m) return
  const [v, slug] = m[1].split('/')
  const map: Record<string, string> = {
    templates: paths.templates, documents: paths.documents, library: paths.library,
    settings: paths.settings, guides: paths.guides, editor: paths.editor,
  }
  const target = v === 'guides' && slug ? paths.guide(slug) : map[v] ?? '/'
  window.history.replaceState(null, '', target)
}
