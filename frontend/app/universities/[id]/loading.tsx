export default function UniversityLoading() {
  return (
    <section aria-label="Loading university profile" aria-busy="true">
      <div className="h-11 w-44 animate-pulse rounded bg-slate-200" />
      <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="flex min-w-0 items-start gap-4">
            <div className="size-14 shrink-0 animate-pulse rounded-xl bg-slate-100 sm:size-16" />
            <div className="min-w-0 flex-1">
              <div className="h-8 w-4/5 animate-pulse rounded bg-slate-100" />
              <div className="mt-3 h-11 w-28 animate-pulse rounded-full bg-slate-100" />
              <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
          <div className="h-11 w-full animate-pulse rounded-lg bg-slate-100 sm:ml-auto sm:w-40" />
        </div>
        <div className="mt-5 h-24 animate-pulse rounded-xl bg-slate-100" />
      </div>
      <div className="mt-5 grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    </section>
  )
}