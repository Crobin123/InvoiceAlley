# InvoiceAlley

**A free, private invoice generator.** Create invoices, quotes, receipts and credit notes, then download a PDF. There's no sign-up and no watermark. Everything is stored in your own browser.

## Features

- **4 document types:** invoice, quote, receipt and credit note. Turn a quote into an invoice, or an invoice into a receipt, in one click.
- **4 designs:** Modern, Classic, Minimal and Sidebar, each with any accent color you choose.
- **Live A4 preview:** download a PDF or print.
- **Your logo and business details:** save them once as defaults.
- **Line items:** reorder items, and save common ones to a reusable item library.
- **Tax, discounts and more:** discount as a percentage or a fixed amount, plus shipping and partial payments (balance due).
- **39 currencies and local number/date formats.**
- **Saved clients:** fill in client details with one click.
- **Documents dashboard:** search, filters, paid/sent/overdue status, totals for outstanding, overdue and paid this month, and CSV export.
- **Automatic numbering:** set your own prefix for each document type (`INV-0001`, `QUO-0001`, …).
- **Saves as you type:** your work is saved automatically. You can download a backup file and restore it on any device.
- **Dark mode and phone-friendly layout.**
- **100% client-side:** no servers, no accounts, no tracking.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build   # outputs static files to dist/
```

## Deploy (free)

This is a static site, so it can be hosted free anywhere:

- **GitHub Pages:** the included workflow (`.github/workflows/deploy.yml`) publishes the site on every push to `main`. In the repository, go to **Settings → Pages → Source** and choose **GitHub Actions**.
- **Vercel / Netlify / Cloudflare Pages:** import the repository. The build command is `npm run build` and the output folder is `dist`.

## Tech

React, TypeScript, Vite, Tailwind CSS, Zustand (saved in localStorage), and jsPDF with html2canvas-pro for PDF export.

## License

MIT
