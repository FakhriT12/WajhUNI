import { connection } from 'next/server'

import { UniversityCard } from '@/app/components/universitycard'
import { getUniversities } from '@/lib/api'

export default async function HomePage() {
  await connection()
  const universities = await getUniversities()

  return (
    <section aria-labelledby="universities-heading" className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-indigo-700">
            Explore higher education
          </p>
          <h1
            id="universities-heading"
            className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
          >
            Tunisian universities
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
            Compare campuses and discover the right place to study.
          </p>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm">
          {universities.length}{' '}
          {universities.length === 1 ? 'university' : 'universities'}
        </span>
      </header>

      {universities.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
          No universities are available right now.
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
          {universities.map((university) => (
            <UniversityCard key={university.id} university={university} />
          ))}
        </div>
      )}
    </section>
  )
}