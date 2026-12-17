
import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardList,
  Bike,
  Settings,
  X,
  LogOut,
  ChevronRight,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'

const menuItems = [
  {
    name: 'Dashboard',
    path: '/admin',
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: 'Bookings',
    path: '/admin/bookings',
    icon: ClipboardList,
  },
  {
    name: 'Bike Management',
    path: '/admin/bikes',
    icon: Bike,
  },
]

function AdminSidebar({ isOpen, onClose, userEmail }) {
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    if (loggingOut) return

    setLoggingOut(true)

    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Gagal logout:', error)
      alert('Gagal keluar dari akun. Silakan coba lagi.')
      setLoggingOut(false)
      return
    }

    navigate('/admin/login', { replace: true })
  }

  const initials = userEmail
    ? userEmail.slice(0, 2).toUpperCase()
    : 'AD'

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50 flex h-screen w-[260px]
          flex-col bg-[#111111] text-white
          transition-transform duration-300 ease-in-out
          lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white text-lg font-bold text-[#111111]">
              D
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-wide">
                DEROJAH
              </h1>

              <p className="text-[10px] font-medium tracking-[0.2em] text-white/40">
                ADMIN PANEL
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-semibold tracking-[0.18em] text-white/35">
            MAIN MENU
          </p>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) => `
                    group flex items-center justify-between
                    rounded-lg px-3.5 py-3
                    transition-all duration-200
                    ${
                      isActive
                        ? 'bg-white text-[#111111]'
                        : 'text-white/55 hover:bg-white/10 hover:text-white'
                    }
                  `}
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-3">
                        <Icon size={19} strokeWidth={1.8} />
                        <span className="text-sm font-medium">
                          {item.name}
                        </span>
                      </div>

                      {isActive && (
                        <ChevronRight size={16} strokeWidth={2} />
                      )}
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>

          <div className="mt-9">
            <p className="mb-4 px-3 text-[10px] font-semibold tracking-[0.18em] text-white/35">
              PREFERENCES
            </p>

            <div className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3.5 py-3 text-white/30">
              <Settings size={19} strokeWidth={1.8} />

              <span className="text-sm font-medium">
                Settings
              </span>

              <span className="ml-auto rounded-md border border-white/10 px-2 py-1 text-[9px] font-medium text-white/35">
                SOON
              </span>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-[#111111]">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                Admin Derojah
              </p>

              <p className="mt-0.5 truncate text-[11px] text-white/40">
                {userEmail || 'Administrator'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-2 text-white/40 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <LogOut size={17} />
            </button>
          </div>

          <p className="mt-4 text-center text-[10px] text-white/25">
            © 2026 Derojah. All rights reserved.
          </p>
        </div>
      </aside>
    </>
  )
}

export default AdminSidebar
