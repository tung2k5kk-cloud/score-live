import { createBrowserRouter } from 'react-router-dom'
import { AdminMatchesPage } from '@/features/admin/pages/AdminMatchesPage'
import { ProtectedRoute } from '@/features/auth/ProtectedRoute'
import { StaffRoute } from '@/features/auth/StaffRoute'
import { AccountPage } from '@/features/auth/pages/AccountPage'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import { HomePage } from '@/features/home/HomePage'
import { PrivacyPage } from '@/features/legal/pages/PrivacyPage'
import { TermsPage } from '@/features/legal/pages/TermsPage'

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  { path: '/terms', element: <TermsPage /> },
  { path: '/privacy', element: <PrivacyPage /> },
  {
    element: <ProtectedRoute />,
    children: [{ path: '/account', element: <AccountPage /> }],
  },
  {
    element: <StaffRoute />,
    children: [{ path: '/admin', element: <AdminMatchesPage /> }],
  },
])
