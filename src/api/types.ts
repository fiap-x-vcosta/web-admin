export type AuthResponse = {
  token: string
}

export type UsuarioListItem = {
  userId: string
  email: string
  role: string
  criadoEm: string
  plano: string | null
}

export type UsuarioListResponse = {
  items: UsuarioListItem[]
  nextCursor: string | null
  prevCursor: string | null
  totalCount: number
  totalPages: number
  limit: number
}

export type ListUsuariosParams = {
  limit?: number
  cursor?: string | null
  email?: string
}

export type Plano = {
  nome: string
  maxUploadMbMes: number
  maxVideoMb: number
  maxZipsRetidosMb: number
  maxRetencaoDias: number
  classePrioridade: number
}

export type PlanoLimites = Omit<Plano, 'nome'>

export type ApiError = {
  status: number
  title: string
  detail?: string
}
