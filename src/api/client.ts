import { getBffBaseUrl } from '../lib/bffBaseUrl'
import type { ApiError } from './types'

export const UNAUTHORIZED_EVENT = 'fiap-x.admin:unauthorized'

export class BffApiError extends Error {
  readonly status: number
  readonly title: string
  readonly detail?: string

  constructor(error: ApiError) {
    super(error.detail ?? error.title)
    this.name = 'BffApiError'
    this.status = error.status
    this.title = error.title
    this.detail = error.detail
  }
}

function notifyUnauthorized(status: number): void {
  if (status !== 401 || typeof window === 'undefined') {
    return
  }
  window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
}

type RequestOptions = {
  method?: string
  token?: string | null
  body?: BodyInit | null
  headers?: Record<string, string>
  notifyOnUnauthorized?: boolean
}

async function parseApiErrorFromText(status: number, statusText: string, text: string): Promise<ApiError> {
  const fallback: ApiError = {
    status,
    title: statusText || 'Erro na requisição',
  }

  if (!text) {
    return fallback
  }

  try {
    const payload = JSON.parse(text) as {
      title?: string
      detail?: string
      errors?: string[] | Record<string, string[]>
    }
    if (payload.title || payload.detail) {
      return {
        status,
        title: payload.title ?? fallback.title,
        detail: payload.detail,
      }
    }
    if (Array.isArray(payload.errors) && payload.errors.length > 0) {
      return { status, title: payload.errors[0] }
    }
  } catch {
    // ignore non-JSON body
  }

  return fallback
}

async function readApiError(response: Response): Promise<ApiError> {
  const text = await response.text()
  return parseApiErrorFromText(response.status, response.statusText, text)
}

export async function bffFetch<T = unknown>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const headers = new Headers(options.headers)
  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`)
  }

  const response = await fetch(`${getBffBaseUrl()}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body,
  })

  if (!response.ok) {
    const apiError = await readApiError(response)
    if (options.notifyOnUnauthorized !== false) {
      notifyUnauthorized(apiError.status)
    }
    throw new BffApiError(apiError)
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  if (!text) {
    return undefined as T
  }

  return JSON.parse(text) as T
}

export function jsonBody(payload: unknown): { headers: Record<string, string>; body: string } {
  return {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }
}
