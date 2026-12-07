
import { ArrowLeft, Bike } from 'lucide-react'

function Bikes() {
  return (
    <main className="min-h-screen bg-[#F5F5F5]">

      {/* BAGIAN ATAS */}
      <header className="bg-[#111111] px-6 py-6 text-white lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <a href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#111111]">
              <Bike size={22} />
            </div>

            <span className="text-2xl font-bold">
              DEROJAH<span className="text-[#999999]">.</span>
            </span>
          </a>

          <a
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-white/70 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Kembali ke Beranda
          </a>

        </div>
      </header>

      {/* JUDUL HALAMAN */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

        <p className="text-xs font-bold tracking-[0.3em] text-[#777777]">
          TEMUKAN SEPEDA FAVORITMU
        </p>

        <h1 className="mt-5 text-5xl font-bold leading-tight tracking-tight text-[#111111] sm:text-6xl md:text-7xl">
          PILIHAN <span className="text-[#999999]">SEPEDA.</span>
        </h1>

        <p className="mt-6 max-w-xl text-base leading-8 text-[#777777]">
          Jelajahi koleksi sepeda Derojah dan temukan sepeda
          yang paling cocok untuk menemani perjalananmu.
        </p>

        {/* TEMPAT KATALOG */}
        <div className="mt-16 rounded-2xl border border-dashed border-[#CCCCCC] bg-white px-6 py-20 text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0F0F0] text-[#333333]">
            <Bike size={32} />
          </div>

          <h2 className="mt-5 text-2xl font-bold text-[#111111]">
            Koleksi Sepeda
          </h2>

          <p className="mt-3 text-sm text-[#888888]">
            Katalog sepeda kami akan ditampilkan di sini.
          </p>

        </div>

      </section>

    </main>
  )
}

export default Bikes
