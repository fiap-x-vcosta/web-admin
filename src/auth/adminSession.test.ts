import { describe, expect, it } from 'vitest'
import { isAdminSession, readRoleFromToken } from './adminSession'

function fakeJwt(role: string): string {
  const payload = btoa(JSON.stringify({ role }))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
  return `aaa.${payload}.sig`
}

describe('adminSession', () => {
  it('reads role from JWT payload', () => {
    expect(readRoleFromToken(fakeJwt('admin'))).toBe('admin')
  })

  it('accepts only admin sessions', () => {
    expect(isAdminSession(fakeJwt('admin'))).toBe(true)
    expect(isAdminSession(fakeJwt('user'))).toBe(false)
    expect(isAdminSession(null)).toBe(false)
    expect(isAdminSession('not-a-jwt')).toBe(false)
  })
})
