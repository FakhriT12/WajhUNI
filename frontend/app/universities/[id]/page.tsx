import Link from 'next/link'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'

import { ApiError, getUniversity } from '@/lib/api'

const universityTypeLabels = {
  public: 'Public',
  private: 'Private',
  grandes_ecoles: 'Grandes écoles',
}

const ratingCategories = [
  'Academics',
  'Location',
  'Safety',
  'Food',
  'Campus',
  'Sports',
]

const pollQuestions = [
  'Would you recommend this university?',
  'Is campus life welcoming?',
  'Would you choose this university again?',
]

interface UniversityPageProps {
  params: Promise<{ id: string }>
}

export default async function UniversityPage({ params }: UniversityPageProps) {
  await connection()
  const { id } = await params
  let university

  try {
    university = await getUniversity(id)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound()
    }

    throw error
  }

  const coordinates =
    university.latitude !== null && university.longitude !== null
      ? `${university.latitude.toFixed(5)}, ${university.longitude.toFixed(5)}`
      : null
  const location = [university.neighborhood, university.governorate]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(', ')
  const mapsUrl =
    university.latitude !== null && university.longitude !== null
      ? `https://www.google.com/maps?q=${encodeURIComponent(`${university.latitude},${university.longitude}`)}`
      : null

  return (
    <>
      <Link
        href="/universities"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-indigo-800"
      >
        <span aria-hidden="true">←</span> Back to Universities
      </Link>

      <header className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div
              aria-hidden="true"
              className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-sm font-bold text-indigo-800"
            >
              {university.acronym?.trim() || 'UNI'}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  {university.name_fr?.trim() || 'University name unavailable'}
                </h1>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                  {universityTypeLabels[university.type] ?? 'University'}
                </span>
              </div>
              {university.name_ar?.trim() && (
                <p className="mt-2 text-base text-slate-500" lang="ar" dir="rtl">
                  {university.name_ar.trim()}
                </p>
              )}
              <p className="mt-3 text-sm text-slate-600">
                {location || 'Location not provided'}
              </p>
            </div>
          </div>
          {university.website_url?.trim() ? (
            <a
              href={university.website_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-800"
            >
              Official website <span aria-hidden="true" className="ml-2">↗</span>
            </a>
          ) : (
            <span className="inline-flex shrink-0 items-center justify-center rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-500">
              Website not listed
            </span>
          )}
        </div>

        {university.description?.trim() && (
          <p className="mt-6 max-w-3xl border-t border-slate-100 pt-5 leading-7 text-slate-600">
            {university.description.trim()}
          </p>
        )}

        <section
          aria-labelledby="overall-grade-heading"
          className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-5"
        >
          <div>
            <h2 id="overall-grade-heading" className="font-semibold text-slate-900">
              Overall grade
            </h2>
            <p className="mt-1 text-sm text-slate-500">Student rating</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-slate-400">—</span>
            <p className="text-sm text-slate-500">No grades yet</p>
          </div>
        </section>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section
            aria-labelledby="ratings-heading"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div>
              <h2 id="ratings-heading" className="text-lg font-semibold text-slate-950">
                Category ratings
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                A quick look at the things students care about.
              </p>
            </div>
            <p className="mt-5 rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              No ratings yet
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {ratingCategories.map((category) => (
                <div
                  key={category}
                  className="rounded-xl border border-slate-100 p-4"
                >
                  <p className="text-sm font-medium text-slate-700">{category}</p>
                  <p className="mt-2 text-lg font-semibold text-slate-400">—</p>
                </div>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="pulse-heading"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="pulse-heading" className="text-lg font-semibold text-slate-950">
                  Student pulse polls
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Quick questions, answered by the student community.
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                0 responses yet
              </span>
            </div>
            <div className="mt-5 space-y-3">
              {pollQuestions.map((question) => (
                <div
                  key={question}
                  className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <p className="text-sm font-medium text-slate-800">{question}</p>
                  <div className="flex gap-2">
                    {['Yes', 'No'].map((answer) => (
                      <span
                        key={answer}
                        className="rounded-full bg-slate-50 px-3 py-1 text-xs font-medium text-slate-500"
                      >
                        {answer}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside
          aria-labelledby="campus-heading"
          className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 id="campus-heading" className="text-lg font-semibold text-slate-950">
            Campus &amp; commute
          </h2>
          <dl className="mt-5 space-y-5">
            <div>
              <dt className="text-sm font-medium text-slate-500">Nearest transport</dt>
              <dd className="mt-1 text-sm text-slate-900">
                {university.nearest_transport?.trim() || 'Not provided'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-500">Full address</dt>
              <dd className="mt-1 text-sm leading-6 text-slate-900">
                {university.address?.trim() || 'Not provided'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-500">Coordinates</dt>
              <dd className="mt-1 text-sm text-slate-900">
                {coordinates ? (
                  <>
                    <span>{coordinates}</span>
                    {mapsUrl && (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex font-medium text-indigo-700 hover:text-indigo-900"
                      >
                        Open in Google Maps <span aria-hidden="true" className="ml-1">↗</span>
                      </a>
                    )}
                  </>
                ) : (
                  'Not provided'
                )}
              </dd>
            </div>
          </dl>
          <p className="mt-6 rounded-lg bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
            Campus details are shared as a guide. Students can help verify and update this information.
          </p>
        </aside>
      </div>
    </>
  )
}
