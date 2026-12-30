import { bffFetch, jsonBody } from './client'
import type { AuthResponse } from './types'

export async function login(email: string, senha: string): Promise<AuthResponse> {
  return bffFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    notifyOnUnauthorized: false,
    ...jsonBody({ email, senha }),
  })
}
