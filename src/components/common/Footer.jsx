
import {
  Globe,
  ArrowUpRight,
  MapPin,
  Clock,
  Phone,
  MessageCircle,
} from 'lucide-react'

import logo from '../../assets/logo hitam.png'

function Footer() {
  const phoneNumber = '6289563606037'

  return (
    <footer className="bg-[#111111] px-6 pb-8 pt-20 text-white lg:px-10">
      <div className="mx-auto max-w-7xl">

        <div className="grid gap-12 border-b border-white/10 pb-14 md:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div className="lg:col-span-2">
            <a href="#home" className="inline-flex items-center">
              <img
                src={logo}
                alt="DEROJAH"
                className="h-12 w-64 object-contain object-left"
              />
            </a>

            <p className="mt-6 max-w-sm text-sm leading-7 text-white/50">
              Explore more. Ride further. Experience the freedom
              of cycling with Derojah.
            </p>

            <a
              href="#bikes"
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-white transition hover:text-white/60"
            >
              FIND YOUR RIDE
              <ArrowUpRight size={17} />
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-6 text-xs font-bold tracking-[0.25em] text-white">
              QUICK LINKS
            </h3>

            <div className="flex flex-col gap-4">
              <a href="#home" className="text-sm text-white/60 transition hover:text-white">
                Home
              </a>

              <a href="#bikes" className="text-sm text-white/60 transition hover:text-white">
                Our Bikes
              </a>

              <a href="#how-it-works" className="text-sm text-white/60 transition hover:text-white">
                How It Works
              </a>

              <a href="#about" className="text-sm text-white/60 transition hover:text-white">
                About Us
              </a>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-6 text-xs font-bold tracking-[0.25em] text-white">
              GET IN TOUCH
            </h3>

            <div className="flex flex-col gap-5">

              {/* Address */}
              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-1 shrink-0 text-white" />

                <p className="text-sm leading-6 text-white/60">
                  Jl. Kuau No.2E,
                  <br />
                  Kp. Melayu, Sukajadi,
                  <br />
                  Pekanbaru, Riau 28122
                </p>
              </div>

              {/* Operating Hours */}
              <div className="flex items-start gap-3">
                <Clock size={18} className="mt-1 shrink-0 text-white" />

                <p className="text-sm leading-6 text-white/60">
                  Operating Hours
                  <br />
                  Everyday, 06.00–22.00 WIB
                </p>
              </div>

              {/* Phone */}
              <a
                href={`tel:+${phoneNumber}`}
                className="flex items-center gap-3 text-sm text-white/60 transition hover:text-white"
              >
                <Phone size={18} className="shrink-0 text-white" />
                0895-6360-6037
              </a>

              {/* WhatsApp */}
              <a
                href={`https://wa.me/${phoneNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm text-white/60 transition hover:text-white"
              >
                <MessageCircle size={18} className="shrink-0 text-white" />
                WhatsApp Derojah
                <ArrowUpRight size={14} />
              </a>

              
{/* Instagram */}
<a
  href="https://www.instagram.com/derojah.co?jplx=c2szYm5wMzQwbTNi"
  target="_blank"
  rel="noopener noreferrer"
  className="flex items-center gap-3 text-sm text-white/60 transition hover:text-white"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="shrink-0 text-white"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="18" cy="6" r="1" fill="currentColor" stroke="none" />
  </svg>

  @derojah.co
  <ArrowUpRight size={14} />
</a>


            </div>
          </div>

        </div>

        {/* Footer Bottom */}
        <div className="flex flex-col justify-between gap-4 pt-7 sm:flex-row sm:items-center">
          <p className="text-xs text-white/40">
            © {new Date().getFullYear()} Derojah. All rights reserved.
          </p>

          <p className="text-xs font-bold tracking-[0.2em] text-white/50">
            RENT. RIDE. REPAIR.
          </p>
        </div>

      </div>
    </footer>
  )
}

export default Footer
