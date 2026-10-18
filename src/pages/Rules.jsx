import { useState } from 'react'
import { Camera, PawPrint, Lock, Trash2, ChevronDown, MessageCircle, ShieldCheck } from 'lucide-react'

const rules = [
  {
    icon: Camera,
    title: 'Автентичність матеріалів',
    text: 'Приймаються лише власні тексти та фотографії зі студентського життя факультету.',
  },
  {
    icon: PawPrint,
    title: 'Етичність',
    text: 'Не публікуйте образи, персональні дані інших людей без їхньої згоди та шокуючий контент.',
  },
  {
    icon: Lock,
    title: 'Приватні та публічні',
    text: 'Приватний спогад закритий до обраної вами дати. Публічний одразу з’являється в банці спогадів.',
  },
  {
    icon: Trash2,
    title: 'Редагування й видалення',
    text: 'Зберігши спогад, змінити його не можна, але автор будь-коли може його видалити.',
  },
]

const faq = [
  {
    q: 'Хто може прочитати мій приватний спогад?',
    a: 'До обраної вами дати розпечатування текст не відображається в кабінеті, і прочитати його через сайт неможливо. Водночас технічні адміністратори платформи мають доступ до бази даних, тому не довіряйте капсулі надто особисті секрети та паролі.',
  },
  {
    q: 'Чим відрізняється публічний спогад від приватного?',
    a: 'Публічний одразу з’являється в банці спогадів, і його бачать усі відвідувачі сайту, навіть без реєстрації. Приватний бачите тільки ви після обраної дати розпечатування.',
  },
  {
    q: 'Чи можна видалити або змінити спогад?',
    a: 'Змінити збережений спогад не можна, але ви можете видалити його в особистому кабінеті. Публічний спогад після видалення одразу зникне з банки.',
  },
  {
    q: 'Які формати файлів підтримуються?',
    a: 'Зображення PNG та JPG, а також PDF-документи. Максимальний розмір одного файлу: 15 МБ. Фото публічних спогадів бачитиме кожен, хто має посилання, тому не завантажуйте документи з персональними даними.',
  },
  {
    q: 'Чи можна приховати своє ім’я?',
    a: 'Так. Публікуючи спогад у банку, зніміть позначку «Показувати моє ім’я», і підпис буде «Анонімно».',
  },
]

export default function Rules() {
  const [open, setOpen] = useState(0)

  return (
    <div>
      <div className="max-w-6xl mx-auto px-4 py-6 md:py-10">
        {/* Заголовок */}
        <div className="max-w-3xl">
          <span className="inline-block text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-brand bg-white rounded-full px-3 py-1.5 shadow-sm">
            Регламент • ФВМ
          </span>
          <h1 className="mt-3 md:mt-4 text-2xl sm:text-3xl md:text-5xl font-bold leading-tight">
            Правила збереження спогадів
          </h1>
          <p className="mt-3 md:mt-4 text-sm md:text-base text-muted">
            Коротко про те, що можна додавати до капсули, як працює приватність і що буде зі
            спогадами після збереження.
          </p>
        </div>

        {/* 4 правила */}
        <h2 className="mt-8 md:mt-14 text-xl md:text-2xl font-bold">4 ключові правила</h2>
        <div className="mt-4 md:mt-6 grid gap-3 md:gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {rules.map((r, i) => (
            <div
              key={r.title}
              className="relative flex gap-3 sm:block bg-white rounded-2xl shadow-sm md:shadow-md p-4 md:p-5"
            >
              <div className="w-10 h-10 shrink-0 rounded-xl bg-tint text-brand grid place-items-center">
                <r.icon size={18} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2 sm:mt-4">
                  <h3 className="font-bold text-[15px] leading-snug">{r.title}</h3>
                  <span className="text-xs font-bold text-muted/50 sm:absolute sm:top-4 sm:right-4">
                    0{i + 1}
                  </span>
                </div>
                <p className="mt-1.5 text-xs md:text-[13px] leading-relaxed text-muted">{r.text}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Гарантії */}
        <div className="mt-8 md:mt-12 rounded-3xl bg-linear-to-r from-brand to-brand-dark text-white p-5 sm:p-6 md:p-10">
          <div className="flex items-start gap-3 md:gap-4">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-white/15 grid place-items-center">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold leading-snug">
                Що ми гарантуємо, а що ні
              </h2>
              <p className="mt-2 md:mt-3 text-sm text-white/85 max-w-2xl leading-relaxed">
                Приватний спогад не можна прочитати через сайт до обраної дати: ні вам, ні іншим
                користувачам. Публічні спогади бачать усі. Адміністратори платформи технічно мають
                доступ до бази, тому не залишайте в капсулі паролі чи надто особисті дані.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-10 md:mt-16 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-brand">База знань</div>
          <h2 className="mt-2 text-2xl md:text-3xl font-bold">Часті питання</h2>
        </div>

        <div className="mt-5 md:mt-8 max-w-3xl mx-auto space-y-2.5 md:space-y-3">
          {faq.map((f, i) => (
            <div key={f.q} className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? -1 : i)}
                className="w-full flex items-center justify-between gap-3 px-4 md:px-5 py-3.5 md:py-4 text-left font-semibold text-sm"
              >
                <span>{f.q}</span>
                <ChevronDown
                  size={18}
                  className={`shrink-0 text-brand transition ${open === i ? 'rotate-180' : ''}`}
                />
              </button>
              {open === i && (
                <div className="px-4 md:px-5 pb-4 md:pb-5 text-sm leading-relaxed text-muted">{f.a}</div>
              )}
            </div>
          ))}
        </div>

        {/* Контакт */}
        <div className="mt-8 md:mt-12 max-w-3xl mx-auto bg-white rounded-2xl shadow-sm p-5 md:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="font-bold">Маєте додаткові запитання?</div>
            <div className="text-xs text-muted mt-1">
              Зверніться до Студентської ради ФВМ, і ми відповімо найближчим часом.
            </div>
          </div>
          <a
            href="https://mail.google.com/mail/?view=cm&fs=1&to=so.nules.vet@gmail.com&su=Запитання%20щодо%20капсули%20часу%20ФВМ"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-brand text-white font-semibold text-sm rounded-xl px-5 py-3 hover:bg-brand-dark transition"
          >
            <MessageCircle size={16} /> Написати нам
          </a>
        </div>
      </div>
    </div>
  )
}