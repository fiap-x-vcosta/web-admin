import { afterEach, describe, expect, it, vi } from 'vitest'

describe('getBffBaseUrl', () => {
  afterEach(() => {
    vi.resetModules()
    vi.unstubAllEnvs()
  })

  it('defaults to /bff-admin', async () => {
    vi.stubEnv('VITE_BFF_BASE_URL', '')
    const { getBffBaseUrl } = await import('./bffBaseUrl')
    expect(getBffBaseUrl()).toBe('/bff-admin')
  })

  it('uses configured base without trailing slash', async () => {
    vi.stubEnv('VITE_BFF_BASE_URL', 'https://api.vcosta-fiap.online/bff-admin/')
    const { getBffBaseUrl } = await import('./bffBaseUrl')
    expect(getBffBaseUrl()).toBe('https://api.vcosta-fiap.online/bff-admin')
  })
})
