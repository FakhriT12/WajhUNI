import Link from 'next/link'

export default function UniversityNotFound() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-10">
      <p className="text-sm font-semibold text-indigo-700">WajhUni</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
        University not found
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
        This university profile may have moved or is no longer available.
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-indigo-700 px-4 text-sm font-semibold text-white transition hover:bg-indigo-800"
      >
        Back to universities
      </Link>
    </section>
  )
}