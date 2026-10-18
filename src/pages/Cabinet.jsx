import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronLeft, PenLine, Lock, Users, Mail, ImageIcon, Sparkles,
  UploadCloud, ShieldCheck, KeyRound, Download, Copy, X, CheckCircle2,
  Trash2, Pencil, Camera,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'

const categories = [
  { id: 'student', label: 'Студентське життя', icon: Users },
  { id: 'funny', label: 'Цікаві моменти', icon: Sparkles },
  { id: 'letter', label: 'Лист собі', icon: Mail },
  { id: 'photo', label: 'Фото-архів', icon: ImageIcon },
]

const COLUMNS = 'id, category, title, files, unlock_at, created_at, is_public, course'
const MAX_FILES = 3
const MAX_SIZE = 5 * 1024 * 1024

const isImage = (path) => /\.(png|jpe?g|webp|gif)$/i.test(path)
const publicUrl = (path) =>
  supabase.storage.from('public-memories').getPublicUrl(path).data.publicUrl

// Стискання фото в браузері: економить місце й трафік
async function compressImage(file) {
  if (!file.type.startsWith('image/')) return file
  try {
    const bmp = await createImageBitmap(file)
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
    const c = document.createElement('canvas')
    c.width = Math.round(bmp.width * scale)
    c.height = Math.round(bmp.height * scale)
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.8))
    if (!blob) return file
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
  } catch {
    return file
  }
}

