export function LoadingState() {
  return <section className="space-y-5" aria-label="Loading records" aria-busy="true">
    <p role="status" className="text-[16px] text-ink-secondary">Loading records…</p>
    <div aria-hidden="true" className="overflow-hidden rounded-xl bg-panel p-5 motion-safe:animate-pulse"><div className="mb-6 h-5 w-1/3 rounded bg-overlay" />{[0,1,2,3].map(i=><div key={i} className="flex gap-5 border-t border-hairline py-5"><div className="h-4 w-1/3 rounded bg-raised"/><div className="h-4 w-1/4 rounded bg-raised"/><div className="ml-auto h-4 w-1/6 rounded bg-raised"/></div>)}</div>
  </section>;
}
