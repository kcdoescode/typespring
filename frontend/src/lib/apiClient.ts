import { z } from 'zod'

const problemDetailSchema = z.object({
  title: z.string().optional(),
  status: z.number().optional(),
  detail: z.string().optional(),
})

export class ApiError extends Error {
  readonly status: number
  readonly title: string

  constructor(status: number, title: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.title = title
  }
}

async function parseError(response: Response): Promise<ApiError> {
  const fallbackMessage = `Request failed with status ${response.status}`
  try {
    const body: unknown = await response.json()
    const parsed = problemDetailSchema.safeParse(body)
    if (parsed.success) {
      const title =
        parsed.data.title ?? (response.statusText || 'Request error')
      const detail = parsed.data.detail ?? fallbackMessage
      return new ApiError(response.status, title, detail)
    }
  } catch {
    // Response body was not valid JSON; fall back to HTTP status text.
  }
  return new ApiError(
    response.status,
    response.statusText || 'Request error',
    fallbackMessage,
  )
}

export async function fetchJson<T>(
  path: string,
  schema: z.ZodType<T>,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...init?.headers,
    },
  })

  if (!response.ok) {
    throw await parseError(response)
  }

  const data: unknown = await response.json()
  const parsed = schema.safeParse(data)
  if (!parsed.success) {
    throw new ApiError(
      response.status,
      'Invalid response',
      'The server returned data in an unexpected format.',
    )
  }

  return parsed.data
}

export function postJson<TRequest, TResponse>(
  path: string,
  payload: TRequest,
  schema: z.ZodType<TResponse>,
  init?: RequestInit,
): Promise<TResponse> {
  return fetchJson(path, schema, {
    ...init,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    body: JSON.stringify(payload),
  })
}
