
import { ArrowUpRight } from 'lucide-react'

import alurPeminjaman from '../../assets/alur_peminjaman.png'

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-[#111111] py-24 lg:py-32"
    >
      {/* Judul Bagian */}
      <div className="mx-auto mb-12 flex max-w-7xl flex-col justify-between gap-8 px-6 lg:mb-16 lg:flex-row lg:items-end lg:px-10">
        <div>
          <div className="mb-6 flex items-center gap-3">
            <span className="h-px w-10 bg-white/50" />
            <p className="text-xs tracking-[0.3em] text-white/50">
              MUDAH DAN PRAKTIS
            </p>
          </div>

          <h2 className="max-w-3xl text-4xl leading-tight text-white sm:text-5xl lg:text-7xl">
            SEWA SEPEDA
            <br />
            <span className="text-white/35">JADI MUDAH.</span>
          </h2>
        </div>

        <div className="max-w-sm lg:pb-2">
          <p className="text-sm leading-7 text-white/60 sm:text-base">
            Mendapatkan pengalaman bersepeda kini semakin mudah.
            Pilih sepeda favoritmu, lakukan pemesanan, dan bersiaplah
            untuk menikmati perjalanan bersama Derojah.
          </p>
        </div>
      </div>

      {/* Ilustrasi Alur Penyewaan */}
      <div className="w-full">
        <div className="mb-4 flex items-center justify-between px-6 lg:px-10">
          <p className="text-[10px] tracking-[0.25em] text-white/40 sm:text-xs">
            CARA PENYEWAAN
          </p>

          <p className="text-[10px] tracking-[0.2em] text-white/40 sm:text-xs">
            01 — 02 — 03
          </p>
        </div>

        <img
          src={alurPeminjaman}
          alt="Tiga langkah proses penyewaan sepeda Derojah"
          className="block h-auto w-full"
        />

        <div className="mt-5 flex flex-col justify-between gap-3 px-6 sm:flex-row sm:items-center lg:px-10">
          <p className="text-xs leading-6 text-white/40 sm:text-sm">
            Mulai dari memilih sepeda hingga siap memulai perjalanan.
          </p>

          <p className="text-[10px] tracking-[0.2em] text-white/40">
            RENT. RIDE. REPAIR.
          </p>
        </div>
      </div>

      {/* Tombol Ajakan */}
      <div className="mx-auto mt-20 flex max-w-7xl flex-col justify-between gap-8 border-t border-white/10 px-6 pt-10 sm:flex-row sm:items-center lg:mt-24 lg:px-10">
        <div>
          <p className="mb-3 text-xs tracking-[0.25em] text-white/40">
            SIAP UNTUK PETUALANGAN BERIKUTNYA?
          </p>

          <h3 className="text-2xl leading-tight text-white sm:text-3xl lg:text-4xl">
            TEMUKAN SEPEDA PILIHANMU.
          </h3>
        </div>

        <a
          href="#bikes"
          className="group inline-flex w-fit items-center justify-center gap-4 rounded-full bg-white px-8 py-4 text-xs text-[#111111] transition duration-300 hover:bg-white/80"
        >
          LIHAT PILIHAN SEPEDA

          <ArrowUpRight
            size={18}
            className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
          />
        </a>
      </div>
    </section>
  )
}

export default HowItWorks
