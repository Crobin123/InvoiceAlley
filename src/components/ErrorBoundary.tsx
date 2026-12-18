import { Component, type ReactNode } from 'react'

/** Shows a way out instead of a blank page if something unexpected breaks while drawing the page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.error(error)
  }
  backup = () => {
    const data = localStorage.getItem('invoicealley') ?? '{}'
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
    a.download = `invoicealley-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }
  reset = () => {
    if (!confirm('This deletes the invoices, clients and settings saved in this browser. Download a backup first if you need them. Continue?')) return
    localStorage.removeItem('invoicealley')
    location.reload()
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center text-stone-800 dark:text-stone-100">
        <h1 className="font-serif text-2xl font-bold">Something went wrong</h1>
        <p className="mt-3 text-stone-600 dark:text-stone-300">
          Sorry, this page could not load. Your saved invoices are still in this browser. Try reloading first.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button className="btn-primary" onClick={() => location.reload()}>Reload</button>
          <button className="btn-outline" onClick={this.backup}>Download a backup</button>
          <button className="btn-ghost text-red-700 dark:text-red-400" onClick={this.reset}>Start fresh</button>
        </div>
        <p className="mt-6 text-sm text-stone-500">Still stuck? Email support [at] invoicealley.com</p>
      </div>
    )
  }
}
