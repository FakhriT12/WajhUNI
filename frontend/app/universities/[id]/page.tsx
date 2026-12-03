import Link from 'next/link'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'

import { ApiError, getUniversity } from '@/lib/api'
import type { UniversityDetail } from '@/lib/api'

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
  let university: UniversityDetail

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
    <section aria-labelledby="university-name" className="min-w-0">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-indigo-800"
      >
        <span aria-hidden="true">←</span> Back to WajhUni
      </Link>

      <header className="mt-3 min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div
              aria-label={`Acronym: ${university.acronym?.trim() || 'UNI'}`}
              className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-indigo-50 px-2 text-center text-sm font-bold text-indigo-800 sm:size-16"
            >
              {university.acronym?.trim() || 'UNI'}
            </div>
            <div className="min-w-0">
              <h1
                id="university-name"
                className="break-words text-2xl font-bold leading-tight tracking-tight text-slate-950 [overflow-wrap:anywhere] sm:text-3xl"
              >
                  {university.name_fr?.trim() || 'University name unavailable'}
              </h1>
              <span className="mt-3 inline-flex min-h-11 items-center rounded-full bg-slate-100 px-3 text-xs font-medium text-slate-700">
                {universityTypeLabels[university.type] ?? 'University'}
              </span>
              {university.name_ar?.trim() && (
                <p
                  className="mt-2 break-words text-base leading-6 text-slate-500 [overflow-wrap:anywhere]"
                  lang="ar"
                  dir="rtl"
                >
                  {university.name_ar.trim()}
                </p>
              )}
              <p className="mt-3 break-words text-sm text-slate-600 [overflow-wrap:anywhere]">
                {location || 'Location not provided'}
              </p>
            </div>
          </div>
          {university.website_url?.trim() ? (
            <a
              href={university.website_url.trim()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-800 sm:w-auto"
            >
              Official website <span aria-hidden="true" className="ml-2">↗</span>
            </a>
          ) : (
            <span className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-500 sm:w-auto">
              Website not listed
            </span>
          )}
        </div>

        {university.description?.trim() && (
          <p className="mt-5 max-w-3xl break-words border-t border-slate-100 pt-5 leading-7 text-slate-600 [overflow-wrap:anywhere]">
            {university.description.trim()}
          </p>
        )}

        <section
          aria-labelledby="overall-grade-heading"
          className="mt-5 flex min-h-24 flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-4 sm:p-5"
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

      <div className="mt-5 grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
        <div className="min-w-0 space-y-5 lg:col-span-2 lg:space-y-6">
          <section
            aria-labelledby="ratings-heading"
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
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
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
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
                  className="flex min-w-0 flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <p className="break-words text-sm font-medium text-slate-800 [overflow-wrap:anywhere]">
                    {question}
                  </p>
                  <div className="flex gap-2">
                    {['Yes', 'No'].map((answer) => (
                      <span
                        key={answer}
                        className="inline-flex min-h-11 items-center rounded-full bg-slate-50 px-3 text-xs font-medium text-slate-500"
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
          className="h-fit min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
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
              <dd className="mt-1 break-words text-sm leading-6 text-slate-900 [overflow-wrap:anywhere]">
                {university.address?.trim() || 'Not provided'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-500">Coordinates</dt>
              <dd className="mt-1 break-words text-sm text-slate-900 [overflow-wrap:anywhere]">
                {coordinates ? (
                  <>
                    <span>{coordinates}</span>
                    {mapsUrl && (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex min-h-11 items-center font-medium text-indigo-700 hover:text-indigo-900"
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
    </section>
  )
}
