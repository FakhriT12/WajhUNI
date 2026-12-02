import Link from 'next/link'
import { connection } from 'next/server'

import { getUniversities } from '@/lib/api'

const universityTypeLabels = {
  public: 'Public',
  private: 'Private',
  grandes_ecoles: 'Grandes écoles',
}

export default async function UniversitiesPage() {
  await connection()
  const universities = await getUniversities()

  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-indigo-700">
            Explore higher education
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Tunisian universities
          </h1>
          <p className="mt-3 max-w-xl text-slate-600">
            Compare campuses and discover the right place to study.
          </p>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm">
          {universities.length} {universities.length === 1 ? 'university' : 'universities'}
        </span>
      </header>

      {universities.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">
          No universities are available right now.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {universities.map((uni) => {
            const acronym = uni.acronym?.trim() || 'UNI'
            const name = uni.name_fr?.trim() || 'University name unavailable'
            const arabicName = uni.name_ar?.trim()
            const governorate = uni.governorate?.trim() || 'Location not provided'

            return (
              <article
                key={uni.id}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md sm:p-6"
              >
                <div className="flex items-start gap-4">
                  <div
                    aria-hidden="true"
                    className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-800"
                  >
                    {acronym}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h2 className="text-lg font-semibold leading-6 text-slate-950">
                        {name}
                      </h2>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {universityTypeLabels[uni.type] ?? 'University'}
                      </span>
                    </div>
                    {arabicName && (
                      <p className="mt-1 text-sm text-slate-500" lang="ar" dir="rtl">
                        {arabicName}
                      </p>
                    )}
                    <p className="mt-3 text-sm text-slate-600">{governorate}</p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-sm text-slate-500">
                    {uni.review_count === 0
                      ? 'No reviews yet'
                      : `${uni.review_count} ${uni.review_count === 1 ? 'review' : 'reviews'}`}
                  </span>
                  <Link
                    href={`/universities/${uni.id}`}
                    className="text-sm font-semibold text-indigo-700 hover:text-indigo-900"
                  >
                    View profile <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}