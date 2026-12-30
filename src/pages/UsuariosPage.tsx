import { useCallback, useEffect, useState } from 'react'
import { BffApiError } from '../api/client'
import { listPlanos } from '../api/planosApi'
import type { Plano, UsuarioListItem } from '../api/types'
import { atribuirPlano, listUsuarios } from '../api/usuariosApi'
import { useAuth } from '../auth/useAuth'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Notice } from '../components/ui/Notice'
import { Page, PageHero } from '../components/ui/Page'
import { Pager } from '../components/ui/Pager'
import { formatDateTime } from '../lib/format'
import { sortPlanosByPrioridade } from '../lib/planos'

const PAGE_SIZE = 20
const EMAIL_DEBOUNCE_MS = 320

export function UsuariosPage() {
  const { token } = useAuth()
  const [emailDraft, setEmailDraft] = useState('')
  const [email, setEmail] = useState('')
  const [items, setItems] = useState<UsuarioListItem[]>([])
  const [planos, setPlanos] = useState<Plano[]>([])
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [prevCursor, setPrevCursor] = useState<string | null>(null)
  const [totalPages, setTotalPages] = useState(0)
  const [pageIndex, setPageIndex] = useState(0)
  const [bootLoading, setBootLoading] = useState(true)
  const [pageBusy, setPageBusy] = useState(false)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setEmail(emailDraft.trim())
    }, EMAIL_DEBOUNCE_MS)
    return () => window.clearTimeout(handle)
  }, [emailDraft])

  const loadPage = useCallback(
    async (cursor: string | null, index: number, mode: 'boot' | 'page') => {
      if (!token) {
        return
      }

      setError(null)
      if (mode === 'boot') {
        setBootLoading(true)
      } else {
        setPageBusy(true)
      }

      try {
        const [page, catalogo] = await Promise.all([
          listUsuarios(token, {
            limit: PAGE_SIZE,
            cursor,
            email: email || undefined,
          }),
          listPlanos(token),
        ])
        setItems(page.items)
        setPlanos(sortPlanosByPrioridade(catalogo))
        setDrafts(
          Object.fromEntries(page.items.map((item) => [item.userId, item.plano ?? ''])),
        )
        setNextCursor(page.nextCursor)
        setPrevCursor(page.prevCursor)
        setTotalPages(page.totalPages)
        setPageIndex(index)
      } catch (err) {
        if (err instanceof BffApiError && err.status === 401) {
          return
        }
        setError(err instanceof BffApiError ? err.message : 'Falha ao carregar os usuários.')
      } finally {
        setBootLoading(false)
        setPageBusy(false)
      }
    },
    [token, email],
  )

  useEffect(() => {
    void loadPage(null, 0, 'boot')
  }, [loadPage])

  async function onSave(item: UsuarioListItem) {
    if (!token) {
      return
    }
    const plano = drafts[item.userId]?.trim()
    if (!plano) {
      setError('Selecione um plano.')
      return
    }
    setSavingId(item.userId)
    setError(null)
    setNotice(null)
    try {
      await atribuirPlano(token, item.userId, plano)
      setItems((current) =>
        current.map((row) => (row.userId === item.userId ? { ...row, plano } : row)),
      )
      setNotice(`Plano de ${item.email} atualizado.`)
    } catch (err) {
      setError(err instanceof BffApiError ? err.message : 'Falha ao atribuir o plano.')
    } finally {
      setSavingId(null)
    }
  }

  const showPager =
    !bootLoading && (Boolean(prevCursor) || Boolean(nextCursor) || items.length > 0 || totalPages > 0)

  return (
    <Page>
      <PageHero
        title="Usuários"
        description="Lista contas, busca por e-mail e troca o plano vigente."
      />
      <section className="layout-stack">
        <div className="list-toolbar">
          <div className="list-toolbar-main">
            <label className="list-search">
              <span className="sr-only">Buscar por e-mail</span>
              <input
                type="search"
                placeholder="Buscar por e-mail"
                value={emailDraft}
                onChange={(event) => setEmailDraft(event.target.value)}
              />
            </label>
          </div>
        </div>

        {notice ? <Notice title="Atualizado">{notice}</Notice> : null}
        {error ? <p className="page-error">{error}</p> : null}
        {bootLoading ? <p className="muted">Carregando usuários…</p> : null}

        {!bootLoading && items.length === 0 ? (
          <EmptyState
            message={email ? 'Nenhum usuário com esse e-mail.' : 'Nenhum usuário encontrado.'}
          />
        ) : null}

        {!bootLoading && items.length > 0 ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>E-mail</th>
                  <th>Papel</th>
                  <th>Criado em</th>
                  <th>Plano</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const selected = drafts[item.userId] ?? item.plano ?? ''
                  const unchanged = selected === (item.plano ?? '')
                  const options =
                    item.plano && !planos.some((plano) => plano.nome === item.plano)
                      ? [...planos, { nome: item.plano } as Plano]
                      : planos
                  return (
                    <tr key={item.userId}>
                      <td>{item.email}</td>
                      <td>{item.role}</td>
                      <td>{formatDateTime(item.criadoEm)}</td>
                      <td>
                        <select
                          aria-label={`Plano de ${item.email}`}
                          value={selected}
                          disabled={savingId === item.userId}
                          onChange={(event) =>
                            setDrafts((current) => ({
                              ...current,
                              [item.userId]: event.target.value,
                            }))
                          }
                        >
                          {item.plano ? null : <option value="">Sem plano</option>}
                          {options.map((plano) => (
                            <option key={plano.nome} value={plano.nome}>
                              {plano.nome}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <div className="table-actions">
                          <Button
                            variant="soft"
                            disabled={
                              savingId === item.userId || unchanged || !selected
                            }
                            onClick={() => void onSave(item)}
                          >
                            {savingId === item.userId ? 'Salvando…' : 'Salvar'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : null}

        {showPager && items.length > 0 ? (
          <Pager
            page={pageIndex + 1}
            totalPages={totalPages}
            busy={pageBusy}
            hasPrev={Boolean(prevCursor)}
            hasNext={Boolean(nextCursor)}
            onPrev={() => {
              if (!prevCursor || pageBusy) {
                return
              }
              void loadPage(prevCursor, Math.max(0, pageIndex - 1), 'page')
            }}
            onNext={() => {
              if (!nextCursor || pageBusy) {
                return
              }
              void loadPage(nextCursor, pageIndex + 1, 'page')
            }}
          />
        ) : null}
      </section>
    </Page>
  )
}
