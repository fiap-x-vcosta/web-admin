import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

export function Layout() {
  const { isAuthenticated, logout } = useAuth()

  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to={isAuthenticated ? '/usuarios' : '/login'} className="brand" end>
          FIAP <span>X</span>
        </NavLink>
        {isAuthenticated ? (
          <nav className="nav" aria-label="Principal">
            <NavLink
              to="/usuarios"
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              Usuários
            </NavLink>
            <NavLink
              to="/planos"
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              Planos
            </NavLink>
            <button type="button" className="nav-item" onClick={logout}>
              Sair
            </button>
          </nav>
        ) : null}
      </header>
      <Outlet />
    </div>
  )
}
