
import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import AdminSidebar from '../admin/AdminSidebar'
import AdminHeader from '../admin/AdminHeader'

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#F5F5F5]">

      {/* Sidebar */}
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className="min-h-screen lg:pl-[260px]">

        {/* Header */}
        <AdminHeader
          onMenuClick={() => setSidebarOpen(true)}
        />

        {/* Page Content */}
        <main className="min-h-[calc(100vh-76px)] p-5 md:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  )
}

export default AdminLayout
