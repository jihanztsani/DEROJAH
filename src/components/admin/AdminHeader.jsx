
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  Menu,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
} from 'lucide-react'

function AdminHeader({ onMenuClick }) {
  const location = useLocation()

  const [notificationOpen, setNotificationOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const pageTitles = {
    '/admin': 'Dashboard',
    '/admin/bookings': 'Bookings',
    '/admin/bikes': 'Bike Management',
  }

  const currentPage = pageTitles[location.pathname] || 'Admin'

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E5E5E5] bg-white/95 px-5 backdrop-blur-md md:px-8">

      {/* Left: Page Title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="rounded-lg p-2 text-[#171717] transition hover:bg-[#F0F0F0] lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div>
          <div className="flex items-center gap-2 text-[10px] font-medium tracking-[0.12em] text-[#999999]">
            <span>DEROJAH</span>
            <span>/</span>
            <span>ADMIN</span>
            <span>/</span>
            <span className="text-[#171717]">
              {currentPage.toUpperCase()}
            </span>
          </div>

          <h1 className="mt-1 font-['Space_Grotesk'] text-lg font-bold text-[#111111]">
            {currentPage}
          </h1>
        </div>
      </div>

      {/* Right: Header Actions */}
      <div className="flex items-center gap-3 md:gap-5">

        {/* Notification */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => {
              setNotificationOpen(!notificationOpen)
              setProfileOpen(false)
            }}
            className="relative rounded-full p-2.5 text-[#555555] transition hover:bg-[#F0F0F0] hover:text-black"
          >
            <Bell size={19} strokeWidth={1.8} />

            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-black ring-2 ring-white" />
          </button>

          {notificationOpen && (
            <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-[#E5E5E5] bg-white p-4 shadow-[0_12px_35px_rgba(0,0,0,0.08)]">
              <h3 className="text-sm font-semibold text-[#111111]">
                Notifications
              </h3>

              <p className="mt-2 text-xs text-[#888888]">
                No new notifications.
              </p>
            </div>
          )}
        </div>

        <div className="hidden h-8 w-px bg-[#E5E5E5] sm:block" />

        {/* Admin Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen(!profileOpen)
              setNotificationOpen(false)
            }}
            className="flex items-center gap-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-white">
              AD
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold text-[#171717]">
                Admin Derojah
              </p>

              <p className="text-[11px] text-[#999999]">
                Administrator
              </p>
            </div>

            <ChevronDown
              size={15}
              className={`hidden text-[#888888] transition sm:block ${
                profileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-12 z-50 w-48 overflow-hidden rounded-xl border border-[#E5E5E5] bg-white py-2 shadow-[0_12px_35px_rgba(0,0,0,0.08)]">
              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-[#555555] transition hover:bg-[#F5F5F5] hover:text-black"
              >
                <User size={16} strokeWidth={1.8} />
                My Profile
              </button>

              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-[#555555] transition hover:bg-[#F5F5F5] hover:text-black"
              >
                <Settings size={16} strokeWidth={1.8} />
                Settings
              </button>

              <div className="my-1 border-t border-[#EEEEEE]" />

              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-[#555555] transition hover:bg-[#F5F5F5] hover:text-black"
              >
                <LogOut size={16} strokeWidth={1.8} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default AdminHeader
