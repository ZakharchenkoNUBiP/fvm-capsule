import { Link } from 'react-router-dom'
import { Mail, MapPin, Clock } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-4 md:mt-20 bg-white/60 backdrop-blur-md border-t border-white/70">
      <div className="max-w-6xl mx-auto px-5 py-6 md:py-12 grid gap-5 md:gap-8 md:grid-cols-3">
        {/* Про проєкт */}
        <div>
          <div className="font-serif font-bold text-lg">ФВМ • Капсула часу</div>
          <p className="text-sm text-muted mt-2 max-w-sm">
            Студентський архів пам’ятних подій та послань майбутнім поколінням
            ветеринарних лікарів.
          </p>
        </div>

        {/* Навігація */}
        <div>
          <div className="font-serif font-bold mb-2 md:mb-3">Навігація</div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 md:block md:space-y-2 text-sm text-muted">
            <li><Link to="/" className="hover:text-brand transition">Про капсулу</Link></li>
            <li><Link to="/bank" className="hover:text-brand transition">Банка спогадів</Link></li>
            <li><Link to="/rules" className="hover:text-brand transition">Правила</Link></li>
          </ul>
        </div>

        {/* Контакти */}
        <div>
          <div className="font-serif font-bold mb-2 md:mb-3">Контакти</div>
          <ul className="space-y-2.5 text-sm text-muted">
            <li className="flex items-start gap-2.5">
              <Mail size={15} className="mt-0.5 shrink-0 text-brand" />
              <a href="mailto:so.nules.vet@gmail.com" className="hover:text-brand transition">
                so.nules.vet@gmail.com
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin size={15} className="mt-0.5 shrink-0 text-brand" />
              <span>Сенат Студентської Організації, каб. 309</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock size={15} className="mt-0.5 shrink-0 text-brand" />
              <span>Пн-Пт: 08:30 - 16:00</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/70 text-[11px] sm:text-xs text-muted">
        <div className="max-w-6xl mx-auto px-5 py-4 text-center md:text-left">
          © Студентська організація ФВМ. Усі права захищено.
        </div>
      </div>
    </footer>
  )
}