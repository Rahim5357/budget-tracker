/** Suspense fallback shown in the content area while a page's code loads. */
export function PageLoader() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">Loading page…</span>
      <div aria-hidden="true" className="flex animate-pulse flex-col gap-6 motion-reduce:animate-none">
        <div className="flex flex-col gap-2">
          <div className="h-8 w-56 rounded-nav bg-track" />
          <div className="h-4 w-40 rounded-nav bg-track" />
        </div>
        <div className="h-64 rounded-card border border-line bg-card" />
      </div>
    </div>
  )
}
