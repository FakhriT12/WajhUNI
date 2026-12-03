import Link from 'next/link'

import type { UniversitySummary, UniversityType } from '@/lib/api'

interface UniversityCardProps {
  university: UniversitySummary
}

const universityTypeLabels: Record<UniversityType, string> = {
  public: 'Public',
  private: 'Private',
  grandes_ecoles: 'Grandes écoles',
}

export function UniversityCard({ university }: UniversityCardProps) {
  const acronym = university.acronym?.trim() || 'UNI'
  const name = university.name_fr?.trim() || 'University name unavailable'
  const arabicName = university.name_ar?.trim()
  const governorate = university.governorate?.trim() || 'Location not provided'

  return (
    <Link
      href={`/universities/${university.id}`}
      className="group flex min-h-56 min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 sm:p-6"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            aria-label={`Acronym: ${acronym}`}
            className="inline-flex min-h-11 max-w-28 items-center justify-center truncate rounded-xl bg-indigo-50 px-3 text-sm font-bold text-indigo-800"
          >
            {acronym}
          </span>
          <span className="inline-flex min-h-11 items-center rounded-full bg-slate-100 px-3 text-xs font-medium text-slate-700">
            {universityTypeLabels[university.type]}
          </span>
        </div>

        <h2 className="mt-4 break-words text-lg font-semibold leading-6 text-slate-950 [overflow-wrap:anywhere] group-hover:text-indigo-800 sm:text-xl">
          {name}
        </h2>

        {arabicName && (
          <p
            lang="ar"
            dir="rtl"
            className="mt-2 break-words text-right text-sm leading-6 text-slate-600 [overflow-wrap:anywhere]"
          >
            {arabicName}
          </p>
        )}

        <p className="mt-3 break-words text-sm text-slate-600 [overflow-wrap:anywhere]">
          {governorate}
        </p>
      </div>

      <div className="mt-5 flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span className="text-sm text-slate-500">
          {university.review_count === 0
            ? 'No reviews yet'
            : `${university.review_count} ${
                university.review_count === 1 ? 'review' : 'reviews'
              }`}
        </span>
        <span className="inline-flex min-h-11 items-center text-sm font-semibold text-indigo-700 transition group-hover:translate-x-0.5">
          View profile <span aria-hidden="true" className="ml-1">→</span>
        </span>
      </div>
    </Link>
  )
}