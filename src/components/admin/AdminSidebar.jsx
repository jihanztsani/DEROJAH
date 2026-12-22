
import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardList,
  Bike,
  X,
  LogOut,
  LoaderCircle,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'
import logo from '../../assets/logo hitam.png'

const menuItems = [
  {
    name: 'DASHBOARD',
    path: '/admin',
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: 'PESANAN',
    path: '/admin/bookings',
    icon: ClipboardList,
  },
  {
    name: 'KELOLA SEPEDA',
    path: '/admin/bikes',
    icon: Bike,
  },
]

function AdminSidebar({ isOpen, onClose, userEmail }) {
  const navigate = useNavigate()

  const [loggingOut, setLoggingOut] = useState(false)
  const [adminName, setAdminName] = useState('ADMINISTRATOR')
  const [email, setEmail] = useState(userEmail || '')

  useEffect(() => {
    let mounted = true

    const fetchAdminProfile = async () => {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser()

        if (authError) throw authError
        if (!user) return

        const { data, error } = await supabase
          .from('admin_users')
          .select('full_name, email')
          .eq('user_id', user.id)
          .maybeSingle()

        if (error) throw error
        if (!mounted) return

        setAdminName(
          (data?.full_name?.trim() || user.email || 'ADMINISTRATOR')
            .toUpperCase()
        )

        setEmail((data?.email || user.email || '').toUpperCase())
      } catch (error) {
        console.error('Gagal mengambil profil admin:', error)
      }
    }

    fetchAdminProfile()

    return () => {
      mounted = false
    }
  }, [userEmail])

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && isOpen) {
        onClose?.()
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose])

  const handleLogout = async () => {
    if (loggingOut) return

    const confirmed = window.confirm(
      'APAKAH ANDA YAKIN INGIN KELUAR DARI AKUN ADMIN?'
    )

    if (!confirmed) return

    setLoggingOut(true)

    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error

      onClose?.()
      navigate('/admin/login', { replace: true })
    } catch (error) {
      console.error('Gagal logout:', error)
      alert('GAGAL KELUAR DARI AKUN. SILAKAN COBA LAGI.')
    } finally {
      setLoggingOut(false)
    }
  }

  const initials =
    adminName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase() || 'AD'

  return (
    <>
      {/* Overlay Mobile */}
      {isOpen && (
        <div
          onClick={onClose}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label="NAVIGASI ADMIN"
        className={`
          fixed left-0 top-0 z-50
          flex h-screen w-[260px] flex-col
          bg-[#111111] text-white
          transition-transform duration-300
          lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo */}
        <div className="relative flex h-[76px] shrink-0 items-center justify-center border-b border-white/10 px-6">
          <img
            src={logo}
            alt="LOGO DEROJAH"
            className="max-h-12 max-w-[170px] object-contain"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="TUTUP SIDEBAR"
            className="absolute right-4 rounded-lg p-2 text-white/50 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigasi */}
        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold tracking-wider text-white/40">
            MENU UTAMA
          </p>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) => `
                    flex items-center gap-3 rounded-lg px-3.5 py-3
                    transition
                    ${
                      isActive
                        ? 'bg-white text-[#111111]'
                        : 'text-white/60 hover:bg-white/10 hover:text-white'
                    }
                  `}
                >
                  <Icon size={19} strokeWidth={2} />

                  <span className="text-xs font-bold tracking-wide">
                    {item.name}
                  </span>
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* Identitas Admin */}
        <div className="shrink-0 border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-lg p-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-[#111111]">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold tracking-wide text-white">
                {adminName}
              </p>

              <p className="mt-1 truncate text-[9px] font-bold tracking-wide text-white/40">
                {email || 'ADMINISTRATOR'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="KELUAR DARI AKUN"
              title="KELUAR"
              className="rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
            >
              {loggingOut ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <LogOut size={17} />
              )}
            </button>
          </div>

          <p className="mt-4 text-center text-[9px] font-bold tracking-wide text-white/25">
            © 2026 DEROJAH. HAK CIPTA DILINDUNGI.
          </p>
        </div>
      </aside>
    </>
  )
}

export default AdminSidebar
