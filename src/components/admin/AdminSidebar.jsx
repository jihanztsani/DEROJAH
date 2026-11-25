
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardList,
  Bike,
  Settings,
  X,
  LogOut,
  ChevronRight,
} from 'lucide-react'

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

function AdminSidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#101B14]/50 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 z-50 flex h-screen w-[260px]
          flex-col bg-[#17251D] text-white
          transition-transform duration-300 ease-in-out
          lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Brand */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C6F36B] font-['Space_Grotesk'] text-lg font-bold text-[#17251D]">
              D
            </div>

            <div>
              <h1 className="font-['Space_Grotesk'] text-lg font-bold tracking-wide">
                DEROJAH
              </h1>

              <p className="text-[10px] font-medium tracking-[0.2em] text-white/40">
                ADMIN PANEL
              </p>
            </div>
          </div>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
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
                    rounded-xl px-3.5 py-3
                    transition-all duration-200
                    ${
                      isActive
                        ? 'bg-[#C6F36B] text-[#17251D] shadow-sm'
                        : 'text-white/60 hover:bg-white/5 hover:text-white'
                    }
                  `}
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-3">
                        <Icon size={19} strokeWidth={2} />

                        <span className="text-sm font-medium">
                          {item.name}
                        </span>
                      </div>

                      {isActive && (
                        <ChevronRight size={16} strokeWidth={2.5} />
                      )}
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>

          {/* Settings */}
          <div className="mt-9">
            <p className="mb-4 px-3 text-[10px] font-semibold tracking-[0.18em] text-white/35">
              PREFERENCES
            </p>

            <div className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3.5 py-3 text-white/35">
              <Settings size={19} />

              <span className="text-sm font-medium">
                Settings
              </span>

              <span className="ml-auto rounded-md bg-white/5 px-2 py-1 text-[9px] font-medium">
                SOON
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Profile */}
        <div className="shrink-0 border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#304D38] text-sm font-bold text-[#C6F36B]">
              AD
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                Admin Derojah
              </p>

              <p className="mt-0.5 text-[11px] text-white/40">
                Administrator
              </p>
            </div>

            <button
              type="button"
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-2 text-white/40 transition hover:bg-white/10 hover:text-white"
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
