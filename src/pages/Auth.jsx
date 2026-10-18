import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LogIn, UserPlus, User, Mail, Lock, ShieldCheck,
  Fingerprint, Users, BellRing, PawPrint, KeyRound, BadgeCheck, ChevronLeft,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
function Field({ icon: Icon, label, ...props }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold mb-1.5">
        {label} <span className="text-brand">*</span>
      </span>
      <div className="relative">
        <Icon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input
          {...props}
          className="w-full rounded-xl bg-tint/60 pl-11 pr-4 py-3 text-sm outline-none border border-transparent focus:border-brand focus:bg-white transition placeholder:text-muted/60"
        />
      </div>
    </label>
  )
}

const perks = [
  { icon: Fingerprint, title: 'Захищене зберігання', text: 'Надійне збереження фотографій, історій та студентських обіцянок.' },
  { icon: Users, title: 'Академічна синхронізація', text: 'Єдиний студентський архів із цифровою верифікацією резидента.' },
  { icon: BellRing, title: 'Сповіщення 2030', text: 'Персональне запрошення на офіційне відкриття капсули.' },
]

const bottom = [
  { icon: PawPrint, title: 'Спільний пет-архів', text: 'Кожен студент може завантажити фото своїх підопічних пацієнтів та перших клінічних операцій.' },
  { icon: KeyRound, title: 'Академічний ключ', text: 'Розкриття спільних файлів архіву можливе лише в день офіційного урочистого випуску 2030.' },
  { icon: BadgeCheck, title: 'Офіційний статус', text: 'Проєкт курується Студентською організацією та деканатом Факультету ветеринарної медицини.' },
]

export default function Auth() {
  const [mode, setMode] = useState('register') // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', agree: false })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const set = (k) => (e) =>
    setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

async function onSubmit(e) {
  e.preventDefault()
  setError('')

  if (mode === 'register') {
    if (form.name.trim().length < 3) return setError('Введіть повне ім’я (ПІБ).')
    if (form.password.length < 8) return setError('Пароль має містити щонайменше 8 символів.')
    if (form.password !== form.confirm) return setError('Паролі не збігаються.')
    if (!form.agree) return setError('Потрібна згода з регламентом збереження.')
  }
  if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Введіть коректну електронну пошту.')

  setLoading(true)

  if (mode === 'register') {
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.name.trim() } },
    })
    setLoading(false)
    if (error) return setError(translate(error.message))
    if (!data.session) {
      return setError('Акаунт створено. Підтвердіть пошту за листом і увійдіть.')
    }
  } else {
    const { error } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    })
    setLoading(false)
    if (error) return setError(translate(error.message))
  }

  navigate('/cabinet')
}

