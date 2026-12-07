
import { MapPin, Navigation, ArrowUpRight } from 'lucide-react'

const address =
  'Jl. Kuau No.2E, Kp. Melayu, Sukajadi, Kota Pekanbaru, Riau 28122'

const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`

const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`

function LocationSection() {
  return (
    <section id="location" className="bg-[#F5F5F5] px-6 py-20 md:px-12 lg:px-20">
      <div className="mx-auto max-w-7xl">

        {/* Judul Bagian */}
        <div className="mb-10 max-w-xl">
          <p className="mb-3 text-xs font-bold tracking-[0.25em] text-[#777777]">
            TEMUKAN LOKASI KAMI
          </p>

          <h2 className="text-3xl font-bold text-[#111111] md:text-5xl">
            Kunjungi Lokasi Kami.
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-[#777777] md:text-base">
            Perjalanan serumu dimulai dari sini.
            Temukan lokasi Derojah dan bersiaplah untuk
            menjelajahi kota bersama sepeda pilihanmu.
          </p>
        </div>

        {/* Informasi Lokasi */}
        <div className="grid overflow-hidden rounded-xl border border-[#E5E5E5] bg-white md:grid-cols-[1.5fr_1fr]">

          {/* Google Maps */}
          <div className="min-h-[320px] bg-[#EEEEEE] md:min-h-[420px]">
            <iframe
              title="Lokasi Derojah"
              src={mapUrl}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '320px' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          {/* Informasi Alamat */}
          <div className="flex flex-col justify-center p-7 md:p-10">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#111111] text-white">
              <MapPin size={23} />
            </div>

            <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[#888888]">
              LOKASI KAMI
            </p>

            <h3 className="text-2xl font-bold text-[#111111]">
              Penyewaan Sepeda Derojah
            </h3>

            <p className="mt-4 text-sm leading-7 text-[#666666]">
              {address}
            </p>

            <div className="my-7 h-px bg-[#E5E5E5]" />

            <div className="flex items-center gap-2 text-sm text-[#555555]">
              <MapPin size={16} />
              <span className="font-medium">Pekanbaru, Riau</span>
            </div>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-[#111111] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#333333]"
            >
              <Navigation size={17} />
              Petunjuk Arah
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default LocationSection
