import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, FileText, TestTube2, Play, Bug, Shield,
  MessageSquare, Download, Camera, Moon, Sun, LogOut, User, ChevronLeft, Menu
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/requirements', icon: FileText, label: 'Requirements' },
  { to: '/test-cases', icon: TestTube2, label: 'Test Cases' },
  { to: '/executions', icon: Play, label: 'Test Execution' },
  { to: '/bugs', icon: Bug, label: 'Bug Reports' },
  { to: '/screenshot', icon: Camera, label: 'Screenshot Analyzer' },
  { to: '/coverage', icon: Shield, label: 'Coverage Checker' },
  { to: '/chat', icon: MessageSquare, label: 'AI Chat' },
  { to: '/export', icon: Download, label: 'Export' },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Sidebar */}
      <aside className={`flex flex-col border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>
        {/* Logo */}
        <div className="flex items-center justify-between px-4 h-14 border-b border-gray-200 dark:border-gray-800 shrink-0">
          {!collapsed && (
            <span className="font-bold text-primary-600 dark:text-primary-400 text-sm leading-tight">
              AI Tester<br />
              <span className="text-gray-400 font-normal text-xs">Assistant</span>
            </span>
          )}
          <button onClick={() => setCollapsed(c => !c)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500">
            {collapsed ? <Menu size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center' : ''}`
              }
              title={collapsed ? label : undefined}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="border-t border-gray-200 dark:border-gray-800 p-2 space-y-0.5 shrink-0">
          <button
            onClick={toggle}
            className={`sidebar-link w-full ${collapsed ? 'justify-center' : ''}`}
            title={collapsed ? 'Toggle theme' : undefined}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            {!collapsed && <span>Toggle Theme</span>}
          </button>
          <NavLink
            to="/profile"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center' : ''}`}
            title={collapsed ? 'Profile' : undefined}
          >
            <User size={18} />
            {!collapsed && <span>{user?.fullName || 'Profile'}</span>}
          </NavLink>
          <button
            onClick={handleLogout}
            className={`sidebar-link w-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 ${collapsed ? 'justify-center' : ''}`}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
