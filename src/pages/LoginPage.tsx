import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { BffApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { Button } from '../components/ui/Button'
import { Field } from '../components/ui/Field'
import { Page } from '../components/ui/Page'
import { Panel, PanelHead } from '../components/ui/Panel'

const SESSION_EXPIRED_KEY = 'fiap-x.admin.auth.session-expired'

export function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/usuarios'

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [error, setError] = useState<string | null>(() => {
    if (sessionStorage.getItem(SESSION_EXPIRED_KEY) === '1') {
      sessionStorage.removeItem(SESSION_EXPIRED_KEY)
      return 'Sessão expirada. Entre novamente.'
    }
    return null
  })
  const [busy, setBusy] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/usuarios" replace />
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await login(email.trim(), senha)
      navigate(from, { replace: true })
    } catch (err) {
      if (err instanceof BffApiError) {
        setError(err.message)
      } else if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Não foi possível entrar.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page variant="auth">
      <Panel as="form" className="auth-panel" onSubmit={onSubmit}>
        <PanelHead
          as="h1"
          title="Login"
          description="Acesse o backoffice do FIAP X."
        />
        <Field
          label="E-mail"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label="Senha"
          type="password"
          autoComplete="current-password"
          required
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
        {error ? <p className="form-error">{error}</p> : null}
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? 'Entrando…' : 'Entrar'}
        </Button>
      </Panel>
    </Page>
  )
}
