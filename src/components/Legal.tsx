import type { ReactNode } from 'react'
import { paths } from '../lib/router'
import Link from './Link'
import Email from './Email'
import { Mail } from 'lucide-react'

const UPDATED = 'December 18, 2026'

const H2 = ({ children }: { children: ReactNode }) => (
  <h2 className="mt-8 text-lg font-semibold text-stone-900 dark:text-white">{children}</h2>
)
const P = ({ children }: { children: ReactNode }) => <p className="mt-3 leading-relaxed text-stone-600 dark:text-stone-300">{children}</p>
const UL = ({ items }: { items: ReactNode[] }) => (
  <ul className="mt-3 space-y-1.5 pl-5 text-stone-600 [list-style:disc] dark:text-stone-300">
    {items.map((x, i) => (
      <li key={i} className="leading-relaxed">{x}</li>
    ))}
  </ul>
)

export default function Legal({ page }: { page: 'privacy' | 'terms' | 'contact' }) {
  if (page === 'contact') return <Contact />
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="text-sm text-stone-400">Last updated: {UPDATED}</div>
      {page === 'privacy' ? <Privacy /> : <Terms />}
      <p className="mt-12 border-t border-stone-200 pt-6 text-sm text-stone-500 dark:border-stone-800">
        See also: <Link className="text-brand-700 underline dark:text-brand-500" href={page === 'privacy' ? paths.terms : paths.privacy}>
          {page === 'privacy' ? 'Terms of Use' : 'Privacy Policy'}
        </Link>
      </p>
    </div>
  )
}

function Privacy() {
  return (
    <>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-stone-900 dark:text-white">Privacy Policy</h1>
      <P>
        InvoiceAlley ("we", "the site") is a free invoice generator that runs entirely in your web browser. We built it so that
        your business information stays yours. This policy explains, in plain language, what happens to your information.
      </P>

      <H2>The short version</H2>
      <UL
        items={[
          'We do not have accounts, logins or a database. We cannot see your invoices.',
          'Everything you type stays in your own browser, on your own device.',
          'We do not use advertising, tracking cookies or analytics.',
          'We do not sell, rent or share any personal information, because we never receive it.',
        ]}
      />

      <H2>Information you enter</H2>
      <P>
        Business details, client details, line items, logos, signatures, payment details and settings are stored using your
        browser's local storage. They are not uploaded to us or anyone else. PDF files are created on your device. Using a template
        creates a private copy for you; nothing you type is saved to the template.
      </P>
      <P>
        Because this information lives only in your browser, clearing your browser data, using a private window, or switching to
        another device or browser means it will not be there. You can download a backup at any time in Settings → Your data, and
        erase everything with the "Erase everything" button.
      </P>

      <H2>Information collected automatically</H2>
      <P>
        The website files are delivered by our hosting provider, GitHub Pages (GitHub, Inc.), and our domain name is managed by
        Cloudflare. Like any website host, these providers may process technical information such as your IP address, browser type
        and the pages requested, to deliver the site securely and prevent abuse. We do not receive or use this information to
        identify you. See{' '}
        <a className="text-brand-700 underline dark:text-brand-500" href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener" target="_blank">
          GitHub's privacy statement
        </a>{' '}
        for details. Fonts are served from our own site, not from third parties.
      </P>

      <H2>Cookies</H2>
      <P>
        We do not set cookies. The site uses your browser's local storage only to save your own documents and preferences (such as
        dark mode), and an offline cache so the app keeps working without internet.
      </P>

      <H2>Children</H2>
      <P>InvoiceAlley is a business tool and is not directed at children under 13.</P>

      <H2>Contact</H2>
      <P>
        Questions about privacy? Email us at <Email className="font-medium text-brand-700 underline dark:text-brand-500" />. If you
        email us, we receive only what you choose to send, and use it only to reply to you.
      </P>

      <H2>Changes to this policy</H2>
      <P>
        If we change how the site handles information, for example by adding optional features, we will update this page and the
        date at the top before the change takes effect.
      </P>
    </>
  )
}

function Terms() {
  return (
    <>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-stone-900 dark:text-white">Terms of Use</h1>
      <P>By using InvoiceAlley (the "site"), you agree to these terms. If you do not agree, please do not use the site.</P>

      <H2>1. Free to use</H2>
      <P>
        InvoiceAlley is provided free of charge for personal and commercial use. You may create as many documents as you like. If we
        ever introduce optional paid features, they will be clearly labeled, and these terms will be updated first.
      </P>

      <H2>2. Your content</H2>
      <P>
        You own everything you create with the site, including your invoices and other documents. You are responsible for the
        accuracy of the information you enter and for making sure your documents meet the legal and tax requirements that apply to
        you.
      </P>

      <H2>3. Not professional advice</H2>
      <P>
        Templates, examples and guides are general information only and are not legal, tax or accounting advice. Requirements
        differ by country and business. Please consult a qualified professional if you are unsure.
      </P>

      <H2>4. Your data and backups</H2>
      <P>
        Your documents are stored only in your browser (see our <Link className="text-brand-700 underline dark:text-brand-500" href={paths.privacy}>Privacy Policy</Link>).
        We cannot recover them if they are deleted. You are responsible for keeping backups and copies of documents you send.
      </P>

      <H2>5. Acceptable use</H2>
      <UL
        items={[
          'Do not use the site to create fraudulent, misleading or fake documents, or to impersonate another person or business.',
          'Do not use the site for any unlawful purpose.',
          'Do not attempt to disrupt, overload or attack the site.',
        ]}
      />

      <H2>6. No warranty</H2>
      <P>
        The site is provided "as is" and "as available", without warranties of any kind. We do our best to keep calculations
        correct and the site available, but we do not guarantee that it will be error-free or uninterrupted. Always check your
        documents before sending them.
      </P>

      <H2>7. Limitation of liability</H2>
      <P>
        To the fullest extent permitted by law, InvoiceAlley and its operators are not liable for any indirect, incidental or
        consequential damages, or for any loss of data, revenue or profits, arising from your use of the site.
      </P>

      <H2>8. Changes</H2>
      <P>We may update these terms from time to time. The date at the top shows the latest version.</P>

      <H2>9. Contact</H2>
      <P>
        Questions about these terms? Email <Email className="font-medium text-brand-700 underline dark:text-brand-500" />.
      </P>
    </>
  )
}

function Contact() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-800 dark:bg-brand-800/30 dark:text-brand-100">
        <Mail size={24} />
      </div>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-stone-900 dark:text-white">Contact us</h1>
      <p className="mt-3 text-lg leading-relaxed text-stone-600 dark:text-stone-300">
        Questions, problems, or an idea for a template or feature? We'd love to hear from you.
      </p>
      <div className="card mt-8 p-6">
        <div className="text-sm font-medium text-stone-500">Email support</div>
        <Email className="mt-1 block text-xl font-semibold text-brand-700 hover:underline dark:text-brand-500" />
        <p className="mt-3 text-sm text-stone-500">We usually reply within a few business days.</p>
      </div>
      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
        <b>Please don't email your invoices or client details.</b> Your documents are stored only in your own browser, so we can't
        see or recover them, and we never need them to help you. A description or a screenshot of the problem is perfect.
      </div>
      <p className="mt-8 text-sm text-stone-500">
        Looking for quick answers? See the <Link className="text-brand-700 underline dark:text-brand-500" href={paths.guide('faq')}>FAQ</Link>{' '}
        and <Link className="text-brand-700 underline dark:text-brand-500" href={paths.guides}>guides</Link>.
      </p>
    </div>
  )
}
