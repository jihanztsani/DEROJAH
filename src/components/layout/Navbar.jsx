
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import logo from '../../assets/logo hitam.png'

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  const navLinks = [
    { name: 'Beranda', href: '/#home' },
    { name: 'Pilihan Sepeda', href: '/#bikes' },
    { name: 'Cara Penyewaan', href: '/#how-it-works' },
    { name: 'Tentang Kami', href: '/#about' },
  ]

  const closeMenu = () => setIsOpen(false)

  return (
    <header className="absolute left-0 top-0 z-50 w-full">
      <nav className="mx-auto flex min-h-[100px] max-w-7xl items-center justify-between gap-5 px-6 py-5 lg:px-10">

        {/* LOGO */}
        <Link
          to="/"
          onClick={closeMenu}
          className="shrink-0 transition-opacity hover:opacity-80"
        >
          <img
            src={logo}
            alt="DEROJAH"
            className="h-10 w-56 object-contain object-left"
          />
        </Link>

        {/* NAVIGASI DESKTOP */}
        <div className="hidden flex-1 items-center justify-center xl:flex">
          <div className="flex items-center gap-5 rounded-full border border-white/20 bg-black/30 px-6 py-3 backdrop-blur-md">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="whitespace-nowrap text-sm font-medium text-white/75 transition hover:text-white"
              >
                {link.name}
              </a>
            ))}
          </div>
        </div>

        {/* TOMBOL DESKTOP */}
        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          <Link
            to="/track-booking"
            className="whitespace-nowrap rounded-full border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Lacak Pesanan
          </Link>

          <a
            href="/#bikes"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white px-6 py-3 text-sm font-bold text-[#111111] transition hover:bg-[#DDDDDD]"
          >
            SEWA SEKARANG
            <ArrowUpRight size={16} />
          </a>
        </div>

        {/* TOMBOL MENU MOBILE */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-full border border-white/20 p-2 text-white transition hover:bg-white/10 xl:hidden"
          aria-label="Buka atau tutup navigasi"
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* NAVIGASI MOBILE */}
      {isOpen && (
        <div className="mx-6 rounded-xl border border-white/10 bg-[#111111] p-6 shadow-2xl xl:hidden">

          {/* LOGO MOBILE */}
          <div className="mb-6 border-b border-white/10 pb-5">
            <img
              src={logo}
              alt="DEROJAH"
              className="h-9 w-36 object-contain object-left"
            />
          </div>

          {/* MENU MOBILE */}
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={closeMenu}
                className="text-sm font-medium text-white/75 transition hover:text-white"
              >
                {link.name}
              </a>
            ))}

            {/* LACAK PESANAN */}
            <Link
              to="/track-booking"
              onClick={closeMenu}
              className="text-sm font-medium text-white/75 transition hover:text-white"
            >
              Lacak Pesanan
            </Link>

            {/* TOMBOL SEWA */}
            <a
              href="/#bikes"
              onClick={closeMenu}
              className="mt-1 block rounded-full bg-white px-5 py-3 text-center text-sm font-bold text-[#111111] transition hover:bg-[#DDDDDD]"
            >
              SEWA SEKARANG
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
