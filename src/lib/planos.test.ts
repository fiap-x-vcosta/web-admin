import { describe, expect, it } from 'vitest'
import type { Plano } from '../api/types'
import { sortPlanosByPrioridade } from './planos'

function plano(nome: string, classePrioridade: number): Plano {
  return {
    nome,
    maxUploadMbMes: 1,
    maxVideoMb: 1,
    maxZipsRetidosMb: 1,
    maxRetencaoDias: 1,
    classePrioridade,
  }
}

describe('sortPlanosByPrioridade', () => {
  it('orders by classePrioridade ascending', () => {
    const ordered = sortPlanosByPrioridade([
      plano('minimo', 2),
      plano('maximo', 0),
      plano('padrao', 1),
    ])
    expect(ordered.map((item) => item.nome)).toEqual(['maximo', 'padrao', 'minimo'])
  })

  it('breaks ties by nome without mutating the source', () => {
    const source = [plano('zeta', 1), plano('alfa', 1)]
    const ordered = sortPlanosByPrioridade(source)
    expect(ordered.map((item) => item.nome)).toEqual(['alfa', 'zeta'])
    expect(source.map((item) => item.nome)).toEqual(['zeta', 'alfa'])
  })
})
