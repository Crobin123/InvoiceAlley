import type { Route } from './router'
import { paths } from './router'
import { PRESETS, type Preset } from './presets'
import { docLabel } from './format'
import { ARTICLES, FAQ } from '../components/Guides'

export const SITE = 'https://invoicealley.com'
const BRAND = 'InvoiceAlley'

export interface PageMeta {
  title: string
  description: string
  path: string
  noindex?: boolean
  jsonLd: object[]
}

const titleCase = (s: string) => s.replace(/(^|[\s(/-])([a-z])/g, (_, a, b) => a + b.toUpperCase())

/** "Hourly consulting" → "Free Hourly Consulting Invoice Template". */
export function presetHeading(p: Preset) {
  const name = titleCase(p.name.replace(/\s*\/\s*/g, ' / '))
  const hasDocWord = /invoice|quote|estimate|receipt|order|note/i.test(p.name)
  return `Free ${name}${hasDocWord ? '' : ' Invoice'} Template`
}

const crumbs = (items: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
})

export function pageMeta(route: Route): PageMeta {
  switch (route.view) {
    case 'editor':
      return {
        title: 'Free Invoice Generator: Create PDF Invoices Online | InvoiceAlley',
        description:
          'Create professional invoices, quotes, estimates and receipts for free. 20 templates, 16 languages, signatures and instant PDF download. No sign-up, no watermark.',
        path: '/',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: BRAND,
            url: SITE + '/',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Any (web browser)',
            browserRequirements: 'Requires JavaScript',
            description: 'Free online invoice generator with templates, signatures and PDF download. No account needed.',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            featureList: [
              'Invoices, quotes, estimates, proforma invoices, receipts, credit notes and purchase orders',
              '20 industry templates and 5 designs',
              'Documents in 16 languages and 39 currencies',
              'Draw, type or upload a signature',
              'PDF download with no watermark',
              'Works offline; data stays on your device',
            ],
          },
          { '@context': 'https://schema.org', '@type': 'WebSite', name: BRAND, url: SITE + '/' },
        ],
      }
    case 'templates':
      return {
        title: `Free Invoice Templates for Every Business (${PRESETS.length}+) | ${BRAND}`,
        description:
          'Free invoice templates for freelancers, contractors, photographers, cleaners, landlords and more. Customize online and download a PDF in minutes.',
        path: paths.templates,
        jsonLd: [crumbs([['Home', '/'], ['Templates', paths.templates]])],
      }
    case 'template': {
      const p = PRESETS.find((x) => x.id === route.slug)
      if (!p) return notFound(route)
      return {
        title: `${presetHeading(p)} | ${BRAND}`,
        description: `${p.summary} Best for ${lowerFirst(p.bestFor)} Customize online and download a free PDF ${docLabel(p.type).toLowerCase()}. No sign-up.`.slice(0, 300),
        path: paths.template(p.id),
        jsonLd: [crumbs([['Home', '/'], ['Templates', paths.templates], [p.name, paths.template(p.id)]])],
      }
    }
    case 'guides': {
      if (!route.slug)
        return {
          title: `Invoicing Guides and Help | ${BRAND}`,
          description: 'Short, practical guides: create your first invoice, choose a document type, add a signature, invoice in other languages, and get paid on time.',
          path: paths.guides,
          jsonLd: [crumbs([['Home', '/'], ['Guides', paths.guides]])],
        }
      const a = ARTICLES.find((x) => x.slug === route.slug)
      if (!a) return notFound(route)
      const ld: object[] = [
        crumbs([['Home', '/'], ['Guides', paths.guides], [a.title, paths.guide(a.slug)]]),
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: a.title,
          description: a.summary,
          url: SITE + paths.guide(a.slug),
          publisher: { '@type': 'Organization', name: BRAND, url: SITE + '/' },
        },
      ]
      if (a.slug === 'faq')
        ld.push({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQ.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })),
        })
      return { title: `${a.title} | ${BRAND}`, description: a.summary, path: paths.guide(a.slug), jsonLd: ld }
    }
    case 'privacy':
      return { title: `Privacy Policy | ${BRAND}`, description: 'How InvoiceAlley handles your information: everything stays in your browser, with no accounts and no tracking.', path: paths.privacy, jsonLd: [] }
    case 'terms':
      return { title: `Terms of Use | ${BRAND}`, description: 'The terms for using InvoiceAlley, the free online invoice generator.', path: paths.terms, jsonLd: [] }
    case 'contact':
      return {
        title: `Contact Us | ${BRAND}`,
        description: 'Questions, ideas or problems with InvoiceAlley, the free invoice generator? Email our support team.',
        path: paths.contact,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: 'Contact InvoiceAlley',
            url: SITE + paths.contact,
          },
        ],
      }
    case 'documents':
      return { title: `My Documents | ${BRAND}`, description: 'Your saved invoices and documents.', path: paths.documents, noindex: true, jsonLd: [] }
    case 'library':
      return { title: `Clients & Items | ${BRAND}`, description: 'Your saved clients and items.', path: paths.library, noindex: true, jsonLd: [] }
    case 'settings':
      return { title: `Settings | ${BRAND}`, description: 'Your InvoiceAlley defaults.', path: paths.settings, noindex: true, jsonLd: [] }
    default:
      return notFound(route)
  }
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

function notFound(_r: Route): PageMeta {
  return { title: `Page not found | ${BRAND}`, description: 'This page does not exist.', path: '/404', noindex: true, jsonLd: [] }
}

/** Every page that should be pre-rendered, and whether it belongs in the sitemap. */
export function allRoutes(): { path: string; sitemap: boolean; priority: string }[] {
  return [
    { path: '/', sitemap: true, priority: '1.0' },
    { path: paths.templates, sitemap: true, priority: '0.9' },
    ...PRESETS.map((p) => ({ path: paths.template(p.id), sitemap: true, priority: '0.8' })),
    { path: paths.guides, sitemap: true, priority: '0.7' },
    ...ARTICLES.map((a) => ({ path: paths.guide(a.slug), sitemap: true, priority: '0.6' })),
    { path: paths.privacy, sitemap: true, priority: '0.3' },
    { path: paths.terms, sitemap: true, priority: '0.3' },
    { path: paths.contact, sitemap: true, priority: '0.4' },
    { path: paths.documents, sitemap: false, priority: '0' },
    { path: paths.library, sitemap: false, priority: '0' },
    { path: paths.settings, sitemap: false, priority: '0' },
  ]
}
