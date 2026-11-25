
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
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E5E7E0] bg-[#F3F2EA]/95 px-5 backdrop-blur-md md:px-8">

      {/* Left: Page Title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="rounded-lg p-2 text-[#252925] transition hover:bg-[#E8EAE3] lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#899087]">
            <span>DEROJAH</span>
            <span>/</span>
            <span>ADMIN</span>
            <span>/</span>
            <span className="text-[#304D38]">
              {currentPage.toUpperCase()}
            </span>
          </div>

          <h1 className="mt-1 font-['Space_Grotesk'] text-lg font-bold text-[#17251D]">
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
            className="relative rounded-full p-2.5 text-[#596158] transition hover:bg-[#E8EAE3]"
          >
            <Bell size={20} />

            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#C6F36B] ring-2 ring-[#F3F2EA]" />
          </button>

          {notificationOpen && (
            <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-[#E5E7E0] bg-white p-4 shadow-xl">
              <h3 className="text-sm font-semibold text-[#17251D]">
                Notifications
              </h3>

              <p className="mt-2 text-xs text-[#899087]">
                No new notifications.
              </p>
            </div>
          )}
        </div>

        <div className="hidden h-8 w-px bg-[#DDE0D8] sm:block" />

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
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#304D38] text-xs font-bold text-white">
              AD
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold text-[#252925]">
                Admin Derojah
              </p>

              <p className="text-[11px] text-[#899087]">
                Administrator
              </p>
            </div>

            <ChevronDown
              size={15}
              className={`hidden text-[#899087] transition sm:block ${
                profileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-12 z-50 w-48 overflow-hidden rounded-xl border border-[#E5E7E0] bg-white py-2 shadow-xl">
              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-[#596158] transition hover:bg-[#F3F5EF]"
              >
                <User size={16} />
                My Profile
              </button>

              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-[#596158] transition hover:bg-[#F3F5EF]"
              >
                <Settings size={16} />
                Settings
              </button>

              <div className="my-1 border-t border-[#ECEEE8]" />

              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={16} />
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
