
import { MapPin, Navigation, ArrowUpRight } from 'lucide-react'

const address =
  'Jl. Kuau No.2E, Kp. Melayu, Sukajadi, Kota Pekanbaru, Riau 28122'

const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`

const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`

function LocationSection() {
  return (
    <section id="location" className="bg-[#F3F2EA] px-6 py-20 md:px-12 lg:px-20">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 max-w-xl">
          <p className="mb-3 text-xs font-bold tracking-[0.25em] text-[#304D38]">
            FIND US HERE
          </p>

          <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-[#17251D] md:text-5xl">
            Visit Our Location.
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-[#6B716B] md:text-base">
            Your next ride starts here. Find our location and get ready
            to explore with Derojah.
          </p>
        </div>

        {/* Location Content */}
        <div className="grid overflow-hidden rounded-2xl border border-[#DADDD4] bg-white md:grid-cols-[1.5fr_1fr]">
          {/* Google Maps */}
          <div className="min-h-[320px] bg-[#E8EAE3] md:min-h-[420px]">
            <iframe
              title="Derojah Location"
              src={mapUrl}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '320px' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          {/* Address Information */}
          <div className="flex flex-col justify-center p-7 md:p-10">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF0E5]">
              <MapPin size={23} className="text-[#304D38]" />
            </div>

            <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[#71806E]">
              OUR LOCATION
            </p>

            <h3 className="font-['Space_Grotesk'] text-2xl font-bold text-[#17251D]">
              Derojah Bicycle Rental
            </h3>

            <p className="mt-4 text-sm leading-7 text-[#6B716B]">
              {address}
            </p>

            <div className="my-7 h-px bg-[#E5E7E0]" />

            <div className="flex items-center gap-2 text-sm text-[#304D38]">
              <MapPin size={16} />
              <span className="font-medium">Pekanbaru, Riau</span>
            </div>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-[#17251D] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#304D38]"
            >
              <Navigation size={17} />
              Get Directions
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default LocationSection
