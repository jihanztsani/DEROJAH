
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import logo from '../../assets/logo hitam.png'

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Our Bikes', href: '#bikes' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'About Us', href: '#about' },
  ]

  return (
    <header className="absolute left-0 top-0 z-50 w-full">
      <nav className="relative mx-auto flex min-h-[104px] max-w-7xl items-center justify-between gap-6 px-6 py-5 lg:px-10">

        {/* LOGO */}
        <Link
          to="/"
          onClick={() => setIsOpen(false)}
          className="shrink-0 transition-opacity hover:opacity-80"
        >
          <img
            src={logo}
            alt="DEROJAH"
            className="h-10 w-64 object-contain object-left"
          />
        </Link>

        {/* DESKTOP NAVIGATION - CENTER */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 rounded-full border border-white/20 bg-black/20 px-7 py-3 backdrop-blur-md lg:flex">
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

        {/* DESKTOP BUTTON */}
        <a
          href="#bikes"
          className="hidden shrink-0 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#111111] transition hover:bg-[#DDDDDD] lg:block"
        >
          RENT A BIKE
        </a>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-full border border-white/20 p-2 text-white transition hover:bg-white/10 lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* MOBILE NAVIGATION */}
      {isOpen && (
        <div className="mx-6 rounded-xl border border-white/10 bg-[#111111] p-6 shadow-2xl lg:hidden">

          {/* MOBILE LOGO */}
          <div className="mb-6 border-b border-white/10 pb-5">
            <img
              src={logo}
              alt="DEROJAH"
              className="h-9 w-36 object-contain object-left"
            />
          </div>

          {/* MOBILE LINKS */}
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-sm font-medium text-white/75 transition hover:text-white"
              >
                {link.name}
              </a>
            ))}

            {/* MOBILE BUTTON */}
            <div className="border-t border-white/10 pt-5">
              <a
                href="#bikes"
                onClick={() => setIsOpen(false)}
                className="block rounded-full bg-white px-5 py-3 text-center text-sm font-bold text-[#111111] transition hover:bg-[#DDDDDD]"
              >
                RENT A BIKE
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
