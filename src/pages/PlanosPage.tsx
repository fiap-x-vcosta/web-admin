import { useEffect, useState, type FormEvent } from 'react'
import { BffApiError } from '../api/client'
import { atualizarPlano, criarPlano, excluirPlano, listPlanos } from '../api/planosApi'
import type { Plano } from '../api/types'
import { useAuth } from '../auth/useAuth'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { Field } from '../components/ui/Field'
import { Notice } from '../components/ui/Notice'
import { Page, PageHero } from '../components/ui/Page'
import { Panel, PanelHead } from '../components/ui/Panel'
import { parseNonNegativeInt, parsePositiveInt } from '../lib/format'
import { sortPlanosByPrioridade } from '../lib/planos'

const MAX_VIDEO_MB = 1024
const NOME_MAX = 64

type PlanoFormState = {
  nome: string
  maxUploadMbMes: string
  maxVideoMb: string
  maxZipsRetidosMb: string
  maxRetencaoDias: string
  classePrioridade: string
}

const EMPTY_FORM: PlanoFormState = {
  nome: '',
  maxUploadMbMes: '',
  maxVideoMb: '',
  maxZipsRetidosMb: '',
  maxRetencaoDias: '',
  classePrioridade: '0',
}

function fromPlano(plano: Plano): PlanoFormState {
  return {
    nome: plano.nome,
    maxUploadMbMes: String(plano.maxUploadMbMes),
    maxVideoMb: String(plano.maxVideoMb),
    maxZipsRetidosMb: String(plano.maxZipsRetidosMb),
    maxRetencaoDias: String(plano.maxRetencaoDias),
    classePrioridade: String(plano.classePrioridade),
  }
}

function parseForm(form: PlanoFormState, editing: boolean): Plano | string {
  const nome = form.nome.trim().toLowerCase()
  if (!editing && !nome) {
    return 'Informe o nome do plano.'
  }
  if (nome.length > NOME_MAX) {
    return `O nome do plano deve ter no máximo ${NOME_MAX} caracteres.`
  }

  const maxUploadMbMes = parsePositiveInt(form.maxUploadMbMes)
  const maxVideoMb = parsePositiveInt(form.maxVideoMb)
  const maxZipsRetidosMb = parsePositiveInt(form.maxZipsRetidosMb)
  const maxRetencaoDias = parsePositiveInt(form.maxRetencaoDias)
  const classePrioridade = parseNonNegativeInt(form.classePrioridade)

  if (
    maxUploadMbMes === null ||
    maxVideoMb === null ||
    maxZipsRetidosMb === null ||
    maxRetencaoDias === null
  ) {
    return 'Os limites de MB e retenção devem ser inteiros maiores que zero.'
  }
  if (maxVideoMb > MAX_VIDEO_MB) {
    return `maxVideoMb não pode exceder o teto técnico de ${MAX_VIDEO_MB} MB.`
  }
  if (classePrioridade === null) {
    return 'classePrioridade deve ser um inteiro ≥ 0.'
  }

  return {
    nome,
    maxUploadMbMes,
    maxVideoMb,
    maxZipsRetidosMb,
    maxRetencaoDias,
    classePrioridade,
  }
}

