import { useEffect, useState } from 'react'

function getLeft(target) {
  if (!target) return null
  const diff = Math.max(0, new Date(target) - new Date())
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

export default function Countdown({ target }) {
  const [t, setT] = useState(getLeft(target))

  useEffect(() => {
    setT(getLeft(target))
    const id = setInterval(() => setT(getLeft(target)), 1000)
    return () => clearInterval(id)
  }, [target])

  const items = [
    { v: t?.days, l: 'днів' },
    { v: t?.hours, l: 'годин' },
    { v: t?.minutes, l: 'хвилин' },
    { v: t?.seconds, l: 'секунд', accent: true },
  ]

  return (
<div className="grid grid-cols-4 gap-2 sm:gap-3">
  {items.map((i) => (
    <div key={i.l} className="bg-white rounded-xl shadow-sm py-3 text-center">
      <div className={`text-xl sm:text-2xl font-bold tabular-nums ${i.accent ? 'text-accent' : 'text-brand'}`}>
        {t ? String(i.v).padStart(2, '0') : '—'}
      </div>
      <div className="text-[9px] sm:text-[11px] uppercase tracking-wider text-muted">{i.l}</div>
    </div>
  ))}
</div>
  )
}