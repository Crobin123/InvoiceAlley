# InvoiceAlley

**A free, private invoice generator.** Create invoices, quotes, receipts and credit notes, then download a PDF. There's no sign-up and no watermark. Everything is stored in your own browser.

## Features

- **20 starter templates:** freelancer, hourly consulting, monthly retainer, tutoring, web & design, photography, day-rate crew, contractor, cleaning, auto repair, product sales, catering, rent, equipment rental, quote, job estimate, proforma, receipt, credit note and purchase order.
- **7 document types:** invoice, quote, estimate, proforma invoice, receipt, credit note and purchase order. Turn a quote into an invoice, or an invoice into a receipt, in one click.
- **5 designs:** Modern, Classic, Minimal, Sidebar and Midnight (dark), each with any accent color you choose.
- **16 languages:** every label on the document is translated (English, Spanish, French, German, Italian, Portuguese, Dutch, Swedish, Polish, Turkish, Indonesian, Japanese, Chinese, Korean, Hindi and Russian).
- **Payment link and QR code:** add a PayPal, Venmo, Stripe or other link. It's clickable in the PDF, with a QR code clients can scan to pay.
- **Selectable-text PDFs:** text can be selected, copied and searched, with document details (title, author) filled in.
- **Works offline and installs as an app** (PWA).
- **SEO:** every page is pre-rendered to static HTML with its own title, description, canonical URL, Open Graph image and structured data, plus `sitemap.xml` and `robots.txt`.
- **Tax-free lines, Clear items and self-hosted fonts** (no third-party requests).
- **Signatures:** draw, type (3 handwriting styles) or upload, with an optional name and title.
- **Flexible columns:** Qty × Rate, Hours × Hourly rate, Days × Day rate, or Qty × Unit price.
- **Guides:** a built-in help center explaining every template, design and feature.
- **Live A4 preview:** download a PDF or print.
- **Your logo and business details:** save them once as defaults.
- **Line items:** reorder items, and save common ones to a reusable item library.
- **Tax, discounts and more:** discount as a percentage or a fixed amount, plus shipping and partial payments (balance due).
- **39 currencies and local number/date formats.**
- **Saved clients:** fill in client details with one click.
- **Documents dashboard:** search, filters, paid/sent/overdue status, totals for outstanding, overdue and paid this month, and CSV export.
- **Automatic numbering:** set your own prefix for each document type (`INV-0001`, `QUO-0001`, …).
- **Saves as you type:** your work is saved automatically. You can download a backup file and restore it on any device.
- **Dark mode:** follows your device setting automatically, with a one-click switch. Phone-friendly layout.
- **100% client-side:** no servers, no accounts, no tracking.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build   # type-checks, builds, then pre-renders every page into dist/
```

## Deploy (free)

This is a static site, so it can be hosted free anywhere:

- **GitHub Pages:** the included workflow (`.github/workflows/deploy.yml`) publishes the site on every push to `main`. In the repository, go to **Settings → Pages → Source** and choose **GitHub Actions**.
- **Vercel / Netlify / Cloudflare Pages:** import the repository. The build command is `npm run build` and the output folder is `dist`.

## Tech

React, TypeScript, Vite, Tailwind CSS, Zustand (saved in localStorage), and jsPDF with html2canvas-pro for PDF export.

## License

MIT
