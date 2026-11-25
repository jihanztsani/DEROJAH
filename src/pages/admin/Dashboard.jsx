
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
          <p className="text-sm font-medium tracking-wide text-[#71806E]">
            OVERVIEW
          </p>

          <h1 className="mt-2 font-['Space_Grotesk'] text-3xl font-bold text-[#17251D]">
            Welcome Back, Admin.
          </h1>

          <p className="mt-2 text-sm text-[#899087]">
            Here's what's happening with your rental business today.
          </p>
        </div>

        <div className="rounded-xl border border-[#E0E3DA] bg-white px-4 py-3 text-sm text-[#596158]">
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
              className="rounded-2xl border border-[#E4E6DF] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#899087]">
                  {item.title}
                </p>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2E9] text-[#304D38]">
                  <Icon size={20} />
                </div>
              </div>

              <h3 className="mt-5 font-['Space_Grotesk'] text-2xl font-bold text-[#17251D]">
                {item.value}
              </h3>

              <div className="mt-3 flex items-center gap-1.5 text-xs">
                <ArrowUpRight
                  size={15}
                  className="text-[#54834A]"
                />

                <span className="font-semibold text-[#54834A]">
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
        <section className="overflow-hidden rounded-2xl border border-[#E4E6DF] bg-white">
          <div className="flex items-center justify-between border-b border-[#ECEEE8] p-5">
            <div>
              <h2 className="font-['Space_Grotesk'] font-bold text-[#17251D]">
                Recent Bookings
              </h2>

              <p className="mt-1 text-xs text-[#899087]">
                Latest customer reservations
              </p>
            </div>

            <button
              type="button"
              className="text-xs font-semibold text-[#304D38] hover:underline"
            >
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-[#F8F9F5] text-[11px] uppercase tracking-wider text-[#899087]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Booking ID</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Bike</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#ECEEE8] text-sm">
                {recentBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="px-5 py-4 text-xs font-medium text-[#899087]">
                      {booking.id}
                    </td>

                    <td className="px-5 py-4 font-medium text-[#252925]">
                      {booking.customer}
                    </td>

                    <td className="px-5 py-4 text-[#6B716B]">
                      {booking.bike}
                    </td>

                    <td className="px-5 py-4 text-[#6B716B]">
                      {booking.date}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          booking.status === 'Confirmed'
                            ? 'bg-[#EEF5E8] text-[#54834A]'
                            : booking.status === 'Pending'
                              ? 'bg-[#FFF4DD] text-[#A8751C]'
                              : 'bg-[#E9EDF4] text-[#53647C]'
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
        <section className="rounded-2xl bg-[#17251D] p-6 text-white">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#C6F36B]">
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

            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[47%] rounded-full bg-[#C6F36B]" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/5 p-4">
                <p className="text-xs text-white/45">
                  Available
                </p>

                <p className="mt-2 text-2xl font-bold text-[#C6F36B]">
                  9
                </p>
              </div>

              <div className="rounded-xl bg-white/5 p-4">
                <p className="text-xs text-white/45">
                  Rented
                </p>

                <p className="mt-2 text-2xl font-bold">
                  8
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Information Notice */}
      <p className="text-xs text-[#899087]">
        Dashboard preview menggunakan data dummy. Informasi akan
        terhubung dengan database setelah tahap integrasi backend.
      </p>
    </div>
  )
}

export default Dashboard
