
import { ArrowDown, ArrowRight, Bike, MapPin } from 'lucide-react'

import Navbar from '../../components/layout/Navbar'
import BikeSection from '../../components/bikes/BikeSection'
import HowItWorks from '../../components/common/HowItWorks'
import AboutSection from '../../components/common/AboutSection'
import Footer from '../../components/common/Footer'
import LocationSection from '../../components/common/LocationSection'

function Home() {
  return (
    <main id="home" className="min-h-screen bg-[#17251D]">

      {/* =========================
          HERO SECTION
      ========================= */}
      <section className="relative flex min-h-screen items-center overflow-hidden">

        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1544191696-15693072b29b?auto=format&fit=crop&w=2200&q=85')",
          }}
        />

        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#101A14] via-[#101A14]/80 to-[#101A14]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101A14] via-transparent to-black/20" />

        {/* Navbar */}
        <Navbar />

        {/* Hero Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-16 pt-32 lg:px-10">

          <div className="max-w-3xl">

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#C6F36B]/30 bg-[#C6F36B]/10 px-4 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#C6F36B]" />

              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6F36B]">
                Your Next Ride Starts Here
              </span>
            </div>

            <h1 className="font-['Space_Grotesk'] text-6xl font-bold leading-[0.95] tracking-tight text-white sm:text-7xl md:text-8xl lg:text-9xl">
              RIDE
              <br />
              BEYOND
              <br />
              <span className="text-[#C6F36B]">LIMITS.</span>
            </h1>

            <p className="mt-8 max-w-lg text-base leading-8 text-white/70 md:text-lg">
              Discover new places, enjoy the journey, and experience
              the freedom of cycling. Your adventure starts with Derojah.
            </p>

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-wrap items-center gap-4">

              <a
                href="#bikes"
                className="group inline-flex items-center gap-3 rounded-full bg-[#C6F36B] px-7 py-4 text-sm font-bold text-[#17251D] transition hover:bg-white"
              >
                EXPLORE OUR BIKES

                <ArrowRight
                  size={18}
                  className="transition group-hover:translate-x-1"
                />
              </a>

              <a
                href="#how-it-works"
                className="rounded-full border border-white/30 px-7 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                HOW IT WORKS
              </a>

            </div>
          </div>

          {/* Bottom Information */}
          <div className="mt-20 flex flex-col gap-8 border-t border-white/20 pt-7 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-[#C6F36B]">
                <Bike size={21} />
              </div>

              <div>
                <p className="text-sm font-bold text-white">
                  Find Your Ride
                </p>

                <p className="text-xs text-white/50">
                  Choose your perfect bicycle
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-[#C6F36B]">
                <MapPin size={21} />
              </div>

              <div>
                <p className="text-sm font-bold text-white">
                  Pick Up & Ride
                </p>

                <p className="text-xs text-white/50">
                  Simple and convenient rental
                </p>
              </div>
            </div>

            <a
              href="#bikes"
              className="hidden items-center gap-3 text-xs font-bold tracking-[0.2em] text-white/60 transition hover:text-[#C6F36B] lg:flex"
            >
              SCROLL TO EXPLORE
              <ArrowDown size={16} />
            </a>

          </div>
        </div>
      </section>

      {/* =========================
          BIKE CATALOG SECTION
      ========================= */}
      <BikeSection />

      {/* =========================
          HOW IT WORKS SECTION
      ========================= */}
      <HowItWorks />

      {/* =========================
          ABOUT DEROJAH SECTION
      ========================= */}
      <AboutSection />

      {/* =========================
          LOCATION SECTION
      ========================= */}
      <LocationSection />

      {/* =========================
          FOOTER
      ========================= */}
      <Footer />

    </main>
  )
}

export default Home
