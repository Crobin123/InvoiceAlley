import { useMemo, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Lightbulb } from 'lucide-react'
import { CATEGORIES, PRESETS, type Preset } from '../lib/presets'
import { DOC_TYPES, docLabel } from '../lib/format'
import { LANGUAGES } from '../lib/i18n'
import { sampleDoc } from '../lib/sample'
import { TEMPLATES } from './Editor'
import Thumb from './Thumb'
import Link from './Link'
import { paths } from '../lib/router'
import { PrivacyNotice } from './ui'

export interface GuideActions {
  go: (route: string) => void
  usePreset: (p: Preset) => void
  newDoc: () => void
}

interface Article {
  slug: string
  title: string
  summary: string
  minutes: number
  body: (a: GuideActions) => ReactNode
}

/* ---------- small building blocks for readable articles ---------- */
const H2 = ({ children, id }: { children: ReactNode; id?: string }) => (
  <h2 id={id} className="mt-10 scroll-mt-24 text-xl font-semibold tracking-tight text-stone-900 dark:text-white">
    {children}
  </h2>
)
const H3 = ({ children }: { children: ReactNode }) => <h3 className="mt-6 font-semibold text-stone-900 dark:text-white">{children}</h3>
const P = ({ children }: { children: ReactNode }) => <p className="mt-3 leading-relaxed text-stone-600 dark:text-stone-300">{children}</p>
const UL = ({ items }: { items: ReactNode[] }) => (
  <ul className="mt-3 space-y-1.5 pl-5 text-stone-600 marker:text-brand-600 dark:text-stone-300 [list-style:disc]">
    {items.map((x, i) => (
      <li key={i} className="leading-relaxed">
        {x}
      </li>
    ))}
  </ul>
)
const Steps = ({ items }: { items: ReactNode[] }) => (
  <ol className="mt-4 space-y-3">
    {items.map((x, i) => (
      <li key={i} className="flex gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800 dark:bg-brand-800/30 dark:text-brand-100">
          {i + 1}
        </span>
        <span className="pt-0.5 leading-relaxed text-stone-600 dark:text-stone-300">{x}</span>
      </li>
    ))}
  </ol>
)
const Tip = ({ children }: { children: ReactNode }) => (
  <div className="mt-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
    <Lightbulb size={18} className="mt-0.5 shrink-0" />
    <div>{children}</div>
  </div>
)
const B = ({ children }: { children: ReactNode }) => <strong className="font-semibold text-stone-800 dark:text-stone-100">{children}</strong>
const Btn = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button className="btn-primary mt-5" onClick={onClick}>
    {children} <ArrowRight size={16} />
  </button>
)

