import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Lock, MailCheck, Users, PenLine, Archive, Quote } from 'lucide-react'
import { supabase } from '../lib/supabase'
import Countdown from '../components/Countdown'

const pillars = [
  {
    icon: Lock,
    title: 'Запечатування до обраної дати',
    text: 'Приватний лист залишається закритим до дати, яку ви обираєте самі. Публічні спогади одразу потрапляють у банку.',
  },
  {
    icon: Users,
    title: 'Спадкоємність поколінь лікарів',
    text: 'Можливість передати досвід, застереження та найтепліші слова підтримки тим першокурсникам, які займуть наші місця в лекційних аудиторіях.',
  },
  {
    icon: Archive,
    title: 'Цифровий архів альма-матер',
    text: 'Фіксація живого духу студентства: світлини з нічних чергувань, клінічні успіхи, викладацькі афоризми та вірність ветеринарній присязі.',
  },
]

export default function Home() {
  const [s, setS] = useState(null)

  useEffect(() => {
    supabase.rpc('get_capsule_stats').then(({ data }) => setS(data))
  }, [])

  const stats = [
    { icon: MailCheck, title: s?.sealed ?? '—', text: 'Запечатаних приватних листів', color: 'bg-tint text-brand' },
    { icon: Archive, title: s?.public ?? '—', text: 'Спогадів у банці', color: 'bg-tint text-brand' },
    { icon: Users, title: s?.authors ?? '—', text: 'Учасників проєкту', color: 'bg-accent-soft text-accent' },
  ]

  return (
    <>
      {/* HERO */}
      <section>
        <div className="max-w-6xl mx-auto px-4 pt-8 pb-6 md:pt-14 md:pb-10 text-center">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-brand bg-white rounded-full px-4 py-1.5 shadow-sm">
            Офіційний студентський проєкт • ФВМ
          </span>

          <h1 className="mt-6 text-4xl md:text-6xl font-bold leading-tight">
            Цифрова капсула часу
            <span className="block text-brand">факультету ветеринарної медицини</span>
          </h1>

          <p className="mt-6 max-w-2xl mx-auto text-muted">
            Залиш послання собі у майбутнє або поділися спогадом з усіма. Приватні листи
            запечатуються до обраної тобою дати, а публічні одразу з’являються в банці спогадів.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/cabinet"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand text-white font-semibold shadow-lg shadow-brand/30 hover:bg-brand-dark transition"
            >
              <PenLine size={18} /> Написати спогад
            </Link>
            <Link
              to="/bank"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-brand font-semibold shadow-sm hover:shadow-md transition"
            >
              <Archive size={18} /> Оглянути банку спогадів
            </Link>
          </div>
        </div>

        {/* STATS + COUNTDOWN */}
        <div className="max-w-6xl mx-auto px-4 pb-8 md:pb-16 grid gap-6 md:gap-8 lg:grid-cols-[320px_1fr] items-center">
          <div className="space-y-4 order-2 lg:order-1">
            {stats.map((st) => (
              <div key={st.text} className="bg-white rounded-2xl shadow-sm p-4 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl grid place-items-center ${st.color}`}>
                  <st.icon size={22} />
                </div>
                <div>
                  <div className="font-serif font-bold text-lg">{st.title}</div>
                  <div className="text-xs text-muted">{st.text}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="order-1 lg:order-2 bg-white rounded-3xl shadow-xl p-6 md:p-8">
            <div className="flex justify-center">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-brand bg-tint rounded-full px-4 py-1.5">
                <Lock size={13} />
                {s?.next_unlock
                  ? `Найближче розпечатування: ${new Date(s.next_unlock).toLocaleDateString('uk-UA')}`
                  : 'Очікуємо на перші запечатані листи'}
              </span>
            </div>

            <div className="my-6 h-64 rounded-2xl bg-linear-to-br from-tint to-surface grid place-items-center">
              <div className="w-36 h-36 rounded-full bg-white shadow-xl grid place-items-center text-center">
                <div>
                  <Lock className="mx-auto text-brand" size={34} />
                  <div className="mt-2 text-xs font-bold text-brand">ФВМ СЕЙФ</div>
                  <div className="text-[11px] text-muted">Капсула часу</div>
                </div>
              </div>
            </div>

            <div className="text-center text-xs uppercase tracking-wider font-semibold mb-3">
              Зворотний відлік до найближчого розпечатування
            </div>
            <Countdown target={s?.next_unlock} />
          </div>
        </div>
      </section>

      {/* MISSION */}
      <section className="max-w-6xl mx-auto px-4 pt-10 pb-6 md:py-16">
        <div className="text-center">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-brand">
            Наша місія та традиції
          </div>
          <h2 className="mt-3 text-3xl md:text-4xl font-bold">
            Збережемо пульс студентських років назавжди
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-muted">
            Капсула часу ФВМ об’єднує минуле, сьогодення та майбутнє ветеринарної
            медицини. Кожен лист — це частка нашої спільної альма-матер.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {pillars.map((p) => (
            <div key={p.title} className="bg-white rounded-2xl shadow-md p-6">
              <div className="w-11 h-11 rounded-xl bg-brand text-white grid place-items-center">
                <p.icon size={20} />
              </div>
              <h3 className="mt-4 text-lg font-bold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted">{p.text}</p>
            </div>
          ))}
        </div>

        {/* QUOTE */}
        <div className="mt-10 rounded-3xl bg-linear-to-r from-tint to-white shadow-md p-6 md:p-10 flex gap-6 items-center">
          <img
            src="/logo.png"
            alt=""
            className="hidden sm:block w-28 h-28 rounded-full object-cover bg-white"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
          <div>
            <Quote className="text-brand mb-2" size={22} />
            <p className="font-serif italic font-semibold text-lg md:text-xl">
              «Професія ветеринарного лікаря — це не просто диплом, це серце,
              віддане тим, хто не може сказати про свій біль людськими словами.
              Капсула часу збереже нашу студентську щирість та запал для тих,
              хто прийде після нас.»
            </p>
            <div className="mt-4 text-sm font-semibold text-brand">Ковтун Іван Ігорович</div>
            <div className="text-xs text-muted">Голова Сенату Студентської організації факультету ветеринарної медицини</div>
          </div>
        </div>
      </section>
    </>
  )
}