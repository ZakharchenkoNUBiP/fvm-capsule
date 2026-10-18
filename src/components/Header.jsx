import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'

const links = [
  { to: '/', label: 'Про капсулу' },
  { to: '/bank', label: 'Банка спогадів' },
  { to: '/rules', label: 'Правила' },
]

export default function Header() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  const ctaTo = user ? '/cabinet' : '/auth'
  const ctaLabel = user ? 'Мій кабінет' : 'Авторизація / Реєстрація'

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-tint">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link to="/" onClick={close} className="flex items-center gap-3 min-w-0">
          <img src="/logo.png" alt="ФВМ" className="w-10 h-10 shrink-0 rounded-full object-cover" />
          <div className="leading-tight min-w-0">
            <div className="font-serif font-bold text-sm sm:text-base truncate">
              <span className="sm:hidden">ФВМ • Капсула часу</span>
              <span className="hidden sm:inline">Факультет ветеринарної медицини</span>
            </div>
            <div className="hidden sm:block text-xs text-muted">Студентська організація • Капсула часу</div>
          </div>
        </Link>

        <nav className="hidden md:flex gap-6 text-sm font-medium">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => (isActive ? 'text-brand' : 'text-ink hover:text-brand')}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <Link
          to={ctaTo}
          className="hidden md:inline-block px-4 py-2 rounded-xl bg-tint text-brand text-sm font-semibold hover:bg-brand hover:text-white transition"
        >
          {ctaLabel}
        </Link>

        <button
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Закрити меню' : 'Відкрити меню'}
          className="md:hidden w-10 h-10 grid place-items-center rounded-xl bg-tint text-brand"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-tint bg-white px-4 py-3 space-y-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={close}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-3 text-sm font-semibold ${
                  isActive ? 'bg-tint text-brand' : 'text-ink'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <Link
            to={ctaTo}
            onClick={close}
            className="block rounded-xl bg-brand text-white text-center text-sm font-semibold px-4 py-3 mt-2"
          >
            {ctaLabel}
          </Link>
        </div>
      )}
    </header>
  )
}