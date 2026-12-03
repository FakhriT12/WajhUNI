import 'server-only'

export type UniversityType = 'public' | 'private' | 'grandes_ecoles'

export interface UniversitySummary {
  id: string
  name_ar?: string | null
  name_fr: string
  acronym: string
  type: UniversityType
  governorate: string
  review_count: number
}

export interface UniversityDetail extends UniversitySummary {
  neighborhood: string | null
  address: string | null
  latitude: number | null
  longitude: number | null
  nearest_transport: string | null
  website_url: string | null
  description: string | null
  is_active: boolean
  created_at: string
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

const backendApiUrl = (
  process.env.BACKEND_API_URL ?? 'http://localhost:8000'
).replace(/\/+$/, '')

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${backendApiUrl}/api/v1${path}`, {
    next: { revalidate: 300 },
  })

  if (!response.ok) {
    throw new ApiError(
      `Backend request failed with status ${response.status}.`,
      response.status,
    )
  }

  return response.json() as Promise<T>
}

export function getUniversities(): Promise<UniversitySummary[]> {
  return request<UniversitySummary[]>('/universities')
}

export function getUniversity(id: string): Promise<UniversityDetail> {
  return request<UniversityDetail>(`/universities/${encodeURIComponent(id)}`)
}
