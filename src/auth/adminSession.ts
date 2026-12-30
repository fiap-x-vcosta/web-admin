const ADMIN_ROLE = 'admin'

export function readRoleFromToken(token: string): string | null {
  const parts = token.split('.')
  if (parts.length < 2 || !parts[1]) {
    return null
  }

  try {
    const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=')
    const payload = JSON.parse(atob(padded)) as { role?: unknown }
    return typeof payload.role === 'string' ? payload.role : null
  } catch {
    return null
  }
}

export function isAdminSession(token: string | null): boolean {
  if (!token) {
    return false
  }
  return readRoleFromToken(token) === ADMIN_ROLE
}
