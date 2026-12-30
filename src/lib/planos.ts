import type { Plano } from '../api/types'

export function sortPlanosByPrioridade(planos: readonly Plano[]): Plano[] {
  return [...planos].sort((left, right) => {
    if (left.classePrioridade !== right.classePrioridade) {
      return left.classePrioridade - right.classePrioridade
    }
    return left.nome.localeCompare(right.nome)
  })
}
