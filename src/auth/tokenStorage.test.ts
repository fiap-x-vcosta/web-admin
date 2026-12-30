import { beforeEach, describe, expect, it } from 'vitest'
import { clearToken, readToken, writeToken } from './tokenStorage'

describe('tokenStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('writes and reads token on the admin key', () => {
    writeToken('abc.def.ghi')
    expect(readToken()).toBe('abc.def.ghi')
    expect(localStorage.getItem('fiap-x.admin.auth.token')).toBe('abc.def.ghi')
    expect(localStorage.getItem('fiap-x.auth.token')).toBeNull()
  })

  it('clears token', () => {
    writeToken('x')
    clearToken()
    expect(readToken()).toBeNull()
  })
})
