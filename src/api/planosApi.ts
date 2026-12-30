import { bffFetch, jsonBody } from './client'
import type { Plano, PlanoLimites } from './types'

export async function listPlanos(token: string): Promise<Plano[]> {
  return bffFetch<Plano[]>('/planos', { token })
}

export async function criarPlano(token: string, plano: Plano): Promise<Plano> {
  return bffFetch<Plano>('/planos', {
    method: 'POST',
    token,
    ...jsonBody(plano),
  })
}

export async function atualizarPlano(token: string, nome: string, limites: PlanoLimites): Promise<Plano> {
  return bffFetch<Plano>(`/planos/${encodeURIComponent(nome)}`, {
    method: 'PUT',
    token,
    ...jsonBody(limites),
  })
}

export async function excluirPlano(token: string, nome: string): Promise<void> {
  await bffFetch(`/planos/${encodeURIComponent(nome)}`, {
    method: 'DELETE',
    token,
  })
}