// Мініатюра файлу, обраного у формі
function Thumb({ file, onRemove }) {
  const isImg = file.type.startsWith('image/')
  const [url, setUrl] = useState(null)

  useEffect(() => {
    if (!isImg) return
    const u = URL.createObjectURL(file)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [file, isImg])

  return (
    <li className="relative w-24 rounded-xl overflow-hidden bg-surface text-[10px]">
      {isImg ? (
        <img src={url} alt="" className="w-24 h-24 object-cover" />
      ) : (
        <div className="w-24 h-24 grid place-items-center font-bold text-brand">PDF</div>
      )}
      <div className="px-2 py-1 truncate">{file.name}</div>
      <button
        type="button"
        onClick={onRemove}
        aria-label="Прибрати файл"
        className="absolute top-1 right-1 w-6 h-6 grid place-items-center rounded-full bg-black/60 text-white"
      >
        <X size={12} />
      </button>
    </li>
  )
}

export default function Cabinet() {
  const { user, profile, signOut, reloadProfile } = useAuth()

  // Спогади й форма
  const [memories, setMemories] = useState([])
  const [category, setCategory] = useState('student')
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [showName, setShowName] = useState(true)
  const [course, setCourse] = useState('')
  const [unlockDate, setUnlockDate] = useState('')
  const [opened, setOpened] = useState({}) // id -> текст листа
  const [privatePhotos, setPrivatePhotos] = useState({}) // id -> [signedUrl]
  const [files, setFiles] = useState([])
  const [agree, setAgree] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)

  // Профіль
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState('')
  const [editCourse, setEditCourse] = useState('')
  const [profileMsg, setProfileMsg] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]

  const displayName = profile?.full_name || user?.email || ''
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  // Візуальний ідентифікатор архіву (з ID користувача)
  const key = user
    ? `FVM-${user.id.slice(0, 4)}-${user.id.slice(4, 8)}`.toUpperCase()
    : ''

  const privateMemories = memories.filter((m) => !m.is_public)
  const nearestUnlock = privateMemories.length
    ? new Date(Math.min(...privateMemories.map((m) => new Date(m.unlock_at)))).toLocaleDateString('uk-UA')
    : '—'

  // Підставляємо курс із профілю у форму спогаду
  useEffect(() => {
    if (profile?.course) setCourse((c) => c || String(profile.course))
  }, [profile])

  // Завантаження власних спогадів (текст закритий, його віддає лише read_memory)
  useEffect(() => {
    if (!user) return
    supabase
      .from('memories')
      .select(COLUMNS)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError('Не вдалося завантажити спогади: ' + error.message)
        else setMemories(data ?? [])
      })
  }, [user])

  /* ---------- Профіль ---------- */

  function startEdit() {
    setEditName(profile?.full_name || '')
    setEditCourse(profile?.course ? String(profile.course) : '')
    setProfileMsg('')
    setEditing(true)
  }

  async function saveProfile(e) {
    e.preventDefault()
    setProfileMsg('')
    if (editName.trim().length < 3) return setProfileMsg('Введіть повне ім’я (ПІБ).')

    setProfileSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: editName.trim(),
        course: editCourse ? Number(editCourse) : null,
      })
      .eq('id', user.id)
    setProfileSaving(false)

    if (error) return setProfileMsg('Не вдалося зберегти: ' + error.message)

    await reloadProfile()
    setEditing(false)
  }

  async function onAvatar(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setProfileMsg('')

    if (!/^image\/(png|jpeg|webp)$/.test(file.type))
      return setProfileMsg('Оберіть зображення PNG, JPG або WebP.')

    setAvatarUploading(true)
    const small = await compressImage(file)
    if (small.size > MAX_SIZE) {
      setAvatarUploading(false)
      return setProfileMsg('Фото завелике. Максимум 5 МБ.')
    }

    const path = `${user.id}/avatar_${Date.now()}.jpg`
    const { error: upErr } = await supabase.storage.from('avatars').upload(path, small)
    if (upErr) {
      setAvatarUploading(false)
      return setProfileMsg('Не вдалося завантажити фото: ' + upErr.message)
    }

    const url = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl
    const oldUrl = profile?.avatar_url

    const { error: dbErr } = await supabase
      .from('profiles')
      .update({ avatar_url: url })
      .eq('id', user.id)

    if (dbErr) {
      setAvatarUploading(false)
      return setProfileMsg('Не вдалося зберегти фото: ' + dbErr.message)
    }

    // Прибираємо попередню аватарку
    if (oldUrl && oldUrl.includes('/avatars/')) {
      const oldPath = decodeURIComponent(oldUrl.split('/avatars/')[1].split('?')[0])
      await supabase.storage.from('avatars').remove([oldPath])
    }

    await reloadProfile()
    setAvatarUploading(false)
  }

  async function removeAvatar() {
    const oldUrl = profile?.avatar_url
    if (!oldUrl) return
    setProfileMsg('')
    setAvatarUploading(true)

    const { error: dbErr } = await supabase
      .from('profiles')
      .update({ avatar_url: null })
      .eq('id', user.id)

    if (dbErr) {
      setAvatarUploading(false)
      return setProfileMsg('Не вдалося прибрати фото: ' + dbErr.message)
    }

    if (oldUrl.includes('/avatars/')) {
      const oldPath = decodeURIComponent(oldUrl.split('/avatars/')[1].split('?')[0])
      await supabase.storage.from('avatars').remove([oldPath])
    }

    await reloadProfile()
    setAvatarUploading(false)
  }

  /* ---------- Спогади ---------- */

  async function onFiles(e) {
    const picked = Array.from(e.target.files || [])
    e.target.value = ''
    setError('')

    const ready = await Promise.all(picked.map(compressImage))
    let ok = ready.filter((f) => f.size <= MAX_SIZE)
    if (ok.length !== ready.length) setError('Деякі файли більші за 5 МБ і були пропущені.')

    if (files.length + ok.length > MAX_FILES) {
      ok = ok.slice(0, Math.max(0, MAX_FILES - files.length))
      setError(`Можна додати не більше ${MAX_FILES} файлів.`)
    }
    setFiles((prev) => [...prev, ...ok])
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    if (title.trim().length < 3) return setError('Вкажіть тему спогаду.')
    if (text.trim().length < 10) return setError('Текст послання занадто короткий.')
    if (!course) return setError('Оберіть курс, на якому ви це пишете.')
    if (!isPublic && (!unlockDate || unlockDate < tomorrow))
      return setError('Оберіть дату розпечатування (не раніше завтрашнього дня).')
    if (!agree) return setError('Підтвердіть, що розумієте умови збереження.')

    setSaving(true)

    // 1. Завантаження файлів: публічні фото йдуть у публічне сховище
    const bucket = isPublic ? 'public-memories' : 'memories'
    const paths = []
    for (const f of files) {
      const safe = f.name.replace(/[^\w.-]/g, '_')
      const path = `${user.id}/${Date.now()}_${safe}`
      const { error: upErr } = await supabase.storage.from(bucket).upload(path, f)
      if (upErr) {
        // Прибираємо вже завантажене, щоб не лишати сміття
        if (paths.length) await supabase.storage.from(bucket).remove(paths)
        setSaving(false)
        return setError('Не вдалося завантажити файл: ' + upErr.message)
      }
      paths.push(path)
    }

    // 2. Запис спогаду в базу
    const label = categories.find((c) => c.id === category).label
    const { data, error: insErr } = await supabase
      .from('memories')
      .insert({
        user_id: user.id,
        category: label,
        title: title.trim(),
        body: text.trim(),
        files: paths,
        is_public: isPublic,
        show_name: showName,
        course: Number(course),
        ...(isPublic ? {} : { unlock_at: new Date(unlockDate + 'T00:00:00').toISOString() }),
      })
      .select(COLUMNS)
      .single()

    if (insErr) {
      if (paths.length) await supabase.storage.from(bucket).remove(paths)
      setSaving(false)
      return setError('Не вдалося зберегти: ' + insErr.message)
    }

    setSaving(false)
    setMemories([data, ...memories])
    setTitle(''); setText(''); setFiles([]); setAgree(false)
    setUnlockDate(''); setIsPublic(false)
    setCourse(profile?.course ? String(profile.course) : '')
    setDone(true)
    setTimeout(() => setDone(false), 3000)
  }

  async function openMemory(id) {
    setError('')
    const { data, error } = await supabase.rpc('read_memory', { memory_id: id })
    if (error) return setError(error.message)
    setOpened((o) => ({ ...o, [id]: data }))

    const mem = memories.find((x) => x.id === id)
    if (mem?.files?.length) {
      const { data: signed } = await supabase.storage
        .from('memories')
        .createSignedUrls(mem.files, 3600)
      setPrivatePhotos((p) => ({
        ...p,
        [id]: (signed ?? []).map((s) => s.signedUrl).filter(Boolean),
      }))
    }
  }

  async function deleteMemory(m) {
    const msg = m.is_public
      ? 'Видалити цей спогад? Він зникне з банки спогадів назавжди.'
      : 'Видалити цей запечатаний лист? Скасувати це неможливо.'
    if (!window.confirm(msg)) return

    setError('')
    const { error: delErr } = await supabase.from('memories').delete().eq('id', m.id)
    if (delErr) return setError('Не вдалося видалити: ' + delErr.message)

    // Файли видаляємо після запису; якщо не вийде, це не блокує видалення спогаду
    if (m.files?.length) {
      await supabase.storage
        .from(m.is_public ? 'public-memories' : 'memories')
        .remove(m.files)
    }

    setMemories((list) => list.filter((x) => x.id !== m.id))
  }

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(key)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* буфер обміну недоступний */
    }
  }

  /* ---------- Розмітка ---------- */

  const avatar = (
    <div className="relative shrink-0">
      {profile?.avatar_url ? (
        <img
          src={profile.avatar_url}
          alt=""
          className="w-16 h-16 rounded-full object-cover bg-tint"
        />
      ) : (
        <div className="w-16 h-16 rounded-full bg-brand text-white grid place-items-center font-serif font-bold text-xl">
          {initials}
        </div>
      )}
      {editing && (
        <label
          className="absolute -bottom-1 -right-1 w-7 h-7 grid place-items-center rounded-full bg-brand text-white cursor-pointer shadow hover:bg-brand-dark transition"
          title="Змінити фото"
        >
          <Camera size={14} />
          <input
            type="file"
            name="avatar"
            accept="image/png,image/jpeg,image/webp"
            onChange={onAvatar}
            className="hidden"
          />
        </label>
      )}
    </div>
  )

  return (
    <div>
      <div className="max-w-6xl mx-auto px-4 py-5 md:py-6">
        <div className="flex items-center gap-2 text-xs text-muted">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-brand">
            <ChevronLeft size={14} /> Головна
          </Link>
          <span>/</span>
          <span className="font-semibold text-brand">Академічний кабінет</span>
        </div>

        {/* PROFILE */}
        <div className="mt-4 md:mt-5 bg-white rounded-3xl shadow-md p-4 sm:p-5 md:p-6 flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            {avatar}

            {editing ? (
              <form onSubmit={saveProfile} className="space-y-2">
                <input
                  name="full_name"
                  autoComplete="name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Прізвище Ім’я По батькові"
                  className="w-72 max-w-full rounded-xl bg-tint/60 px-3 py-2 text-sm outline-none border border-transparent focus:border-brand focus:bg-white transition"
                />
                <select
                  name="course"
                  value={editCourse}
                  onChange={(e) => setEditCourse(e.target.value)}
                  className="block w-72 max-w-full rounded-xl bg-tint/60 px-3 py-2 text-sm outline-none"
                >
                  <option value="">Курс не вказано</option>
                  {[1, 2, 3, 4, 5, 6].map((c) => (
                    <option key={c} value={c}>{c} курс</option>
                  ))}
                </select>

                {avatarUploading && <div className="text-xs text-muted">Завантаження фото…</div>}
                {profile?.avatar_url && !avatarUploading && (
                  <button
                    type="button"
                    onClick={removeAvatar}
                    className="text-xs font-semibold text-red-600 hover:text-red-700"
                  >
                    Прибрати фото
                  </button>
                )}
                {profileMsg && <div className="text-xs text-red-600">{profileMsg}</div>}

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={profileSaving || avatarUploading}
                    className="rounded-xl bg-brand text-white text-xs font-semibold px-4 py-2 hover:bg-brand-dark transition disabled:opacity-60"
                  >
                    {profileSaving ? 'Збереження…' : 'Зберегти'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="rounded-xl bg-tint text-brand text-xs font-semibold px-4 py-2"
                  >
                    Готово
                  </button>
                </div>
              </form>
            ) : (
              <div className="min-w-0">
                <div className="font-serif font-bold text-lg sm:text-xl wrap-break-word">{displayName}</div>
                <div className="text-xs text-muted mt-1 break-all">
                  {user?.email}{profile?.course ? ` • ${profile.course} курс` : ''}
                </div>
                <div className="mt-1 flex items-center gap-4">
                  <button
                    onClick={startEdit}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand"
                  >
                    <Pencil size={12} /> Редагувати
                  </button>
                  <button onClick={signOut} className="text-xs font-semibold text-brand underline">
                    Вийти
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center w-full md:w-auto">
            <div className="rounded-2xl bg-tint px-2 sm:px-4 py-2">
              <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-muted">Спогадів</div>
              <div className="font-bold text-sm sm:text-base text-brand">{memories.length}</div>
            </div>
            <div className="rounded-2xl bg-accent-soft px-2 sm:px-4 py-2">
              <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-muted">Відкриття</div>
              <div className="font-bold text-sm sm:text-base text-accent">{nearestUnlock}</div>
            </div>
            <div className="rounded-2xl bg-tint px-2 sm:px-4 py-2">
              <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-muted">Публічних</div>
              <div className="font-bold text-sm sm:text-base text-brand">
                {memories.filter((m) => m.is_public).length}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 md:mt-6 grid gap-5 md:gap-6 lg:grid-cols-[1.4fr_1fr]">
          {/* NEW MEMORY FORM */}
          <form onSubmit={onSubmit} className="bg-white rounded-3xl shadow-md p-4 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2">
                <PenLine size={20} className="text-brand shrink-0" /> Написати новий спогад
              </h2>
              <span className="hidden sm:inline text-[11px] font-semibold uppercase tracking-wider bg-tint text-brand rounded-full px-3 py-1">
                Капсула часу
              </span>
            </div>

            <label className="block">
              <span className="block text-sm font-semibold mb-1.5">Тема / назва спогаду</span>
              <input
                name="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Наприклад: Моя перша лекція"
                className="w-full rounded-xl bg-tint/60 px-4 py-3 text-sm outline-none border border-transparent focus:border-brand focus:bg-white transition"
              />
            </label>

            <div>
              <span className="block text-sm font-semibold mb-1.5">Категорія спогаду</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl py-3 px-1 text-xs font-semibold text-center transition ${
                      category === c.id ? 'bg-brand text-white shadow' : 'bg-tint/60 text-muted hover:text-brand'
                    }`}
                  >
                    <c.icon size={18} /> {c.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="flex justify-between text-sm font-semibold mb-1.5">
                Текст послання
                <span className="text-xs font-normal text-muted">{text.length} символів</span>
              </span>
              <textarea
                name="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={6}
                placeholder="Опишіть подію, емоції чи послання, яке хочете зберегти…"
                className="w-full rounded-xl bg-tint/60 px-4 py-3 text-sm outline-none border border-transparent focus:border-brand focus:bg-white transition resize-y"
              />
            </label>

            {/* Приватність */}
            <div>
              <span className="block text-sm font-semibold mb-1.5">Хто може прочитати цей спогад?</span>
              <div className="grid sm:grid-cols-2 gap-2">
                {[
                  { v: false, t: 'Приватний', d: 'Запечатаний до обраної дати, бачите тільки ви' },
                  { v: true, t: 'Публічний', d: 'Одразу з’явиться в банці спогадів для всіх' },
                ].map((o) => (
                  <button
                    key={o.t}
                    type="button"
                    onClick={() => setIsPublic(o.v)}
                    className={`text-left rounded-xl p-3 transition ${
                      isPublic === o.v ? 'bg-brand text-white shadow' : 'bg-tint/60 text-ink hover:bg-tint'
                    }`}
                  >
                    <div className="text-sm font-semibold">{o.t}</div>
                    <div className={`text-xs mt-0.5 ${isPublic === o.v ? 'text-white/80' : 'text-muted'}`}>
                      {o.d}
                    </div>
                  </button>
                ))}
              </div>

              {isPublic && (
                <>
                  <label className="mt-3 flex items-center gap-2 text-xs text-muted">
                    <input
                      type="checkbox"
                      name="show_name"
                      checked={showName}
                      onChange={(e) => setShowName(e.target.checked)}
                      className="w-4 h-4 accent-brand"
                    />
                    Показувати моє ім’я (інакше підпис буде «Анонімно»)
                  </label>
                  <p className="mt-2 text-xs text-muted">
                    Фото й файли публічного спогаду бачитиме кожен, хто має посилання. Не завантажуйте
                    документи та фото з персональними даними.
                  </p>
                </>
              )}
            </div>

            {/* Курс */}
            <label className="block">
              <span className="block text-sm font-semibold mb-1.5">Курс, на якому ви це пишете</span>
              <select
                name="memory_course"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full rounded-xl bg-tint/60 px-4 py-3 text-sm outline-none border border-transparent focus:border-brand focus:bg-white transition"
              >
                <option value="">Оберіть курс</option>
                {[1, 2, 3, 4, 5, 6].map((c) => (
                  <option key={c} value={c}>{c} курс</option>
                ))}
              </select>
            </label>

            {/* Дата розпечатування (лише для приватних) */}
            {!isPublic && (
              <label className="block">
                <span className="block text-sm font-semibold mb-1.5">Дата розпечатування</span>
                <input
                  type="date"
                  name="unlock_date"
                  min={tomorrow}
                  value={unlockDate}
                  onChange={(e) => setUnlockDate(e.target.value)}
                  className="w-full rounded-xl bg-tint/60 px-4 py-3 text-sm outline-none border border-transparent focus:border-brand focus:bg-white transition"
                />
                <span className="block text-xs text-muted mt-1">
                  До цієї дати текст листа не відображається ні вам, ні іншим користувачам.
                </span>
              </label>
            )}

            <div>
              <span className="block text-sm font-semibold mb-1.5">Медіа-артефакти</span>
              <label className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-tint bg-surface px-4 py-6 sm:py-8 text-center cursor-pointer hover:border-brand transition">
                <UploadCloud className="text-brand" size={28} />
                <div className="text-sm font-semibold">Оберіть файли на пристрої</div>
                <div className="text-xs text-muted">PNG, JPG, PDF до 5 МБ, не більше {MAX_FILES} файлів</div>
                <input
                  type="file"
                  name="files"
                  multiple
                  accept="image/png,image/jpeg,application/pdf"
                  onChange={onFiles}
                  className="hidden"
                />
              </label>

              {files.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-3">
                  {files.map((f, i) => (
                    <Thumb key={i} file={f} onRemove={() => setFiles(files.filter((_, j) => j !== i))} />
                  ))}
                </ul>
              )}
            </div>

            <label className="flex items-start gap-3 text-xs text-muted">
              <input
                type="checkbox"
                name="agree"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="mt-0.5 w-4 h-4 shrink-0 accent-brand"
              />
              <span>
                Я розумію, що після збереження спогад неможливо відредагувати, але його можна видалити.
                Публічний спогад одразу побачать усі відвідувачі сайту.
              </span>
            </label>

            {error && <div className="rounded-xl bg-red-50 text-red-700 text-sm px-4 py-3">{error}</div>}
            {done && (
              <div className="rounded-xl bg-emerald-50 text-emerald-700 text-sm px-4 py-3 flex items-center gap-2">
                <CheckCircle2 size={16} /> Спогад збережено та додано до вашого архіву.
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-brand text-white font-semibold shadow-lg shadow-brand/30 hover:bg-brand-dark transition disabled:opacity-60"
            >
              <Lock size={18} />
              {saving ? 'Збереження…' : isPublic ? 'Опублікувати в банці спогадів' : 'Запечатати спогад'}
            </button>
          </form>

          {/* SAVED MEMORIES */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg sm:text-xl font-bold">Мої збережені спогади</h2>
              <span className="text-xs text-muted">{memories.length} збережено</span>
            </div>

            {memories.length === 0 && (
              <div className="bg-white rounded-2xl shadow-sm p-6 text-center text-sm text-muted">
                Тут з’являться ваші спогади.
              </div>
            )}

            {memories.map((m) => {
              const isOpen = new Date(m.unlock_at) <= new Date()
              return (
                <article key={m.id} className="bg-white rounded-2xl shadow-sm p-4">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider">
                    <span className="text-brand bg-tint rounded-full px-2.5 py-1 truncate">
                      {m.category}{m.course ? ` • ${m.course} курс` : ''}
                    </span>
                    <span className="shrink-0 inline-flex items-center gap-1 text-accent bg-accent-soft rounded-full px-2.5 py-1">
                      <Lock size={10} />
                      {m.is_public
                        ? 'Публічний'
                        : isOpen
                          ? 'Можна розпечатати'
                          : `До ${new Date(m.unlock_at).toLocaleDateString('uk-UA')}`}
                    </span>
                  </div>
                  <h3 className="mt-3 font-bold text-sm leading-snug">{m.title}</h3>

                  {m.is_public ? (
                    <p className="mt-2 text-xs text-muted">Цей спогад доступний у банці спогадів.</p>
                  ) : isOpen ? (
                    opened[m.id] ? (
                      <p className="mt-2 text-sm whitespace-pre-wrap">{opened[m.id]}</p>
                    ) : (
                      <button
                        onClick={() => openMemory(m.id)}
                        className="mt-2 text-xs font-semibold text-brand underline"
                      >
                        Розпечатати лист
                      </button>
                    )
                  ) : (
                    <p className="mt-2 text-xs text-muted">Текст прихований до дати розпечатування.</p>
                  )}

                  {m.is_public && m.files?.some(isImage) && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {m.files.filter(isImage).map((p) => (
                        <img
                          key={p}
                          src={publicUrl(p)}
                          alt=""
                          className="w-20 h-20 object-cover rounded-xl"
                          onError={(e) => (e.currentTarget.style.display = 'none')}
                        />
                      ))}
                    </div>
                  )}

                  {privatePhotos[m.id]?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {privatePhotos[m.id].map((u) => (
                        <img key={u} src={u} alt="" className="w-20 h-20 object-cover rounded-xl" />
                      ))}
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between text-[11px] text-muted">
                    <span>Збережено: {new Date(m.created_at).toLocaleDateString('uk-UA')}</span>
                    <button
                      onClick={() => deleteMemory(m)}
                      className="inline-flex items-center gap-1 font-semibold text-red-600 hover:text-red-700 transition"
                    >
                      <Trash2 size={13} /> Видалити
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </div>

        {/* KEY BLOCK */}
        <div className="mt-5 md:mt-6 rounded-3xl bg-tint p-5 sm:p-6 flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-11 h-11 shrink-0 rounded-xl bg-brand text-white grid place-items-center">
              <KeyRound size={20} />
            </div>
            <div className="min-w-0">
              <div className="font-serif font-bold text-lg flex items-center gap-2">
                Ідентифікатор архіву
                <ShieldCheck size={16} className="text-brand" />
              </div>
              <p className="text-xs text-muted mt-1 max-w-md">
                Ваш унікальний ідентифікатор архіву. Зберігайте його в надійному місці.
              </p>
              <code className="mt-3 inline-block bg-white rounded-lg px-3 py-2 text-xs font-mono break-all">
                {key}
              </code>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button className="inline-flex items-center gap-2 bg-white text-brand font-semibold text-sm rounded-xl px-4 py-2.5 shadow-sm hover:shadow-md transition">
              <Download size={16} /> Завантажити сертифікат
            </button>
            <button
              onClick={copyKey}
              className="inline-flex items-center gap-2 bg-brand text-white font-semibold text-sm rounded-xl px-4 py-2.5 hover:bg-brand-dark transition"
            >
              <Copy size={16} /> {copied ? 'Скопійовано' : 'Скопіювати'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}