function translate(msg) {
  if (msg.includes('Invalid login')) return 'Невірна пошта або пароль.'
  if (msg.includes('already registered')) return 'Ця пошта вже зареєстрована. Спробуйте увійти.'
  if (msg.includes('rate limit')) return 'Забагато спроб. Зачекайте кілька хвилин.'
  return msg
}

  const isRegister = mode === 'register'

  return (
    <div className="bg-linear-to-b from-surface to-white">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* breadcrumb + status */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-muted">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-brand">
              <ChevronLeft size={14} /> Повернутися на головну
            </Link>
            <span>/</span>
            <span className="font-semibold text-brand">Академічний кабінет резидента</span>
          </div>
          <span className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-1.5 shadow-sm font-semibold uppercase tracking-wider text-[11px] text-brand">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Прийом спогадів 2024-2025 • відкрито
          </span>
        </div>

        {/* card */}
        <div className="mt-6 grid md:grid-cols-[0.9fr_1.1fr] rounded-3xl overflow-hidden shadow-2xl bg-white">
          {/* left blue panel */}
          <div className="bg-linear-to-br from-brand to-brand-dark text-white p-8 md:p-10">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="" className="w-12 h-12 rounded-full bg-white/20 object-cover"
                   onError={(e) => (e.currentTarget.style.display = 'none')} />
              <div>
                <div className="text-[11px] uppercase tracking-wider text-white/70">Офіційний портал</div>
                <div className="font-serif font-bold text-lg leading-tight">Студентська капсула часу</div>
              </div>
            </div>

            <p className="mt-6 text-sm text-white/85">
              Єдиний вхід до цифрового архіву Факультету ветеринарної медицини.
              Збережіть перші клінічні кейси, студентські спогади та послання
              до дня урочистого розпечатування у 2030 році.
            </p>

            <div className="mt-6 space-y-3">
              {perks.map((p) => (
                <div key={p.title} className="flex gap-3 bg-white/10 rounded-xl p-3">
                  <p.icon size={18} className="mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold">{p.title}</div>
                    <div className="text-xs text-white/75">{p.text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* right form */}
          <div className="p-6 md:p-10">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-tint/60">
              {[
                { id: 'login', label: 'Вхід до кабінету', icon: LogIn },
                { id: 'register', label: 'Реєстрація', icon: UserPlus },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => { setMode(t.id); setError('') }}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition ${
                    mode === t.id ? 'bg-white shadow text-brand' : 'text-muted hover:text-brand'
                  }`}
                >
                  <t.icon size={16} /> {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              {isRegister && (
                <Field icon={User} label="Повне ім’я (ПІБ)" type="text"
                       placeholder="Мельник Ярослав Ігорович" value={form.name} onChange={set('name')} />
              )}

              <Field icon={Mail} label="Електронна пошта" type="email"
                     placeholder="y.melnyk@stud.vetmed.ua" value={form.email} onChange={set('email')} />

              <div className={isRegister ? 'grid sm:grid-cols-2 gap-4' : ''}>
                <Field icon={Lock} label="Пароль" type="password"
                       placeholder="••••••••••••" value={form.password} onChange={set('password')} />
                {isRegister && (
                  <Field icon={ShieldCheck} label="Підтвердження пароля" type="password"
                         placeholder="••••••••••••" value={form.confirm} onChange={set('confirm')} />
                )}
              </div>

              {isRegister && (
                <label className="flex items-start gap-3 text-xs text-muted">
                  <input type="checkbox" checked={form.agree} onChange={set('agree')}
                         className="mt-0.5 w-4 h-4 accent-brand" />
                  <span>
                    Погоджуюсь із офіційним{' '}
                    <Link to="/rules" className="font-semibold text-brand underline">регламентом збереження</Link>{' '}
                    та конфіденційністю депонування матеріалів у капсулі до літа 2030 року.
                  </span>
                </label>
              )}

              {error && (
                <div className="rounded-xl bg-red-50 text-red-700 text-sm px-4 py-3">{error}</div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-brand text-white font-semibold shadow-lg shadow-brand/30 hover:bg-brand-dark transition disabled:opacity-60"
              >
                {isRegister ? <UserPlus size={18} /> : <LogIn size={18} />}
                {loading ? 'Зачекайте…' : isRegister ? 'Створити профіль резидента' : 'Увійти до кабінету'}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-brand" /> SSL 256-bit шифрування архіву
                </span>
                <span>
                  {isRegister ? 'Вже маєте доступ?' : 'Ще немає акаунта?'}{' '}
                  <button type="button" onClick={() => { setMode(isRegister ? 'login' : 'register'); setError('') }}
                          className="font-semibold text-brand">
                    {isRegister ? 'Увійти в кабінет' : 'Зареєструватися'}
                  </button>
                </span>
              </div>
            </form>
          </div>
        </div>

        {/* bottom cards */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {bottom.map((b) => (
            <div key={b.title} className="flex gap-3 bg-white rounded-2xl shadow-sm p-4">
              <div className="w-10 h-10 shrink-0 rounded-xl bg-tint text-brand grid place-items-center">
                <b.icon size={18} />
              </div>
              <div>
                <div className="text-sm font-bold">{b.title}</div>
                <div className="text-xs text-muted mt-1">{b.text}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}