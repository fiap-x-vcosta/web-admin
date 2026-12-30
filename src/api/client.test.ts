import { afterEach, describe, expect, it, vi } from 'vitest'
import { BffApiError, UNAUTHORIZED_EVENT, bffFetch, jsonBody } from './client'

function jsonResponse(status: number, body: unknown, statusText = 'Error'): Response {
  return new Response(JSON.stringify(body), {
    status,
    statusText,
    headers: { 'Content-Type': 'application/problem+json' },
  })
}

describe('bffFetch', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns parsed JSON on success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(200, { token: 'abc' }, 'OK')),
    )

    const result = await bffFetch<{ token: string }>('/auth/login', {
      method: 'POST',
      ...jsonBody({ email: 'admin@teste.com', senha: 'secret' }),
    })

    expect(result.token).toBe('abc')
    expect(fetch).toHaveBeenCalledWith(
      '/bff-admin/auth/login',
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('returns undefined on 204', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 204 })),
    )

    await expect(bffFetch('/planos/extra', { method: 'DELETE', token: 't' })).resolves.toBeUndefined()
  })

  it('throws BffApiError with Problem Details', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse(403, {
          title: 'Forbidden',
          detail: 'Acesso restrito a administradores.',
        }),
      ),
    )

    await expect(
      bffFetch('/auth/login', { method: 'POST', notifyOnUnauthorized: false }),
    ).rejects.toMatchObject({
      name: 'BffApiError',
      status: 403,
      message: 'Acesso restrito a administradores.',
    } satisfies Partial<BffApiError>)
  })

  it('dispatches unauthorized event on 401', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(401, { title: 'Unauthorized' })),
    )
    const listener = vi.fn()
    window.addEventListener(UNAUTHORIZED_EVENT, listener)

    await expect(bffFetch('/usuarios', { token: 'expired' })).rejects.toBeInstanceOf(BffApiError)
    expect(listener).toHaveBeenCalledTimes(1)
    window.removeEventListener(UNAUTHORIZED_EVENT, listener)
  })
})