/* ---------- the articles ---------- */
export const ARTICLES: Article[] = [
  {
    slug: 'getting-started',
    title: 'Create your first invoice in 2 minutes',
    summary: 'A quick walk-through of InvoiceAlley, from a blank page to a finished PDF.',
    minutes: 3,
    body: (a) => (
      <>
        <P>
          InvoiceAlley is a free invoice generator that runs entirely in your browser. There is no account to create, no watermark on
          your documents and no limit on how many you make. Here's the quickest path to a professional invoice.
        </P>
        <Steps
          items={[
            <>
              <B>Pick a starting point.</B> Open <B>Templates</B> and choose one made for your kind of work, or start from the blank
              invoice in the <B>Editor</B>.
            </>,
            <>
              <B>Add your business details and logo.</B> Fill in "Your business" and click <B>Save as default</B>. Every future
              document will be filled in for you.
            </>,
            <>
              <B>Add your client.</B> Type their name and address under "Bill to". Click <B>Save client</B> to reuse them next time.
            </>,
            <>
              <B>List what you're charging for.</B> Each line has a description, a quantity and a price. Totals, tax and discounts
              are calculated automatically.
            </>,
            <>
              <B>Choose a design and color,</B> add your payment details and, if you like, your signature.
            </>,
            <>
              <B>Click "Email"</B> to download the PDF and open your email app with a ready-written message, or click{' '}
              <B>Download PDF</B> or <B>Print</B>.
            </>,
          ]}
        />
        <Tip>
          Everything saves automatically as you type. You can close the tab and find your work exactly where you left it, under{' '}
          <B>Documents</B>.
        </Tip>
        <Btn onClick={() => a.go('templates')}>Browse templates</Btn>
      </>
    ),
  },
  {
    slug: 'document-types',
    title: 'Invoice, quote, estimate, proforma… which one do I need?',
    summary: 'The seven document types in InvoiceAlley and when to use each one.',
    minutes: 4,
    body: () => (
      <>
        <P>
          You can switch any document between types at the top of the editor. The title, the date labels and the totals adjust
          automatically. Here's what each one is for.
        </P>
        {DOC_TYPES.map((d) => (
          <div key={d.id}>
            <H3>{d.label}</H3>
            <P>{DOC_DETAILS[d.id]}</P>
          </div>
        ))}
        <Tip>
          A typical flow is <B>Quote → Invoice → Receipt</B>. On the Documents page, open the ••• menu on a quote and choose{' '}
          <B>Convert to invoice</B>. When it's paid, choose <B>Create receipt</B>. Nothing needs to be retyped.
        </Tip>
      </>
    ),
  },
  {
    slug: 'templates',
    title: 'Every template explained',
    summary: 'What each of the starter templates includes, who it suits, and a tip for using it well.',
    minutes: 8,
    body: (a) => (
      <>
        <P>
          Templates are ready-made starting points. Each one picks the right column headings (for example, <B>Hours × Hourly rate</B>{' '}
          for consultants or <B>Qty × Unit price</B> for products), adds example line items and fills in notes and terms that suit
          that type of business. Replace the example text and prices with your own, and you're done.
        </P>
        <P>
          When you use a template, your saved business details, logo, payment details and signature from Settings are filled in
          for you automatically.
        </P>
        <div className="mt-5">
          <PrivacyNotice />
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <a key={c} href={`#cat-${slugify(c)}`} className="rounded-full bg-white px-3 py-1 text-sm text-stone-700 ring-1 ring-stone-200 hover:ring-stone-300 dark:bg-stone-900 dark:text-stone-200 dark:ring-stone-700" onClick={(e) => { e.preventDefault(); document.getElementById(`cat-${slugify(c)}`)?.scrollIntoView({ behavior: 'smooth' }) }}>
              {c}
            </a>
          ))}
        </div>
        {CATEGORIES.map((c) => (
          <section key={c}>
            <H2 id={`cat-${slugify(c)}`}>{c}</H2>
            {PRESETS.filter((p) => p.category === c).map((p) => (
              <div key={p.id} className="card mt-4 flex flex-col gap-5 p-5 sm:flex-row">
                <div className="shrink-0 self-center sm:self-start">
                  <Thumb doc={sampleDoc(p)} width={150} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-stone-500">{docLabel(p.type)}</div>
                  <h3 className="text-lg font-semibold text-stone-900 dark:text-white">
                    <Link href={paths.template(p.id)} className="hover:text-brand-700 dark:hover:text-brand-500">{p.name}</Link>
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                    <B>Best for:</B> {p.bestFor}
                  </p>
                  <div className="mt-2 text-sm text-stone-600 dark:text-stone-300">
                    <B>Includes:</B>
                    <ul className="mt-1 space-y-0.5 pl-5 [list-style:disc] marker:text-brand-600">
                      {p.includes.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                    <B>Tip:</B> {p.tip}
                  </p>
                  <button className="btn-outline mt-3" onClick={() => a.usePreset(p)}>
                    Use this template <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </section>
        ))}
      </>
    ),
  },
  {
    slug: 'designs',
    title: 'The five designs (and choosing a color)',
    summary: 'Modern, Classic, Minimal, Sidebar and Midnight: what makes each one different.',
    minutes: 3,
    body: () => (
      <>
        <P>
          Every document can use any design, and any design can use any color. Change them under <B>Design</B> at the bottom of the
          editor. Pick one of the swatches, or click <B>Custom</B> to match your brand color exactly. To use a design for every new
          document, set it in <B>Settings → Default design</B>.
        </P>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {TEMPLATES.map((t) => (
            <div key={t.id} className="card flex gap-4 p-4">
              <Thumb doc={sampleDoc({ design: t.id, accent: t.id === 'midnight' ? '#14b8a6' : '#2563eb' })} width={120} />
              <div>
                <h3 className="font-semibold text-stone-900 dark:text-white">{t.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{DESIGN_DETAILS[t.id]}</p>
              </div>
            </div>
          ))}
        </div>
        <Tip>
          <B>Midnight</B> is a dark design that looks striking on screen and in PDFs. If your client is likely to print the invoice,
          a light design uses much less ink.
        </Tip>
      </>
    ),
  },
  {
    slug: 'signature',
    title: 'Adding your signature',
    summary: 'Draw, type or upload a signature and place it on any document.',
    minutes: 2,
    body: () => (
      <>
        <P>
          A signature makes quotes, estimates and purchase orders look official, and lets a client sign to accept a quote. Open the{' '}
          <B>Signature</B> section in the editor and choose one of three ways:
        </P>
        <UL
          items={[
            <>
              <B>Draw:</B> sign with your mouse, trackpad, finger or stylus. It works great on phones and tablets.
            </>,
            <>
              <B>Type:</B> type your name and choose from three handwriting styles.
            </>,
            <>
              <B>Upload:</B> use a photo or scan of your real signature. A PNG with a transparent background looks best.
            </>,
          ]}
        />
        <P>
          Add your name and title (for example, "Jane Smith, Director") to print it under the signature line. Click{' '}
          <B>Save as default</B> to add the signature to every new document automatically. You can also manage it in{' '}
          <B>Settings → Default signature</B>.
        </P>
        <Tip>Your signature image never leaves your device. It's stored only in your browser, like everything else.</Tip>
      </>
    ),
  },
  {
    slug: 'languages-currencies',
    title: 'Invoices in other languages and currencies',
    summary: `Create documents in ${LANGUAGES.length} languages and 39 currencies, with local date and number formats.`,
    minutes: 3,
    body: () => (
      <>
        <P>
          Working with clients abroad? Change <B>Document language</B> in the editor and every label on the page is translated
          instantly. That includes the title ("Invoice", "Factura", "Rechnung"…), the column headings, the totals and the PAID stamp.
        </P>
        <P>Available languages:</P>
        <div className="mt-3 flex flex-wrap gap-2">
          {LANGUAGES.map((l) => (
            <span key={l.id} className="rounded-full bg-stone-100 px-3 py-1 text-sm text-stone-700 dark:bg-stone-800 dark:text-stone-200">
              {l.name}
            </span>
          ))}
        </div>
        <H3>Currencies and formats</H3>
        <P>
          Choose from 39 currencies. The <B>Number & date format</B> setting controls how amounts and dates look. For example,{' '}
          <B>$1,234.56</B> and 12/31 for the US, or <B>1.234,56 €</B> and 31.12. for Germany. Changing the language picks a matching
          format automatically, and you can still change it yourself.
        </P>
        <Tip>
          Labels are translated for you, but the text you type (item descriptions, notes and terms) stays exactly as you wrote it.
          Write those in your client's language too for a fully localized document.
        </Tip>
      </>
    ),
  },
  {
    slug: 'tax-discounts-payments',
    title: 'Tax, discounts, shipping and partial payments',
    summary: 'How the totals are calculated, and how to show a deposit or balance due.',
    minutes: 3,
    body: () => (
      <>
        <P>Everything under "Tax, discount & totals" is optional. Leave a field at 0 and it won't appear on the document.</P>
        <UL
          items={[
            <>
              <B>Tax:</B> enter a name (VAT, GST, Sales tax…) and a rate. Tax is calculated on the subtotal after any discount.
            </>,
            <>
              <B>Discount:</B> a percentage (10%) or a fixed amount. Use the small switch next to the field to choose.
            </>,
            <>
              <B>Shipping:</B> a flat delivery or travel charge added after tax.
            </>,
            <>
              <B>Deposit required:</B> on quotes, estimates and invoices, enter a percentage (for example 50) to show how much
              must be paid up front. The deposit amount appears under the total.
            </>,
            <>
              <B>Amount already paid:</B> for deposits and instalments. The invoice shows the total, the amount paid and the{' '}
              <B>balance due</B>, and the Documents page marks it <B>partly paid</B>.
            </>,
          ]}
        />
        <H3>Tax-free lines</H3>
        <P>
          Some items aren't taxed, for example labor in some places, or tax-exempt services. When a tax rate is set, each line shows a
          small <B>%</B> button. Click it to make that line tax-free, and tax is then calculated on the remaining lines only.
        </P>
        <H3>How the total is worked out</H3>
        <P>Subtotal − Discount + Tax + Shipping = Total. On invoices, Total − Amount already paid = Balance due.</P>
        <Tip>
          Tax rules differ by country and by business. InvoiceAlley does the math, but check with a local accountant which tax rate
          and tax ID details you need to show.
        </Tip>
      </>
    ),
  },
  {
    slug: 'payment-link-qr-code',
    title: 'Get paid faster with a payment link and QR code',
    summary: 'Add your PayPal, Venmo, Stripe or bank payment link, plus a QR code clients can scan to pay.',
    minutes: 2,
    body: (a) => (
      <>
        <P>
          The easier it is to pay you, the faster you get paid. InvoiceAlley can put a <B>clickable payment link</B> and a{' '}
          <B>QR code</B> on your invoices, quotes, estimates and proforma invoices.
        </P>
        <Steps
          items={[
            <>Open the <B>Notes & payment</B> section in the editor.</>,
            <>
              Paste your link into <B>Online payment link</B>, for example <code>paypal.me/yourname</code>,{' '}
              <code>venmo.com/u/yourname</code>, <code>cash.app/$yourname</code>, a Stripe or Square payment link, or your bank's
              payment page.
            </>,
            <>Keep <B>Show a QR code</B> ticked. Clients can scan it with their phone camera to open the link.</>,
            <>Click <B>Save as default</B> to add the link to every new document automatically.</>,
          ]}
        />
        <Tip>
          The link is clickable in the downloaded PDF, too. Payments go straight to your own account: InvoiceAlley never sees or
          handles any money. You can still add bank details in the "Payment details" box for clients who prefer a transfer.
        </Tip>
        <Btn onClick={a.newDoc}>Create an invoice</Btn>
      </>
    ),
  },
  {
    slug: 'save-time',
    title: 'Save time: clients, item library and numbering',
    summary: 'Reuse clients and items, track status, and keep invoice numbers in order.',
    minutes: 3,
    body: (a) => (
      <>
        <H3>Saved clients</H3>
        <P>
          Click <B>Save client</B> under "Bill to", or add clients on the <B>Clients & items</B> page. Next time, pick them from the
          dropdown and their details fill in instantly.
        </P>
        <H3>Item library</H3>
        <P>
          Click the bookmark icon on any line item to save it with its price. Then use <B>+ From saved items</B> above your items to
          add it to any document in one click.
        </P>
        <H3>Automatic numbering</H3>
        <P>
          Each document type has its own sequence: INV-0001, QUO-0001 and so on. Change the prefix or the next number in{' '}
          <B>Settings → Numbering</B>, for example to continue from your old system.
        </P>
        <H3>Track what's been paid</H3>
        <P>
          The <B>Documents</B> page lists everything you've made, with totals for outstanding, overdue and paid this month. Mark
          documents as sent or paid from the ••• menu. Sent invoices past their due date are flagged as <B>overdue</B> automatically,
          and sent invoices with a payment recorded show as <B>partly paid</B>. <B>Paid this month</B> counts invoices by the day
          you marked them paid.
          You can also duplicate a document or export a CSV for your accountant.
        </P>
        <Btn onClick={() => a.go('documents')}>Go to Documents</Btn>
      </>
    ),
  },
  {
    slug: 'privacy-backups',
    title: 'Your data, privacy and backups',
    summary: 'Why InvoiceAlley has no accounts, and how to keep your documents safe.',
    minutes: 2,
    body: (a) => (
      <>
        <P>
          InvoiceAlley has <B>no servers, no accounts and no tracking</B>. Your documents, clients, logo and signature are stored in
          your own browser, on your own device. Nobody else, including us, can see them.
        </P>
        <P>That's great for privacy, but it means a few things worth knowing:</P>
        <UL
          items={[
            'Clearing your browser data (cookies and site data) erases your saved documents.',
            'Documents made on your laptop don\'t appear on your phone automatically.',
            'Private or incognito windows forget everything when closed.',
          ]}
        />
        <H3>Make a backup</H3>
        <P>
          Go to <B>Settings → Your data</B> and click <B>Download backup</B>. You'll get a small file containing everything. To
          restore it, or to move to another device or browser, click <B>Restore backup</B> and choose that file.
        </P>
        <Tip>Download a backup every month or so, and always keep the PDFs you send to clients.</Tip>
        <Btn onClick={() => a.go('settings')}>Open Settings</Btn>
      </>
    ),
  },
  {
    slug: 'invoice-checklist',
    title: 'What to include on an invoice: a checklist',
    summary: 'The details clients and accountants expect to see, so you get paid faster.',
    minutes: 3,
    body: (a) => (
      <>
        <P>
          A clear invoice gets paid faster. Here's what most invoices should include. InvoiceAlley has a place for every one of
          them.
        </P>
        <UL
          items={[
            <><B>The word "Invoice"</B> and a unique invoice number</>,
            <><B>Your business name and contact details</B>, plus your tax or VAT number if you're registered</>,
            <><B>Your client's name and address</B> (and their tax number for business clients in some countries)</>,
            <><B>Issue date and due date</B>, so it's clear when payment is expected</>,
            <><B>A description of each item or service</B>, with quantity, price and line total</>,
            <><B>Subtotal, any discount, tax and the total due</B></>,
            <><B>How to pay you:</B> bank details, a payment link, or accepted methods</>,
            <><B>Payment terms:</B> for example "Net 14" or any late-payment policy</>,
          ]}
        />
        <H3>Tips for getting paid on time</H3>
        <UL
          items={[
            'Send the invoice as soon as the work is done, while it\'s fresh.',
            'Keep descriptions specific. "Logo design, 3 concepts, 2 revisions" beats "Design work".',
            'Make paying easy: put your bank details or a payment link right on the invoice.',
            'For big projects, take a deposit up front and show it under "Amount already paid".',
            'Follow up politely a day or two after the due date. The Documents page shows what\'s overdue.',
          ]}
        />
        <Tip>Legal requirements vary by country. If you're unsure, a local accountant can tell you exactly what must appear.</Tip>
        <Btn onClick={a.newDoc}>Create an invoice</Btn>
      </>
    ),
  },
  {
    slug: 'faq',
    title: 'Frequently asked questions',
    summary: 'Is it really free? Is there a watermark? Can I use it on my phone?',
    minutes: 2,
    body: () => (
      <>
        {FAQ.map(([q, ans]) => (
          <div key={q}>
            <H3>{q}</H3>
            <P>{ans}</P>
          </div>
        ))}
      </>
    ),
  },
]

const DOC_DETAILS: Record<string, ReactNode> = {
  invoice: 'The standard request for payment after you\'ve delivered work or goods. It has an issue date and a due date, and can show a deposit already paid and the balance due.',
  quote: 'A fixed-price offer you send before starting work. It shows a "Valid until" date. When the client accepts, mark it as accepted and convert it into an invoice in one click.',
  estimate: 'Like a quote, but the price is approximate. Use it when the final cost depends on things you can\'t know yet, such as hidden damage in a repair job.',
  proforma: 'A preliminary invoice sent before delivery. Use it to request prepayment, or as a document for customs and import permits. It isn\'t a tax invoice, so issue a regular invoice once paid.',
  receipt: 'Confirms that you\'ve received a payment. It shows a payment date and an automatic PAID stamp. Create one from a paid invoice on the Documents page.',
  credit: 'Reduces or cancels an invoice you\'ve already sent, for example after a refund, a return or a pricing mistake. Mention the original invoice number in the notes.',
  po: 'Sent by a buyer to a supplier to order goods or services. The other party is shown as "Vendor", with a delivery date instead of a due date.',
}

const DESIGN_DETAILS: Record<string, string> = {
  modern: 'A bold color header with your name and logo, a tinted details panel and a filled table header. Confident and contemporary.',
  classic: 'A thin color bar, your details top-left and the document title top-right. A timeless layout that suits any business.',
  minimal: 'Lots of white space, an elegant serif title and subtle lines. Ideal for creative and premium services.',
  bold: 'A tinted sidebar holds the addresses, dates and a big amount-due box, next to an oversized title. Memorable and modern.',
  midnight: 'A dark design with light text and glowing accent colors. A true dark-mode look for screens and PDFs.',
}

export const FAQ: [string, string][] = [
  ['Is InvoiceAlley really free?', 'Yes. Every feature is free, with no trial, no premium tier and no limits on how many documents you create.'],
  ['Will there be a watermark or logo on my invoices?', 'No. Your documents show only your own details and logo.'],
  ['Do I need to create an account?', 'No. Just open the site and start. Your work is saved in your browser automatically.'],
  ['Where is my data stored?', 'Only on your device, in your browser\'s storage. Nothing is uploaded to a server. See "Your data, privacy and backups" for how to make a backup.'],
  ['Can I use it on my phone or tablet?', 'Yes. The editor works on any screen size. Tap "Preview" to see the page, and you can even draw your signature with your finger.'],
  ['Can I edit an invoice after downloading it?', 'Yes. Open it from the Documents page, make your changes and download it again.'],
  ['How do I send the invoice to my client?', 'Click "Email": the PDF downloads and your email app opens with the subject and a short message already written, so you only attach the file and press send. You can also click "Download PDF" and send it any way you like.'],
  ['Can I add my own logo?', 'Yes. Click "Add logo" in the "Your business" section. PNG, JPG and SVG all work.'],
  ['Can my clients pay online from the invoice?', 'Yes. Add your PayPal, Venmo, Stripe or other payment link in "Notes & payment". It appears as a clickable link and a QR code clients can scan. Payments go directly to you.'],
  ['Does it work offline?', 'Yes. After your first visit, InvoiceAlley works without an internet connection. You can also install it as an app with the "Install app" button, or "Add to Home Screen" on your phone.'],
  ['Can I copy or search the text in the PDF?', 'Yes. PDFs include a hidden text layer, so you can select, copy and search the text. Some characters in Asian, Hindi, Cyrillic, Polish and Turkish text can only be selected if you use Print → Save as PDF instead.'],
  ['How can I contact you?', 'Email our support team. You will find the address on the Contact page, linked at the bottom of every page. We read every message, including ideas for new features and templates.'],
  ['Is there a dark mode?', 'Yes, two in fact. The moon/sun button at the top switches the whole app to dark mode (it follows your device setting by default), and the Midnight design gives you a dark invoice.'],
]

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/* ---------- pages ---------- */
export default function Guides({ slug, actions }: { slug?: string; actions: GuideActions }) {
  const idx = ARTICLES.findIndex((a) => a.slug === slug)
  const article = idx >= 0 ? ARTICLES[idx] : null
  const body = useMemo(() => article?.body(actions), [article, actions])

  if (!article) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-800 dark:bg-brand-800/30 dark:text-brand-100">
            <BookOpen size={14} /> Guides
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-white">Learn InvoiceAlley</h1>
          <p className="mt-2 text-stone-500">
            Short, practical guides to everything you can do, from your first invoice to languages, signatures and getting paid on
            time.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {ARTICLES.map((a, i) => (
            <Link
              key={a.slug}
              href={paths.guide(a.slug)}
              className="card group flex flex-col p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="text-xs font-medium text-stone-400">
                {String(i + 1).padStart(2, '0')} · {a.minutes} min read
              </div>
              <h2 className="mt-1 font-semibold text-stone-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-500">
                {a.title}
              </h2>
              <p className="mt-1 text-sm text-stone-500">{a.summary}</p>
            </Link>
          ))}
        </div>
      </div>
    )
  }

  const prev = ARTICLES[idx - 1]
  const next = ARTICLES[idx + 1]
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav className="hidden lg:block">
        <div className="sticky top-24 space-y-1">
          <Link href={paths.guides} className="btn-ghost mb-2 -ml-3">
            <ArrowLeft size={16} /> All guides
          </Link>
          {ARTICLES.map((a) => (
            <Link
              key={a.slug}
              href={paths.guide(a.slug)}
              aria-current={a.slug === article.slug ? 'page' : undefined}
              className={`block w-full rounded-lg px-3 py-1.5 text-left text-sm transition ${
                a.slug === article.slug
                  ? 'bg-brand-50 font-medium text-brand-800 dark:bg-brand-800/20 dark:text-brand-100'
                  : 'text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:hover:bg-stone-800 dark:hover:text-white'
              }`}
            >
              {a.title}
            </Link>
          ))}
        </div>
      </nav>
      <article className="min-w-0 max-w-3xl">
        <Link href={paths.guides} className="btn-ghost mb-4 -ml-3 lg:hidden">
          <ArrowLeft size={16} /> All guides
        </Link>
        <div className="text-sm text-stone-400">{article.minutes} min read</div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-stone-900 dark:text-white">{article.title}</h1>
        <p className="mt-2 text-lg text-stone-500">{article.summary}</p>
        <div className="mt-2">{body}</div>
        <div className="mt-12 grid gap-3 border-t border-stone-200 pt-6 sm:grid-cols-2 dark:border-stone-800">
          {prev ? (
            <Link className="card p-4 text-left hover:shadow-md" href={paths.guide(prev.slug)}>
              <div className="text-xs text-stone-400">← Previous</div>
              <div className="font-medium text-stone-900 dark:text-white">{prev.title}</div>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link className="card p-4 text-right hover:shadow-md" href={paths.guide(next.slug)}>
              <div className="text-xs text-stone-400">Next →</div>
              <div className="font-medium text-stone-900 dark:text-white">{next.title}</div>
            </Link>
          )}
        </div>
      </article>
    </div>
  )
}
