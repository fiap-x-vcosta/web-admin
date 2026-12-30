import { bffFetch, jsonBody } from './client'
import type { ListUsuariosParams, UsuarioListResponse } from './types'

export async function listUsuarios(
  token: string,
  params: ListUsuariosParams = {},
): Promise<UsuarioListResponse> {
  const query = new URLSearchParams()
  query.set('limit', String(params.limit ?? 20))
  if (params.cursor) {
    query.set('cursor', params.cursor)
  }
  if (params.email?.trim()) {
    query.set('email', params.email.trim())
  }

  return bffFetch<UsuarioListResponse>(`/usuarios?${query}`, { token })
}

export async function atribuirPlano(token: string, userId: string, plano: string): Promise<void> {
  await bffFetch(`/usuarios/${userId}/plano`, {
    method: 'PUT',
    token,
    ...jsonBody({ plano }),
  })
}