export function PlanosPage() {
  const { token } = useAuth()
  const [items, setItems] = useState<Plano[]>([])
  const [form, setForm] = useState<PlanoFormState>(EMPTY_FORM)
  const [editing, setEditing] = useState<string | null>(null)
  const [bootLoading, setBootLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Plano | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!token) {
      return
    }
    let cancelled = false
    void listPlanos(token)
      .then((planos) => {
        if (!cancelled) {
          setItems(sortPlanosByPrioridade(planos))
        }
      })
      .catch((err: unknown) => {
        if (cancelled) {
          return
        }
        if (err instanceof BffApiError && err.status === 401) {
          return
        }
        setError(err instanceof BffApiError ? err.message : 'Falha ao carregar os planos.')
      })
      .finally(() => {
        if (!cancelled) {
          setBootLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [token])

  function updateField<K extends keyof PlanoFormState>(key: K, value: PlanoFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function startEdit(plano: Plano) {
    setEditing(plano.nome)
    setForm(fromPlano(plano))
    setError(null)
    setNotice(null)
  }

  function resetForm() {
    setEditing(null)
    setForm(EMPTY_FORM)
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!token) {
      return
    }
    const parsed = parseForm(form, Boolean(editing))
    if (typeof parsed === 'string') {
      setError(parsed)
      return
    }
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      if (editing) {
        const updated = await atualizarPlano(token, editing, {
          maxUploadMbMes: parsed.maxUploadMbMes,
          maxVideoMb: parsed.maxVideoMb,
          maxZipsRetidosMb: parsed.maxZipsRetidosMb,
          maxRetencaoDias: parsed.maxRetencaoDias,
          classePrioridade: parsed.classePrioridade,
        })
        setItems((current) =>
          sortPlanosByPrioridade(
            current.map((item) => (item.nome === updated.nome ? updated : item)),
          ),
        )
        setNotice(`Plano ${updated.nome} atualizado.`)
      } else {
        const created = await criarPlano(token, parsed)
        setItems((current) => sortPlanosByPrioridade([...current, created]))
        setNotice(`Plano ${created.nome} criado.`)
      }
      resetForm()
    } catch (err) {
      setError(err instanceof BffApiError ? err.message : 'Falha ao salvar o plano.')
    } finally {
      setBusy(false)
    }
  }

  async function onDelete() {
    if (!token || !pendingDelete) {
      return
    }
    setDeleting(true)
    setError(null)
    setNotice(null)
    try {
      await excluirPlano(token, pendingDelete.nome)
      setItems((current) => current.filter((item) => item.nome !== pendingDelete.nome))
      if (editing === pendingDelete.nome) {
        resetForm()
      }
      setNotice(`Plano ${pendingDelete.nome} excluído.`)
      setPendingDelete(null)
    } catch (err) {
      setError(err instanceof BffApiError ? err.message : 'Falha ao excluir o plano.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Page>
      <PageHero
        title="Planos"
        description="Crie, edite e exclua planos com os cinco limites da oferta."
      />
      <div className="layout-stack">
        {notice ? <Notice title="Planos">{notice}</Notice> : null}
        {error ? <p className="page-error">{error}</p> : null}

        <Panel as="form" onSubmit={onSubmit}>
          <PanelHead
            title={editing ? `Editar ${editing}` : 'Novo plano'}
            description="Os limites valem para todos os usuários do plano."
          />
          <div className="plano-grid">
            <Field
              label="Nome"
              type="text"
              required
              maxLength={NOME_MAX}
              disabled={Boolean(editing) || busy}
              value={form.nome}
              onChange={(event) => updateField('nome', event.target.value)}
            />
            <Field
              label="Upload (MB/mês)"
              type="number"
              min={1}
              required
              disabled={busy}
              value={form.maxUploadMbMes}
              onChange={(event) => updateField('maxUploadMbMes', event.target.value)}
            />
            <Field
              label="Vídeo (MB)"
              type="number"
              min={1}
              max={MAX_VIDEO_MB}
              required
              disabled={busy}
              value={form.maxVideoMb}
              onChange={(event) => updateField('maxVideoMb', event.target.value)}
            />
            <Field
              label="Zips retidos (MB)"
              type="number"
              min={1}
              required
              disabled={busy}
              value={form.maxZipsRetidosMb}
              onChange={(event) => updateField('maxZipsRetidosMb', event.target.value)}
            />
            <Field
              label="Retenção (dias)"
              type="number"
              min={1}
              required
              disabled={busy}
              value={form.maxRetencaoDias}
              onChange={(event) => updateField('maxRetencaoDias', event.target.value)}
            />
            <Field
              label="Classe de prioridade"
              type="number"
              min={0}
              required
              disabled={busy}
              value={form.classePrioridade}
              onChange={(event) => updateField('classePrioridade', event.target.value)}
            />
          </div>
          <div className="form-actions">
            <Button type="submit" variant="primary" disabled={busy}>
              {busy ? 'Salvando…' : editing ? 'Salvar limites' : 'Criar plano'}
            </Button>
            {editing ? (
              <Button type="button" variant="ghost" disabled={busy} onClick={resetForm}>
                Cancelar
              </Button>
            ) : null}
          </div>
        </Panel>

        {bootLoading ? <p className="muted">Carregando planos…</p> : null}
        {!bootLoading && items.length === 0 ? (
          <EmptyState message="Nenhum plano cadastrado." />
        ) : null}
        {!bootLoading && items.length > 0 ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Upload/mês</th>
                  <th>Vídeo</th>
                  <th>Zips</th>
                  <th>Retenção</th>
                  <th>Prioridade</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((plano) => (
                  <tr key={plano.nome}>
                    <td>{plano.nome}</td>
                    <td>{plano.maxUploadMbMes} MB</td>
                    <td>{plano.maxVideoMb} MB</td>
                    <td>{plano.maxZipsRetidosMb} MB</td>
                    <td>{plano.maxRetencaoDias} d</td>
                    <td>{plano.classePrioridade}</td>
                    <td>
                      <div className="table-actions">
                        <Button variant="ghost" disabled={busy} onClick={() => startEdit(plano)}>
                          Editar
                        </Button>
                        <Button
                          variant="danger"
                          disabled={busy || deleting}
                          onClick={() => setPendingDelete(plano)}
                        >
                          Excluir
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Excluir plano"
        description={
          pendingDelete
            ? `O plano ${pendingDelete.nome} será removido. A API recusa a exclusão se houver assinante.`
            : ''
        }
        confirmLabel="Excluir"
        busy={deleting}
        onConfirm={() => void onDelete()}
        onCancel={() => {
          if (!deleting) {
            setPendingDelete(null)
          }
        }}
      />
    </Page>
  )
}
