import { useState, useEffect } from 'react'
import { subscribeHabits, addHabit, updateHabit, deleteHabit } from '../lib/db'
import { format, subDays, eachDayOfInterval, isSameDay, startOfMonth, endOfMonth, eachWeekOfInterval, startOfWeek, addDays, getDay } from 'date-fns'
import { ru } from 'date-fns/locale'

const today = new Date()
const todayStr = format(today, 'yyyy-MM-dd')

const COLORS = ['#667eea', '#f093fb', '#4CAF50', '#FF9800', '#00BCD4', '#F44336', '#9C27B0', '#FF5722']

export default function HabitsPage({ uid }) {
  const [habits, setHabits] = useState([])
  const [name, setName] = useState('')
  const [selectedHabit, setSelectedHabit] = useState(null)
  const [colorIdx, setColorIdx] = useState(0)
  const [view, setView] = useState('today') // 'today' | 'stats'

  useEffect(() => subscribeHabits(uid, setHabits), [uid])

  const add = async () => {
    if (!name.trim()) return
    await addHabit(uid, { name: name.trim(), completedDates: [], color: COLORS[colorIdx] })
    setName('')
  }

  const toggle = (h) => {
    const dates = h.completedDates || []
    const done = dates.includes(todayStr)
    const newDates = done ? dates.filter(d => d !== todayStr) : [...dates, todayStr]
    const streak = calcStreak(newDates)
    updateHabit(uid, h.id, { completedDates: newDates, streak })
  }

  const calcStreak = (dates) => {
    if (!dates.length) return 0
    let streak = 0
    let d = today
    while (true) {
      const s = format(d, 'yyyy-MM-dd')
      if (dates.includes(s)) { streak++; d = subDays(d, 1) }
      else break
    }
    return streak
  }

  const getLast30 = (h) => {
    const dates = h.completedDates || []
    return Array.from({ length: 30 }, (_, i) => {
      const d = subDays(today, 29 - i)
      return { date: d, done: dates.includes(format(d, 'yyyy-MM-dd')) }
    })
  }

  const getStats = (h) => {
    const dates = h.completedDates || []
    const streak = calcStreak(dates)
    const total = dates.length
    const last30 = getLast30(h).filter(d => d.done).length
    const rate = Math.round(last30 / 30 * 100)
    return { streak, total, last30, rate }
  }

  const doneToday = habits.filter(h => (h.completedDates || []).includes(todayStr)).length
  const allCount = habits.length

  return (
    <div>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes popIn { from{opacity:0;transform:scale(0.85)} to{opacity:1;transform:scale(1)} }
        .habit-card { transition: all 0.2s; }
        .habit-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.1) !important; }
        .day-dot { transition: all 0.15s; cursor: pointer; }
        .day-dot:hover { transform: scale(1.3); }
      `}</style>

      {/* Шапка прогресса */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        borderRadius: 20, padding: '20px 24px',
        marginBottom: 20, color: '#fff',
        animation: 'fadeUp 0.4s ease'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 4 }}>
              {format(today, 'EEEE, d MMMM', { locale: ru })}
            </div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>
              {doneToday} / {allCount}
            </div>
            <div style={{ fontSize: 13, opacity: 0.8 }}>привычек выполнено</div>
          </div>
          <div style={{ position: 'relative', width: 72, height: 72 }}>
            <svg width="72" height="72" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="36" cy="36" r="30" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="6" />
              <circle cx="36" cy="36" r="30" fill="none" stroke="#fff" strokeWidth="6"
                strokeDasharray={`${2*Math.PI*30}`}
                strokeDashoffset={`${2*Math.PI*30*(1-(allCount?doneToday/allCount:0))}`}
                strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.5s ease' }} />
            </svg>
            <div style={{
              position: 'absolute', inset: 0, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: 16, fontWeight: 800
            }}>
              {allCount ? Math.round(doneToday/allCount*100) : 0}%
            </div>
          </div>
        </div>
      </div>

      {/* Переключатель */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {[['today','📋 Сегодня'],['stats','📊 Статистика']].map(([v,l]) => (
          <button key={v} onClick={() => setView(v)} style={{
            padding: '7px 16px', borderRadius: 10, fontSize: 13, fontWeight: 500,
            background: view === v ? 'var(--accent)' : 'var(--bg2)',
            color: view === v ? '#fff' : 'var(--text2)',
            border: 'none', cursor: 'pointer'
          }}>{l}</button>
        ))}
      </div>

      {/* Добавить привычку */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <input value={name} onChange={e => setName(e.target.value)}
          placeholder="Новая привычка..." onKeyDown={e => e.key === 'Enter' && add()}
          style={{ flex: 1, borderRadius: 12 }} />
        <div style={{ display: 'flex', gap: 4 }}>
          {COLORS.slice(0,4).map((c,i) => (
            <div key={i} onClick={() => setColorIdx(i)} style={{
              width: 28, height: 28, borderRadius: '50%', background: c,
              border: colorIdx === i ? '3px solid var(--text)' : '2px solid transparent',
              cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0
            }} />
          ))}
        </div>
        <button onClick={add} style={{
          background: 'linear-gradient(135deg, #667eea, #764ba2)',
          color: '#fff', padding: '10px 16px', borderRadius: 12,
          border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 16
        }}>+</button>
      </div>

      {/* СЕГОДНЯ */}
      {view === 'today' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {habits.map((h, i) => {
            const done = (h.completedDates || []).includes(todayStr)
            const stats = getStats(h)
            const color = h.color || '#667eea'
            return (
              <div key={h.id} className="habit-card" style={{
                background: done ? color + '18' : 'var(--surface)',
                border: `1.5px solid ${done ? color : 'var(--border)'}`,
                borderRadius: 18, padding: '14px 18px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                animation: `fadeUp 0.3s ease ${i*0.05}s both`,
                cursor: 'pointer'
              }} onClick={() => setSelectedHabit(selectedHabit?.id === h.id ? null : h)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  {/* Кнопка выполнить */}
                  <button onClick={e => { e.stopPropagation(); toggle(h) }} style={{
                    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                    background: done ? color : 'var(--bg3)',
                    color: done ? '#fff' : 'var(--text3)',
                    border: `2px solid ${done ? color : 'var(--border)'}`,
                    fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.2s', cursor: 'pointer'
                  }}>
                    {done ? '✓' : '○'}
                  </button>

                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 15, color: done ? color : 'var(--text)' }}>
                      {h.name}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>
                      {stats.rate}% за 30 дней
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 800, color }}>🔥 {stats.streak}</div>
                      <div style={{ fontSize: 10, color: 'var(--text3)' }}>стрик</div>
                    </div>
                    <button onClick={e => { e.stopPropagation(); deleteHabit(uid, h.id) }}
                      style={{ color: 'var(--text3)', background: 'none', border: 'none',
                        cursor: 'pointer', fontSize: 14, padding: 4 }}>✕</button>
                  </div>
                </div>

                {/* Мини-график последних 14 дней */}
                <div style={{ display: 'flex', gap: 4, marginTop: 12, paddingTop: 12,
                  borderTop: '1px solid var(--border)' }}>
                  {getLast30(h).slice(-14).map((d, idx) => (
                    <div key={idx} style={{
                      flex: 1, height: 6, borderRadius: 3,
                      background: d.done ? color : 'var(--bg3)',
                      transition: 'all 0.2s'
                    }} />
                  ))}
                </div>

                {/* Развёрнутый календарь */}
                {selectedHabit?.id === h.id && (
                  <div style={{ marginTop: 16, animation: 'popIn 0.25s ease' }}>
                    <HabitCalendar habit={h} color={color} />
                  </div>
                )}
              </div>
            )
          })}

          {habits.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text3)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🌱</div>
              <p style={{ fontSize: 14 }}>Добавь свою первую привычку!</p>
            </div>
          )}
        </div>
      )}

      {/* СТАТИСТИКА */}
      {view === 'stats' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {habits.map((h, i) => {
            const stats = getStats(h)
            const color = h.color || '#667eea'
            return (
              <div key={h.id} style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 20, padding: '20px',
                animation: `fadeUp 0.3s ease ${i*0.06}s both`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{h.name}</div>
                  <div style={{ fontSize: 12, color, fontWeight: 600,
                    background: color + '22', padding: '4px 10px', borderRadius: 8 }}>
                    {stats.rate}% успех
                  </div>
                </div>

                {/* 4 метрики */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 16 }}>
                  {[
                    { label: '🔥 Стрик', value: stats.streak + 'д' },
                    { label: '📅 Всего', value: stats.total + 'д' },
                    { label: '📊 30 дней', value: stats.last30 + 'д' },
                    { label: '💪 Успех', value: stats.rate + '%' },
                  ].map((m, mi) => (
                    <div key={mi} style={{
                      background: 'var(--bg2)', borderRadius: 12, padding: '10px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: 18, fontWeight: 800, color }}>{m.value}</div>
                      <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>{m.label}</div>
                    </div>
                  ))}
                </div>

                <HabitCalendar habit={h} color={color} compact />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function HabitCalendar({ habit, color, compact }) {
  const dates = habit.completedDates || []
  const [monthOffset, setMonthOffset] = useState(0)

  const base = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1)
  const monthStart = startOfMonth(base)
  const monthEnd = endOfMonth(base)
  const label = format(base, 'LLLL yyyy', { locale: ru })

  const firstDow = getDay(monthStart) || 7 // пн=1
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const blanks = Array(firstDow - 1).fill(null)

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <button onClick={() => setMonthOffset(o => o-1)} style={{
          background: 'var(--bg2)', border: 'none', borderRadius: 8,
          width: 28, height: 28, cursor: 'pointer', fontSize: 14, color: 'var(--text2)'
        }}>‹</button>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', textTransform: 'capitalize' }}>{label}</span>
        <button onClick={() => setMonthOffset(o => o+1)} style={{
          background: 'var(--bg2)', border: 'none', borderRadius: 8,
          width: 28, height: 28, cursor: 'pointer', fontSize: 14, color: 'var(--text2)'
        }}>›</button>
      </div>

      {/* Дни недели */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 3, marginBottom: 4 }}>
        {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: 10, color: 'var(--text3)', fontWeight: 600 }}>{d}</div>
        ))}
      </div>

      {/* Дни */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 3 }}>
        {blanks.map((_, i) => <div key={'b'+i} />)}
        {days.map(d => {
          const str = format(d, 'yyyy-MM-dd')
          const done = dates.includes(str)
          const isT = isSameDay(d, today)
          return (
            <div key={str} style={{
              aspectRatio: '1', borderRadius: 6,
              background: done ? color : isT ? color + '22' : 'var(--bg2)',
              border: isT ? `1.5px solid ${color}` : '1.5px solid transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: done ? 700 : 400,
              color: done ? '#fff' : isT ? color : 'var(--text3)',
              transition: 'all 0.15s'
            }}>
              {format(d, 'd')}
            </div>
          )
        })}
      </div>
    </div>
  )
}