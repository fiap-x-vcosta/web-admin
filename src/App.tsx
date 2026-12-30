import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { RequireAuth } from './auth/RequireAuth'
import { Layout } from './components/Layout'
import { LoginPage } from './pages/LoginPage'
import { PlanosPage } from './pages/PlanosPage'
import { UsuariosPage } from './pages/UsuariosPage'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      {
        path: 'usuarios',
        element: (
          <RequireAuth>
            <UsuariosPage />
          </RequireAuth>
        ),
      },
      {
        path: 'planos',
        element: (
          <RequireAuth>
            <PlanosPage />
          </RequireAuth>
        ),
      },
      { index: true, element: <Navigate to="/usuarios" replace /> },
      { path: '*', element: <Navigate to="/usuarios" replace /> },
    ],
  },
])

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
