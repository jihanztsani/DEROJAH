
import {
  ArrowUpRight,
  MapPin,
  Clock,
  Phone,
  MessageCircle,
} from 'lucide-react'

import logo from '../../assets/logo hitam.png'
import footerImage from '../../assets/footer.png'

function Footer() {
  const phoneNumber = '6289563606037'

  return (
    <footer className="bg-[#111111] px-6 pb-8 pt-20 text-white lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Bagian Utama Footer */}
        <div className="grid gap-12 border-b border-white/10 pb-14 md:grid-cols-2 lg:grid-cols-4">

          {/* Identitas Derojah */}
          <div className="lg:col-span-2">
            <a href="#home" className="inline-flex items-center">
              <img
                src={logo}
                alt="DEROJAH"
                className="h-12 w-64 object-contain object-left"
              />
            </a>

            <p className="mt-6 max-w-sm text-sm leading-7 text-white/50">
              Jelajahi lebih jauh, kayuh lebih bebas.
              Nikmati pengalaman bersepeda dan temukan
              keseruan di setiap perjalanan bersama Derojah.
            </p>

            <a
              href="#bikes"
              className="mt-7 inline-flex items-center gap-2 text-sm text-white transition hover:text-white/60"
            >
              TEMUKAN SEPEDAMU
              <ArrowUpRight size={17} />
            </a>

            {/* Ilustrasi Footer */}
            <div className="mt-5 w-full max-w-[260px] overflow-hidden">
              <img
                src={footerImage}
                alt="Ilustrasi Derojah"
                className="h-auto w-full object-contain opacity-85 transition duration-500 hover:opacity-100"
              />
            </div>
          </div>

          {/* Navigasi */}
          <div>
            <h3 className="mb-6 text-xs tracking-[0.25em] text-white">
              NAVIGASI
            </h3>

            <div className="flex flex-col gap-4">
              <a
                href="#home"
                className="text-sm text-white/60 transition hover:text-white"
              >
                Beranda
              </a>

              <a
                href="#bikes"
                className="text-sm text-white/60 transition hover:text-white"
              >
                Pilihan Sepeda
              </a>

              <a
                href="#how-it-works"
                className="text-sm text-white/60 transition hover:text-white"
              >
                Cara Penyewaan
              </a>

              <a
                href="#about"
                className="text-sm text-white/60 transition hover:text-white"
              >
                Tentang Kami
              </a>

              <a
                href="#location"
                className="text-sm text-white/60 transition hover:text-white"
              >
                Lokasi Kami
              </a>
            </div>
          </div>

          {/* Kontak */}
          <div>
            <h3 className="mb-6 text-xs tracking-[0.25em] text-white">
              HUBUNGI KAMI
            </h3>

            <div className="flex flex-col gap-5">

              {/* Alamat */}
              <div className="flex items-start gap-3">
                <MapPin
                  size={18}
                  className="mt-1 shrink-0 text-white"
                />

                <p className="text-sm leading-6 text-white/60">
                  Jl. Kuau No.2E,
                  <br />
                  Kp. Melayu, Sukajadi,
                  <br />
                  Pekanbaru, Riau 28122
                </p>
              </div>

              {/* Jam Operasional */}
              <div className="flex items-start gap-3">
                <Clock
                  size={18}
                  className="mt-1 shrink-0 text-white"
                />

                <p className="text-sm leading-6 text-white/60">
                  Jam Operasional
                  <br />
                  Setiap Hari, 06.00–22.00 WIB
                </p>
              </div>

              {/* Telepon */}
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
                <MessageCircle
                  size={18}
                  className="shrink-0 text-white"
                />

                Hubungi WhatsApp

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
                  <circle
                    cx="18"
                    cy="6"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>

                @derojah.co

                <ArrowUpRight size={14} />
              </a>

            </div>
          </div>

        </div>

        {/* Bagian Bawah Footer */}
        <div className="flex flex-col justify-between gap-4 pt-7 sm:flex-row sm:items-center">

          <p className="text-xs text-white/40">
            © {new Date().getFullYear()} Derojah. Hak cipta dilindungi.
          </p>

          <p className="text-xs tracking-[0.2em] text-white/50">
            RENT. RIDE. REPAIR.
          </p>

        </div>

      </div>
    </footer>
  )
}

export default Footer
