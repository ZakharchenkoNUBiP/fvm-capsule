import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search, Archive, ShieldCheck, PlusCircle, X, FileText, User, Calendar, Flag,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'

const filters = ['Всі матеріали', 'Студентське життя', 'Цікаві моменти', 'Фото-архів']

const publicUrl = (path) =>
  supabase.storage.from('public-memories').getPublicUrl(path).data.publicUrl
const isImage = (path) => /\.(png|jpe?g|webp|gif)$/i.test(path)
const fileName = (path) => path.split('/').pop().replace(/^\d+_/, '')

export default function Bank() {
  const { user } = useAuth()

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState(filters[0])
  const [course, setCourse] = useState('all')
  const [selected, setSelected] = useState(null)
  const [reported, setReported] = useState({})

  useEffect(() => {
    supabase.rpc('get_public_memories').then(({ data, error }) => {
      if (error) setError('Не вдалося завантажити банку: ' + error.message)
      else setItems(data ?? [])
      setLoading(false)
    })
  }, [])

  // Закриття вікна по Esc і блокування прокрутки сторінки
  useEffect(() => {
    if (!selected) return
    const onKey = (e) => e.key === 'Escape' && setSelected(null)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [selected])

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return items.filter((i) =>
      (filter === filters[0] || i.category === filter) &&
      (course === 'all' || String(i.course) === course) &&
      (!s || (i.title + ' ' + i.body + ' ' + i.author).toLowerCase().includes(s))
    )
  }, [items, q, filter, course])

  async function report(m) {
    const reason = window.prompt('Чому ви скаржитесь на цей спогад?')
    if (!reason || !reason.trim()) return
    const { error } = await supabase
      .from('reports')
      .insert({ memory_id: m.id, reporter: user.id, reason: reason.trim().slice(0, 300) })

    if (error) {
      window.alert(
        error.code === '23505' ? 'Ви вже скаржились на цей спогад.' : 'Не вдалося надіслати: ' + error.message
      )
    } else {
      setReported((r) => ({ ...r, [m.id]: true }))
    }
  }

  return (
    <div>
      <div className="max-w-6xl mx-auto px-4 py-6 md:py-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 md:gap-6">
          <div className="max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-brand">
              Депозитарій цифрової спадщини
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-bold leading-tight">
              Банка студентських спогадів ФВМ
            </h1>
            <p className="mt-2 md:mt-3 text-sm text-muted">
              Спогади, якими студенти й випускники вирішили поділитися з усіма. Приватні листи
              тут не відображаються.
            </p>
          </div>

          <div className="self-end md:self-auto inline-flex items-center gap-3 bg-white rounded-2xl shadow-sm px-4 py-3 md:px-5 md:py-4">
            <Archive className="text-brand" size={20} />
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted">У банці</div>
              <div className="font-bold text-brand leading-tight">{items.length} спогадів</div>
            </div>
          </div>
        </div>

        <div className="mt-5 md:mt-8 bg-white rounded-2xl shadow-sm p-3 sm:p-4 space-y-3">
          <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                name="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Пошук спогадів…"
                className="w-full rounded-xl bg-tint/60 pl-10 pr-4 py-2.5 text-sm outline-none border border-transparent focus:border-brand focus:bg-white transition"
              />
            </div>
            <select
              name="course"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full sm:w-auto rounded-xl bg-tint/60 px-4 py-2.5 text-sm outline-none border border-transparent focus:border-brand"
            >
              <option value="all">Всі курси</option>
              {[1, 2, 3, 4, 5, 6].map((c) => (
                <option key={c} value={c}>{c} курс</option>
              ))}
            </select>
          </div>

          <div className="-mx-3 sm:mx-0 px-3 sm:px-0 flex gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible pb-1 sm:pb-0 scrollbar-none [&::-webkit-scrollbar]:hidden">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  filter === f ? 'bg-brand text-white' : 'bg-tint/60 text-brand hover:bg-tint'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="mt-4 rounded-xl bg-red-50 text-red-700 text-sm px-4 py-3">{error}</div>}

        {loading ? (
          <div className="mt-6 md:mt-10 text-center text-muted">Завантаження…</div>
        ) : items.length === 0 ? (
          <div className="mt-6 md:mt-10 bg-white rounded-2xl shadow-sm p-6 md:p-10 text-center">
            <div className="font-bold">У банці поки порожньо</div>
            <p className="mt-2 text-sm text-muted">Станьте першим, хто поділиться спогадом із факультетом.</p>
            <Link
              to="/cabinet"
              className="mt-4 inline-block bg-brand text-white font-semibold rounded-xl px-5 py-2.5 hover:bg-brand-dark transition"
            >
              Написати спогад
            </Link>
          </div>
        ) : shown.length === 0 ? (
          <div className="mt-6 md:mt-10 text-center text-muted">
            Нічого не знайдено. Спробуйте змінити фільтри.
          </div>
        ) : (
          <div className="mt-5 md:mt-8 grid gap-4 md:gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((i) => {
              const photos = (i.files ?? []).filter(isImage)
              return (
                <article key={i.id} className="bg-white rounded-2xl shadow-md overflow-hidden flex flex-col">
                  {photos.length > 0 && (
                    <div className="relative h-44 sm:h-48 bg-tint">
                      <img
                        src={publicUrl(photos[0])}
                        alt=""
                        loading="lazy"
                        className="w-full h-full object-cover"
                        onError={(e) => (e.currentTarget.parentElement.style.display = 'none')}
                      />
                      {photos.length > 1 && (
                        <span className="absolute bottom-3 right-3 text-[10px] font-bold bg-black/60 text-white rounded-full px-2.5 py-1">
                          +{photos.length - 1} фото
                        </span>
                      )}
                    </div>
                  )}

                  <div className="p-4 sm:p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider">
                      <span className="text-brand bg-tint rounded-full px-3 py-1 truncate">{i.category}</span>
                      <span className="shrink-0 bg-accent text-white rounded px-2 py-0.5">{i.course} курс</span>
                    </div>

                    <h3 className="mt-3 sm:mt-4 font-bold leading-snug">{i.title}</h3>
                    <p className="mt-2 text-sm text-muted whitespace-pre-wrap line-clamp-4 flex-1">{i.body}</p>

                    <button
                      onClick={() => setSelected(i)}
                      className="mt-4 self-start rounded-xl bg-tint text-brand text-xs font-semibold px-4 py-2 hover:bg-brand hover:text-white transition"
                    >
                      Детальніше
                    </button>

                    <div className="mt-4 pt-3 border-t border-tint flex items-center justify-between gap-2 text-[11px] text-muted">
                      <span className="font-semibold text-ink truncate">{i.author}</span>
                      <span className="shrink-0">{new Date(i.created_at).toLocaleDateString('uk-UA')}</span>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <div className="mt-8 md:mt-12 rounded-3xl bg-linear-to-r from-brand to-brand-dark text-white p-6 md:p-10 flex flex-wrap items-center justify-between gap-5 md:gap-6">
          <div className="max-w-xl">
            <h2 className="text-xl md:text-3xl font-bold">Бажаєте додати власний спогад до банки?</h2>
            <p className="mt-2 text-sm text-white/80">
              Оберіть «Публічний» у кабінеті, і спогад одразу з’явиться тут.
            </p>
          </div>
          <Link
            to="/cabinet"
            className="inline-flex items-center gap-2 bg-white text-brand font-semibold rounded-xl px-5 py-3 hover:shadow-lg transition"
          >
            <PlusCircle size={18} /> Написати спогад
          </Link>
        </div>

        <div className="mt-4 md:mt-6 flex items-center gap-2 text-xs text-muted">
          <ShieldCheck size={14} className="text-brand shrink-0" /> Приватні спогади ніколи не потрапляють до банки.
        </div>
      </div>

      {/* МОДАЛЬНЕ ВІКНО «ДЕТАЛЬНІШЕ» */}
      {selected && (
        <div
          className="fixed inset-0 z-60 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white/95 backdrop-blur flex items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-tint">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider min-w-0">
                <span className="text-brand bg-tint rounded-full px-3 py-1 truncate">{selected.category}</span>
                <span className="shrink-0 bg-accent text-white rounded px-2 py-0.5">{selected.course} курс</span>
              </div>
              <button
                onClick={() => setSelected(null)}
                aria-label="Закрити"
                className="w-9 h-9 shrink-0 grid place-items-center rounded-full hover:bg-tint transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 sm:p-6 md:p-8">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold leading-tight">{selected.title}</h2>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <User size={13} /> <b className="text-ink">{selected.author}</b>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={13} /> {new Date(selected.created_at).toLocaleDateString('uk-UA')}
                </span>
              </div>

              <p className="mt-5 sm:mt-6 text-sm md:text-base leading-relaxed whitespace-pre-wrap">
                {selected.body}
              </p>

              {(selected.files ?? []).filter(isImage).length > 0 && (
                <div className="mt-5 sm:mt-6 grid gap-3 sm:grid-cols-2">
                  {(selected.files ?? []).filter(isImage).map((p) => (
                    <a key={p} href={publicUrl(p)} target="_blank" rel="noreferrer">
                      <img
                        src={publicUrl(p)}
                        alt=""
                        loading="lazy"
                        className="w-full h-52 sm:h-56 object-cover rounded-2xl hover:opacity-90 transition"
                      />
                    </a>
                  ))}
                </div>
              )}

              {(selected.files ?? []).filter((p) => !isImage(p)).length > 0 && (
                <div className="mt-5 sm:mt-6 space-y-2">
                  {(selected.files ?? []).filter((p) => !isImage(p)).map((p) => (
                    <a
                      key={p}
                      href={publicUrl(p)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 bg-tint/60 rounded-xl px-4 py-3 text-sm font-semibold text-brand hover:bg-tint transition"
                    >
                      <FileText size={16} /> <span className="truncate">{fileName(p)}</span>
                    </a>
                  ))}
                </div>
              )}

              {/* Скарга */}
              <div className="mt-6 pt-4 border-t border-tint text-xs text-muted">
                {reported[selected.id] ? (
                  'Дякуємо, скаргу надіслано.'
                ) : user ? (
                  <button
                    onClick={() => report(selected)}
                    className="inline-flex items-center gap-1.5 font-semibold hover:text-red-600 transition"
                  >
                    <Flag size={13} /> Поскаржитись
                  </button>
                ) : (
                  <Link to="/auth" className="underline">
                    Увійдіть, щоб поскаржитись
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}