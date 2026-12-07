
import { ArrowUpRight, Bike, Compass, Sparkles } from 'lucide-react'

const features = [
  {
    icon: Bike,
    title: 'Sepeda Pilihan',
    description:
      'Beragam pilihan sepeda untuk menemani aktivitas dan gaya berkendaramu.',
  },
  {
    icon: Compass,
    title: 'Jelajahi Kota',
    description:
      'Nikmati suasana kota, temukan tempat baru, dan ciptakan cerita di setiap perjalanan.',
  },
  {
    icon: Sparkles,
    title: 'Gaya Tanpa Batas',
    description:
      'Lebih dari sekadar bersepeda. Ekspresikan gayamu dan nikmati setiap momennya.',
  },
]

function AboutSection() {
  return (
    <section id="about" className="bg-[#F5F5F5] px-6 py-24 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Main Content */}
        <div className="grid items-center gap-14 lg:grid-cols-2">

          {/* Image */}
          <div className="overflow-hidden rounded-xl">
            <img
              src="https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=85"
              alt="Aktivitas bersepeda"
              className="h-[420px] w-full object-cover transition duration-700 hover:scale-105 md:h-[540px]"
            />
          </div>

          {/* Text Content */}
          <div className="pt-4 lg:pt-0">
            <p className="mb-5 text-xs font-bold tracking-[0.3em] text-[#777777]">
              KENALAN DENGAN DEROJAH
            </p>

            <h2 className="text-4xl font-bold leading-tight text-[#111111] sm:text-5xl md:text-6xl">
              BAHAN
              <br />
              <span className="text-[#999999]">KALCERMU.</span>
            </h2>

            <p className="mt-7 text-base leading-8 text-[#666666]">
              Derojah adalah tempat penyewaan sepeda yang hadir
              untuk kamu yang ingin menikmati pengalaman bersepeda
              dengan cara yang lebih seru, santai, dan penuh gaya.
              Kami menyediakan pilihan sepeda untuk menemani
              berbagai aktivitas dan perjalananmu.
            </p>

            <p className="mt-4 text-base leading-8 text-[#666666]">
              Mau keliling kota pekanbaru, nongkrong bareng teman, mencari
              suasana baru, atau sekadar menikmati jalanan?
              Derojah siap jadi bagian dari setiap perjalananmu.
              Karena sepeda bukan cuma soal perjalanan,
              tetapi juga tentang gaya dan cerita yang kamu bawa.
            </p>

            <a
              href="#bikes"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#111111] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#333333]"
            >
              PILIH SEPEDAMU
              <ArrowUpRight size={18} />
            </a>
          </div>
        </div>

        {/* Features */}
        <div className="mt-28 grid gap-10 border-t border-[#DDDDDD] pt-12 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <div key={feature.title} className="flex gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white">
                  <Icon size={22} strokeWidth={1.8} />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[#111111]">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#777777]">
                    {feature.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}

export default AboutSection
