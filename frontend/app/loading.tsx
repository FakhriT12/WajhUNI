export default function Loading() {
  const skeletonCards = ['one', 'two', 'three', 'four', 'five', 'six']

  return (
    <section aria-label="Loading universities" aria-busy="true">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="w-full max-w-2xl">
          <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
          <div className="mt-3 h-9 w-3/4 max-w-md animate-pulse rounded bg-slate-200 sm:h-10" />
          <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded bg-slate-200" />
        </div>
        <div className="h-10 w-32 animate-pulse rounded-full bg-slate-200" />
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
        {skeletonCards.map((card) => (
          <div
            key={card}
            className="min-h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="h-11 w-20 rounded-xl bg-slate-100" />
              <div className="h-11 w-24 rounded-full bg-slate-100" />
            </div>
            <div className="mt-4 h-6 w-4/5 rounded bg-slate-100" />
            <div className="mt-3 h-4 w-3/5 rounded bg-slate-100" />
            <div className="mt-3 h-4 w-2/5 rounded bg-slate-100" />
            <div className="mt-6 border-t border-slate-100 pt-4">
              <div className="h-4 w-full rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
