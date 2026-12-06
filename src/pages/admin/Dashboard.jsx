
import {
  Bike,
  ClipboardList,
  Users,
  Wallet,
  ArrowUpRight,
} from 'lucide-react'

const statistics = [
  {
    title: 'Total Bookings',
    value: '128',
    change: '+12.5%',
    icon: ClipboardList,
  },
  {
    title: 'Total Bikes',
    value: '17',
    change: 'Across 3 categories',
    icon: Bike,
  },
  {
    title: 'Active Customers',
    value: '86',
    change: '+8.2%',
    icon: Users,
  },
  {
    title: 'Total Revenue',
    value: 'Rp4.850.000',
    change: '+15.3%',
    icon: Wallet,
  },
]

const recentBookings = [
  {
    id: 'DRJ-001',
    customer: 'Andi Saputra',
    bike: 'Mountain Bike',
    date: '25 Nov 2026',
    status: 'Confirmed',
  },
  {
    id: 'DRJ-002',
    customer: 'Budi Santoso',
    bike: 'City Bike',
    date: '25 Nov 2026',
    status: 'Pending',
  },
  {
    id: 'DRJ-003',
    customer: 'Citra Amelia',
    bike: 'Road Bike',
    date: '26 Nov 2026',
    status: 'Confirmed',
  },
  {
    id: 'DRJ-004',
    customer: 'Dimas Pratama',
    bike: 'Mountain Bike',
    date: '26 Nov 2026',
    status: 'Completed',
  },
]

const statusStyles = {
  Confirmed: 'bg-[#EEEEEE] text-[#222222]',
  Pending: 'bg-[#F5F5F5] text-[#777777]',
  Completed: 'bg-[#E5E5E5] text-[#333333]',
}

function Dashboard() {
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Welcome Section */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold tracking-wide text-[#777777]">
            OVERVIEW
          </p>

          <h1 className="mt-2 font-['Space_Grotesk'] text-3xl font-bold text-[#111111]">
            Welcome Back, Admin.
          </h1>

          <p className="mt-2 text-sm text-[#888888]">
            Here's what's happening with your rental business today.
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E5E5] bg-white px-4 py-3 text-sm text-[#555555]">
          {currentDate}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[#E5E5E5] bg-white p-5 transition hover:border-[#BBBBBB]"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#777777]">
                  {item.title}
                </p>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F1F1] text-[#222222]">
                  <Icon size={20} strokeWidth={1.8} />
                </div>
              </div>

              <h3 className="mt-5 font-['Space_Grotesk'] text-2xl font-bold text-[#111111]">
                {item.value}
              </h3>

              <div className="mt-3 flex items-center gap-1.5 text-xs">
                <ArrowUpRight
                  size={15}
                  className="text-[#555555]"
                />

                <span className="font-semibold text-[#555555]">
                  {item.change}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Bookings and Rental Overview */}
      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">

        {/* Recent Bookings */}
        <section className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white">
          <div className="flex items-center justify-between border-b border-[#EEEEEE] p-5">
            <div>
              <h2 className="font-['Space_Grotesk'] font-bold text-[#111111]">
                Recent Bookings
              </h2>

              <p className="mt-1 text-xs text-[#888888]">
                Latest customer reservations
              </p>
            </div>

            <button
              type="button"
              className="text-xs font-semibold text-[#333333] transition hover:text-black hover:underline"
            >
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-[#F7F7F7] text-[11px] uppercase tracking-wider text-[#888888]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Booking ID</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Bike</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EEEEEE] text-sm">
                {recentBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="transition hover:bg-[#FAFAFA]"
                  >
                    <td className="px-5 py-4 text-xs font-medium text-[#888888]">
                      {booking.id}
                    </td>

                    <td className="px-5 py-4 font-medium text-[#222222]">
                      {booking.customer}
                    </td>

                    <td className="px-5 py-4 text-[#666666]">
                      {booking.bike}
                    </td>

                    <td className="px-5 py-4 text-[#666666]">
                      {booking.date}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          statusStyles[booking.status]
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Today's Activity */}
        <section className="rounded-2xl bg-[#111111] p-6 text-white">
          <p className="text-xs font-semibold tracking-[0.18em] text-white/50">
            RENTAL OVERVIEW
          </p>

          <h2 className="mt-3 font-['Space_Grotesk'] text-2xl font-bold">
            Today's Activity
          </h2>

          <p className="mt-2 text-sm text-white/50">
            Overview of today's bicycle rentals.
          </p>

          <div className="mt-7 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/65">
                Bikes Rented
              </span>

              <span className="text-xl font-bold">
                8 / 17
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-white/15">
              <div className="h-full w-[47%] rounded-full bg-white" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs text-white/45">
                  Available
                </p>

                <p className="mt-2 text-2xl font-bold text-white">
                  9
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs text-white/45">
                  Rented
                </p>

                <p className="mt-2 text-2xl font-bold text-white">
                  8
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Information Notice */}
      <p className="text-xs text-[#888888]">
        Dashboard preview menggunakan data dummy. Informasi akan
        terhubung dengan database setelah tahap integrasi backend.
      </p>

    </div>
  )
}

export default Dashboard
