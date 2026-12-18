import { renderToString } from 'react-dom/server'
import App from './App'
import { parsePath, setServerPath } from './lib/router'
import { allRoutes, pageMeta, SITE } from './lib/seo'

/** Renders one page to HTML at build time, for search engines and fast first paint. */
export function render(path: string) {
  setServerPath(path)
  return { html: renderToString(<App />), meta: pageMeta(parsePath(path)) }
}

export { allRoutes, SITE }
