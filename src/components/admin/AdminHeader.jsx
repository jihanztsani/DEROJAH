
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Menu,
  Bell,
  ChevronDown,
  LogOut,
  ClipboardList,
  X,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

function getInitials(name) {
  return (
    name
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase() || 'AD'
  )
}

function formatNotificationDate(date) {
  if (!date) return ''

  return new Date(date).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function AdminHeader({ onMenuClick }) {
  const location = useLocation()
  const navigate = useNavigate()

  const [notificationOpen, setNotificationOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [adminName, setAdminName] = useState('Administrator')
  const [adminEmail, setAdminEmail] = useState('')
  const [notifications, setNotifications] = useState([])
  const [loggingOut, setLoggingOut] = useState(false)

  const pageTitles = {
    '/admin': 'Dashboard',
    '/admin/bookings': 'Pesanan',
    '/admin/bikes': 'Kelola Sepeda',
  }

  const currentPage = pageTitles[location.pathname] || 'Admin'

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length

  // Mengambil identitas admin yang sedang login
  useEffect(() => {
    let mounted = true

    const fetchAdmin = async () => {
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
          data?.full_name?.trim() ||
          user.email ||
          'Administrator'
        )

        setAdminEmail(data?.email || user.email || '')
      } catch (error) {
        console.error('Gagal mengambil profil admin:', error)
      }
    }

    fetchAdmin()

    return () => {
      mounted = false
    }
  }, [])

  // Mendengarkan pesanan baru melalui Supabase Realtime
  useEffect(() => {
    const channel = supabase
      .channel('admin-new-bookings')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bookings',
        },
        (payload) => {
          const booking = payload.new

          setNotifications((previous) => [
            {
              id: booking.id,
              bookingCode: booking.booking_code || 'Pesanan Baru',
              createdAt: booking.created_at,
              read: false,
            },
            ...previous,
          ].slice(0, 20))
        }
      )
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR') {
          console.error('Gagal menghubungkan notifikasi Realtime.')
        }
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const handleNotificationClick = () => {
    const nextOpen = !notificationOpen

    setNotificationOpen(nextOpen)
    setProfileOpen(false)

    if (nextOpen) {
      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          read: true,
        }))
      )
    }
  }

  const handleLogout = async () => {
    if (loggingOut) return

    const confirmed = window.confirm(
      'Apakah Anda yakin ingin keluar dari akun admin?'
    )

    if (!confirmed) return

    setLoggingOut(true)

    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error

      navigate('/admin/login', { replace: true })
    } catch (error) {
      console.error('Gagal logout:', error)
      alert('Gagal keluar dari akun. Silakan coba lagi.')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E5E5E5] bg-white px-5 md:px-8">
      {/* Judul halaman */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Buka menu"
          className="rounded-lg p-2 text-[#171717] transition hover:bg-gray-100 lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div>
          <div className="flex items-center gap-2 text-[10px] font-medium tracking-wider text-gray-400">
            <span>DEROJAH</span>
            <span>/</span>
            <span>ADMIN</span>
            <span>/</span>
            <span className="text-[#171717]">
              {currentPage.toUpperCase()}
            </span>
          </div>

          <h1 className="mt-1 text-lg font-semibold text-[#111111]">
            {currentPage}
          </h1>
        </div>
      </div>

      {/* Aksi bagian kanan */}
      <div className="flex items-center gap-3 md:gap-5">
        {/* Notifikasi */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifikasi pesanan"
            aria-expanded={notificationOpen}
            onClick={handleNotificationClick}
            className="relative rounded-full p-2.5 text-gray-600 transition hover:bg-gray-100 hover:text-black"
          >
            <Bell size={19} strokeWidth={1.8} />

            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-semibold text-white ring-2 ring-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notificationOpen && (
            <div className="absolute right-0 top-12 z-50 w-[310px] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg sm:w-[350px]">
              <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">
                    Notifikasi
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-400">
                    Pesanan baru yang masuk
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setNotificationOpen(false)}
                  aria-label="Tutup notifikasi"
                  className="rounded-md p-1 text-gray-400 hover:bg-gray-100"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="max-h-[320px] overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className="border-b border-gray-100 px-4 py-3 last:border-0"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 rounded-full bg-gray-100 p-2 text-gray-700">
                          <ClipboardList size={16} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[#111111]">
                            Pesanan baru masuk
                          </p>

                          <p className="mt-1 break-all text-xs text-gray-500">
                            Kode: {item.bookingCode}
                          </p>

                          <p className="mt-1 text-[11px] text-gray-400">
                            {formatNotificationDate(item.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-10 text-center">
                    <Bell
                      size={22}
                      className="mx-auto text-gray-300"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      Belum ada notifikasi baru.
                    </p>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-100 px-4 py-3">
                <Link
                  to="/admin/bookings"
                  onClick={() => setNotificationOpen(false)}
                  className="text-xs font-medium text-[#111111] hover:underline"
                >
                  Lihat semua pesanan
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="hidden h-8 w-px bg-gray-200 sm:block" />

        {/* Profil admin */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen(!profileOpen)
              setNotificationOpen(false)
            }}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111111] text-xs font-semibold text-white">
              {getInitials(adminName)}
            </div>

            <div className="hidden max-w-[150px] text-left sm:block">
              <p className="truncate text-xs font-semibold text-[#171717]">
                {adminName}
              </p>
              <p className="text-[11px] text-gray-400">
                Administrator
              </p>
            </div>

            <ChevronDown
              size={15}
              className={`hidden text-gray-400 transition sm:block ${
                profileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
              <div className="border-b border-gray-100 px-4 py-3">
                <p className="truncate text-sm font-semibold text-[#111111]">
                  {adminName}
                </p>
                <p className="mt-1 break-all text-xs text-gray-500">
                  {adminEmail}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-red-600 disabled:opacity-50"
              >
                <LogOut size={16} />
                {loggingOut ? 'Keluar...' : 'Keluar dari akun'}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default AdminHeader
