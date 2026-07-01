import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import Layout from './components/layout/Layout'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import RequirementsPage from './pages/requirements/RequirementsPage'
import RequirementDetailPage from './pages/requirements/RequirementDetailPage'
import TestCasesPage from './pages/testcases/TestCasesPage'
import TestCaseDetailPage from './pages/testcases/TestCaseDetailPage'
import ExecutionsPage from './pages/execution/ExecutionsPage'
import ExecutionDetailPage from './pages/execution/ExecutionDetailPage'
import BugsPage from './pages/bugs/BugsPage'
import BugDetailPage from './pages/bugs/BugDetailPage'
import CoveragePage from './pages/coverage/CoveragePage'
import ChatPage from './pages/chat/ChatPage'
import ScreenshotPage from './pages/bugs/ScreenshotPage'
import ExportPage from './pages/export/ExportPage'
import ProfilePage from './pages/auth/ProfilePage'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  return !isAuthenticated ? <>{children}</> : <Navigate to="/" replace />
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" toastOptions={{
            className: 'dark:bg-gray-800 dark:text-white',
            duration: 4000,
          }} />
          <Routes>
            {/* Public */}
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
            <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />

            {/* Private */}
            <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="requirements" element={<RequirementsPage />} />
              <Route path="requirements/:id" element={<RequirementDetailPage />} />
              <Route path="test-cases" element={<TestCasesPage />} />
              <Route path="test-cases/:id" element={<TestCaseDetailPage />} />
              <Route path="executions" element={<ExecutionsPage />} />
              <Route path="executions/:id" element={<ExecutionDetailPage />} />
              <Route path="bugs" element={<BugsPage />} />
              <Route path="bugs/:id" element={<BugDetailPage />} />
              <Route path="screenshot" element={<ScreenshotPage />} />
              <Route path="coverage" element={<CoveragePage />} />
              <Route path="chat" element={<ChatPage />} />
              <Route path="export" element={<ExportPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
