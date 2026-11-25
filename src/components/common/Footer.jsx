
import {
  Bike,
  Globe,
  ArrowUpRight,
  MapPin,
  Clock,
} from 'lucide-react'

function Footer() {
  return (
    <footer className="bg-[#101A14] px-6 pb-8 pt-20 text-white lg:px-10">
      <div className="mx-auto max-w-7xl">

        <div className="grid gap-12 border-b border-white/10 pb-14 md:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div className="lg:col-span-2">
            <a href="#home" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C6F36B] text-[#17251D]">
                <Bike size={24} />
              </div>

              <span className="font-['Space_Grotesk'] text-3xl font-bold">
                DEROJAH<span className="text-[#C6F36B]">.</span>
              </span>
            </a>

            <p className="mt-6 max-w-sm text-sm leading-7 text-white/50">
              Explore more. Ride further. Experience the freedom
              of cycling with Derojah.
            </p>

            <a
              href="#bikes"
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#C6F36B] transition hover:text-white"
            >
              FIND YOUR RIDE
              <ArrowUpRight size={17} />
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-6 text-xs font-bold tracking-[0.25em] text-[#C6F36B]">
              QUICK LINKS
            </h3>

            <div className="flex flex-col gap-4">
              <a href="#home" className="text-sm text-white/60 transition hover:text-[#C6F36B]">Home</a>
              <a href="#bikes" className="text-sm text-white/60 transition hover:text-[#C6F36B]">Our Bikes</a>
              <a href="#how-it-works" className="text-sm text-white/60 transition hover:text-[#C6F36B]">How It Works</a>
              <a href="#about" className="text-sm text-white/60 transition hover:text-[#C6F36B]">About Us</a>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-6 text-xs font-bold tracking-[0.25em] text-[#C6F36B]">
              GET IN TOUCH
            </h3>

            <div className="flex flex-col gap-5">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-1 shrink-0 text-[#C6F36B]" />
                <p className="text-sm leading-6 text-white/60">
                  Derojah Rental Location
                  <br />
                  Location details coming soon
                </p>
              </div>

              <div className="flex items-start gap-3">
                <Clock size={18} className="mt-1 shrink-0 text-[#C6F36B]" />
                <p className="text-sm leading-6 text-white/60">
                  Operating Hours
                  <br />
                  Coming Soon
                </p>
              </div>

              <a
                href="#about"
                className="flex items-center gap-3 text-sm text-white/60 transition hover:text-[#C6F36B]"
              >
                <Globe size={18} className="text-[#C6F36B]" />
                Follow Derojah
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
            RIDE. EXPLORE. REPEAT.
          </p>
        </div>

      </div>
    </footer>
  )
}

export default Footer
