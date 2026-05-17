import { useState, useEffect } from 'react'
import { subscribeTasks, addTask, updateTask, deleteTask } from '../lib/db'
import { db } from '../lib/firebase'
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

const P = {
  high:   { color: '#EF4444', bgVar: 'var(--p-high-bg)', borderVar: 'var(--p-high-border)', label: 'high' },
  medium: { color: '#F59E0B', bgVar: 'var(--p-med-bg)',  borderVar: 'var(--p-med-border)',  label: 'medium' },
  low:    { color: '#10B981', bgVar: 'var(--p-low-bg)',  borderVar: 'var(--p-low-border)',  label: 'low' },
}

function toMin(t) {
  if (!t) return null
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

export default function TasksPage({ uid, selectedDate }) {
  const [tasks, setTasks] = useState([])
  const [text, setText] = useState('')
  const [priority, setPriority] = useState('medium')
  const [taskTime, setTaskTime] = useState('')
  const [wakeTime, setWakeTime] = useState('07:00')
  const [sleepTime, setSleepTime] = useState('23:00')
  const [showAdd, setShowAdd] = useState(false)
  const [viewMode, setViewMode] = useState('timeline')

  useEffect(() => {
    if (!selectedDate) return
    return subscribeTasks(uid, selectedDate, setTasks)
  }, [uid, selectedDate])

  useEffect(() => {
    const load = async () => {
      try {
        const col = collection(db, 'users', uid, 'sleep')
        const q = query(col, orderBy('createdAt', 'desc'), limit(1))
        const snap = await getDocs(q)
        if (!snap.empty) {
          const d = snap.docs[0].data()
          if (d.wakeTime) setWakeTime(d.wakeTime)
          if (d.sleepTime) setSleepTime(d.sleepTime)
        }
      } catch(e) {}
    }
    load()
  }, [uid])

  const add = async () => {
    if (!text.trim()) return
    
    // ГАРАНТИРУЕМ, что берем дату, которую выбрал пользователь
    // Если selectedDate передана из календаря, используем её
    const finalDate = selectedDate || new Date()
    const dateStr = format(finalDate, 'yyyy-MM-dd') 

    await addTask(uid, {
      text: text.trim(),
      priority,
      time: taskTime || null,
      date: dateStr // Теперь в базу уйдет строка типа "2026-05-10"
    })
    
    setText('')
    setTaskTime('')
    setShowAdd(false)
  }

  const now = new Date()
  const nowMin = now.getHours() * 60 + now.getMinutes()
  // Корректное сравнение дат
  const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0)
  const selectedStart = selectedDate ? new Date(new Date(selectedDate).getFullYear(), new Date(selectedDate).getMonth(), new Date(selectedDate).getDate()) : todayStart

  const isToday = selectedStart.getTime() === todayStart.getTime()
  const isFuture = selectedStart.getTime() > todayStart.getTime()

  const sorted = [...tasks].sort((a, b) => (toMin(a.time) ?? 9999) - (toMin(b.time) ?? 9999))
  const withTime = sorted.filter(t => t.time)
  const noTime = sorted.filter(t => !t.time)

  const done = tasks.filter(t => t.done).length
  const pct = tasks.length ? Math.round(done / tasks.length * 100) : 0
  const wakeMin = toMin(wakeTime) || 420
  const sleepMin = toMin(sleepTime) || 1380
  const activeHours = Math.floor((sleepMin - wakeMin) / 60)

  const dateLabel = selectedDate ? format(selectedDate, 'd MMMM, EEEE', { locale: ru }) : ''

  return (
    <div style={{ fontFamily: 'inherit' }}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes popIn { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }
        .btn-hov { transition:all 0.15s; }
        .btn-hov:hover { opacity:0.85; transform:translateY(-1px); }
        .task-hov { transition:all 0.2s; }
        .task-hov:hover { box-shadow:0 4px 16px rgba(0,0,0,0.12) !important; }
      `}</style>

      {/* Дата заголовок */}
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', textTransform: 'capitalize' }}>
            {dateLabel}
          </div>
          {isFuture && (
            <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600, marginTop: 2 }}>
              📅 Планирование на будущее
            </div>
          )}
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--accent)' }}>
          {pct}%
        </div>
      </div>

      {/* ШАПКА */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 20, padding: '18px 20px', marginBottom: 16,
        animation: 'fadeUp 0.35s ease'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <div style={{
            flex: 1, background: 'var(--wake-bg)',
            borderRadius: 14, padding: '10px 14px',
            display: 'flex', flexDirection: 'column', gap: 2
          }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: '#667eea',
              letterSpacing: 1, textTransform: 'uppercase' }}>🌅 Подъём</span>
            <input type="time" value={wakeTime} onChange={e => setWakeTime(e.target.value)}
              style={{ border: 'none', background: 'transparent', fontSize: 22,
                fontWeight: 800, color: '#4F46E5', fontFamily: 'inherit', outline: 'none', width: '100%' }} />
          </div>
          <div style={{ fontSize: 20, color: 'var(--text3)' }}>→</div>
          <div style={{
            flex: 1, background: 'var(--sleep-bg)',
            borderRadius: 14, padding: '10px 14px',
            display: 'flex', flexDirection: 'column', gap: 2
          }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: '#764ba2',
              letterSpacing: 1, textTransform: 'uppercase' }}>🌙 Сон</span>
            <input type="time" value={sleepTime} onChange={e => setSleepTime(e.target.value)}
              style={{ border: 'none', background: 'transparent', fontSize: 22,
                fontWeight: 800, color: '#6D28D9', fontFamily: 'inherit', outline: 'none', width: '100%' }} />
          </div>
          <div style={{ width: 64, height: 64, flexShrink: 0, position: 'relative',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="64" height="64" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
              <circle cx="32" cy="32" r="26" fill="none" stroke="var(--bg3)" strokeWidth="5"/>
              <circle cx="32" cy="32" r="26" fill="none" strokeWidth="5"
                stroke="url(#prog2)" strokeLinecap="round"
                strokeDasharray={`${2*Math.PI*26}`}
                strokeDashoffset={`${2*Math.PI*26*(1-pct/100)}`}
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}/>
              <defs>
                <linearGradient id="prog2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#667eea"/>
                  <stop offset="100%" stopColor="#764ba2"/>
                </linearGradient>
              </defs>
            </svg>
            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--accent)', zIndex: 1 }}>{pct}%</div>
          </div>
        </div>
        <div style={{ height: 5, background: 'var(--bg3)', borderRadius: 3, overflow: 'hidden' }}>
          <div style={{ height: '100%', borderRadius: 3, width: `${pct}%`,
            background: 'linear-gradient(90deg,#667eea,#764ba2)', transition: 'width 0.5s ease' }}/>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
          <span style={{ fontSize: 11, color: 'var(--text3)' }}>{done} из {tasks.length} выполнено</span>
          <span style={{ fontSize: 11, color: 'var(--text3)' }}>{activeHours}ч активного времени</span>
        </div>
      </div>

      {/* ПЕРЕКЛЮЧАТЕЛЬ */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
        {[['timeline','⏱ Таймлайн'],['list','📋 Список']].map(([v,l]) => (
          <button key={v} className="btn-hov" onClick={() => setViewMode(v)} style={{
            padding: '7px 14px', borderRadius: 10, fontSize: 13, fontWeight: 500,
            background: viewMode === v ? 'var(--accent)' : 'var(--bg2)',
            color: viewMode === v ? '#fff' : 'var(--text2)',
            border: 'none', cursor: 'pointer'
          }}>{l}</button>
        ))}
        <button className="btn-hov" onClick={() => setShowAdd(s => !s)} style={{
          marginLeft: 'auto', padding: '7px 18px', borderRadius: 10,
          background: showAdd ? 'var(--bg3)' : 'linear-gradient(135deg,#667eea,#764ba2)',
          color: showAdd ? 'var(--text2)' : '#fff',
          fontWeight: 600, fontSize: 13, border: 'none', cursor: 'pointer'
        }}>{showAdd ? '✕ Закрыть' : '+ Задача'}</button>
      </div>

      {/* ФОРМА */}
      {showAdd && (
        <div style={{
          background: 'var(--surface)', border: '1.5px solid #667eea55',
          borderRadius: 18, padding: '18px', marginBottom: 16,
          animation: 'popIn 0.2s ease',
          boxShadow: '0 4px 24px rgba(102,126,234,0.12)'
        }}>
          {isFuture && (
            <div style={{
              background: 'rgba(102,126,234,0.1)', borderRadius: 10,
              padding: '8px 12px', marginBottom: 12, fontSize: 13,
              color: 'var(--accent)', fontWeight: 500
            }}>
              📅 Задача будет добавлена на {format(selectedDate, 'd MMMM', { locale: ru })}
            </div>
          )}
          <input value={text} onChange={e => setText(e.target.value)}
            placeholder="Название задачи..." autoFocus
            onKeyDown={e => e.key === 'Enter' && add()}
            style={{ marginBottom: 12, borderRadius: 12, fontSize: 15, fontWeight: 500 }}/>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)',
                marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.8 }}>⏰ Время</div>
              <input type="time" value={taskTime} onChange={e => setTaskTime(e.target.value)}
                style={{ borderRadius: 10, padding: '9px 12px', fontSize: 15, fontWeight: 600,
                  width: '100%', background: 'var(--bg2)', border: '1px solid var(--border)',
                  color: 'var(--text)', fontFamily: 'inherit', outline: 'none' }}/>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)',
                marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.8 }}>🎯 Приоритет</div>
              <select value={priority} onChange={e => setPriority(e.target.value)}
                style={{ borderRadius: 10, padding: '9px 12px', fontSize: 13, width: '100%',
                  background: 'var(--bg2)', border: '1px solid var(--border)', color: 'var(--text)',
                  fontFamily: 'inherit', outline: 'none' }}>
                <option value="high">🔴 Высокий</option>
                <option value="medium">🟡 Средний</option>
                <option value="low">🟢 Низкий</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => { setShowAdd(false); setText('') }} style={{
              flex: 1, padding: '11px', borderRadius: 12, background: 'var(--bg2)',
              color: 'var(--text2)', fontWeight: 500, border: 'none', cursor: 'pointer', fontSize: 14
            }}>Отмена</button>
            <button onClick={add} disabled={!text.trim()} style={{
              flex: 2, padding: '11px', borderRadius: 12, fontWeight: 700,
              background: text.trim() ? 'linear-gradient(135deg,#667eea,#764ba2)' : 'var(--bg3)',
              color: text.trim() ? '#fff' : 'var(--text3)',
              border: 'none', cursor: text.trim() ? 'pointer' : 'default', fontSize: 14
            }}>Добавить ✓</button>
          </div>
        </div>
      )}

      {/* ТАЙМЛАЙН */}
      {viewMode === 'timeline' && (
        <div style={{ position: 'relative' }}>
          <div style={{
            position: 'absolute', left: 54, top: 0, bottom: 0,
            width: 2, background: 'linear-gradient(180deg,#667eea44,#764ba244)',
            borderRadius: 1, zIndex: 0
          }}/>

          <TLMarker time={wakeTime} label="Подъём" color="#667eea" emoji="🌅"/>

          {isToday && nowMin >= wakeMin && nowMin <= sleepMin && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, position: 'relative' }}>
              <div style={{ width: 46, textAlign: 'right', fontSize: 10,
                fontWeight: 700, color: '#EF4444', flexShrink: 0 }}>{format(now, 'HH:mm')}</div>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#EF4444',
                flexShrink: 0, boxShadow: '0 0 0 3px #EF444433', zIndex: 1 }}/>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#EF4444',
                background: 'rgba(239,68,68,0.15)', padding: '3px 10px',
                borderRadius: 8, border: '1px solid rgba(239,68,68,0.3)' }}>Сейчас</div>
            </div>
          )}

          {withTime.map((t, i) => {
            const pc = P[t.priority] || P.medium
            const isPast = isToday && toMin(t.time) < nowMin && !t.done
            return (
              <div key={t.id} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                marginBottom: 10, position: 'relative',
                animation: `fadeUp 0.25s ease ${i*0.04}s both`
              }}>
                <div style={{ width: 46, textAlign: 'right', flexShrink: 0,
                  fontSize: 12, fontWeight: 700,
                  color: isPast ? 'var(--text3)' : 'var(--text2)' }}>{t.time}</div>
                <div style={{ width: 12, height: 12, borderRadius: '50%', flexShrink: 0,
                  background: t.done ? '#10B981' : pc.color,
                  border: '2px solid var(--surface)',
                  boxShadow: `0 0 0 2px ${t.done ? '#10B98144' : pc.color+'44'}`,
                  zIndex: 1 }}/>
                <div className="task-hov" style={{
                  flex: 1, background: t.done ? 'var(--bg2)' : pc.bgVar,
                  border: `1.5px solid ${t.done ? 'var(--border)' : pc.borderVar}`,
                  borderRadius: 14, padding: '10px 14px', opacity: isPast ? 0.65 : 1
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <input type="checkbox" checked={t.done}
                      onChange={() => updateTask(uid, t.id, { done: !t.done })}
                      style={{ width: 17, height: 17, accentColor: pc.color, cursor: 'pointer', flexShrink: 0 }}/>
                    <span style={{ flex: 1, fontSize: 14, fontWeight: 500,
                      textDecoration: t.done ? 'line-through' : 'none',
                      color: t.done ? 'var(--text3)' : 'var(--text)' }}>{t.text}</span>
                    <span style={{ fontSize: 10, fontWeight: 600, color: pc.color,
                      background: pc.color+'22', padding: '2px 7px',
                      borderRadius: 6, flexShrink: 0 }}>{pc.label}</span>
                    <button onClick={() => deleteTask(uid, t.id)} style={{
                      color: 'var(--text3)', background: 'none', border: 'none',
                      cursor: 'pointer', fontSize: 14, flexShrink: 0 }}>✕</button>
                  </div>
                </div>
              </div>
            )
          })}

          <TLMarker time={sleepTime} label="Время сна" color="#764ba2" emoji="🌙"/>

          {noTime.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)',
                textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10,
                display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }}/>
                📥 Без времени
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }}/>
              </div>
              {noTime.map((t, i) => {
                const pc = P[t.priority] || P.medium
                return (
                  <div key={t.id} className="task-hov" style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 14, padding: '11px 14px', marginBottom: 8,
                    opacity: t.done ? 0.5 : 1,
                    animation: `fadeUp 0.25s ease ${i*0.04}s both`
                  }}>
                    <input type="checkbox" checked={t.done}
                      onChange={() => updateTask(uid, t.id, { done: !t.done })}
                      style={{ width: 17, height: 17, accentColor: pc.color, cursor: 'pointer', flexShrink: 0 }}/>
                    <span style={{ flex: 1, fontSize: 14,
                      textDecoration: t.done ? 'line-through' : 'none',
                      color: t.done ? 'var(--text3)' : 'var(--text)' }}>{t.text}</span>
                    <span style={{ fontSize: 10, fontWeight: 600, color: pc.color,
                      background: pc.color+'22', padding: '2px 7px',
                      borderRadius: 6, flexShrink: 0 }}>{pc.label}</span>
                    <button onClick={() => deleteTask(uid, t.id)} style={{
                      color: 'var(--text3)', background: 'none',
                      border: 'none', cursor: 'pointer', fontSize: 14 }}>✕</button>
                  </div>
                )
              })}
            </div>
          )}

          {tasks.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text3)' }}>
              <div style={{ fontSize: 44, marginBottom: 12 }}>🗓</div>
              <p style={{ fontSize: 14 }}>
                {isFuture ? `Запланируй задачи на ${format(selectedDate, 'd MMMM', { locale: ru })}` : 'Нет задач — нажми «+ Задача»'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* СПИСОК */}
      {viewMode === 'list' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {sorted.map((t, i) => {
            const pc = P[t.priority] || P.medium
            return (
              <div key={t.id} className="task-hov" style={{
                display: 'flex', alignItems: 'center', gap: 12,
                background: 'var(--surface)',
                border: `1.5px solid ${t.done ? 'var(--border)' : pc.borderVar}`,
                borderRadius: 14, padding: '12px 16px',
                opacity: t.done ? 0.5 : 1,
                animation: `fadeUp 0.25s ease ${i*0.04}s both`
              }}>
                <input type="checkbox" checked={t.done}
                  onChange={() => updateTask(uid, t.id, { done: !t.done })}
                  style={{ width: 18, height: 18, accentColor: pc.color, cursor: 'pointer', flexShrink: 0 }}/>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 500,
                    textDecoration: t.done ? 'line-through' : 'none',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    color: 'var(--text)' }}>{t.text}</div>
                  {t.time && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>⏰ {t.time}</div>}
                </div>
                <span style={{ fontSize: 10, fontWeight: 600, color: pc.color,
                  background: pc.color+'22', padding: '2px 8px',
                  borderRadius: 6, flexShrink: 0 }}>{pc.label}</span>
                <button onClick={() => deleteTask(uid, t.id)} style={{
                  color: 'var(--text3)', background: 'none',
                  border: 'none', cursor: 'pointer', fontSize: 14, flexShrink: 0 }}>✕</button>
              </div>
            )
          })}
          {tasks.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text3)' }}>
              <div style={{ fontSize: 44, marginBottom: 12 }}>✅</div>
              <p style={{ fontSize: 14 }}>
                {isFuture ? `Запланируй задачи на ${format(selectedDate, 'd MMMM', { locale: ru })}` : 'Задач нет — добавь первую!'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function TLMarker({ time, label, color, emoji }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, position: 'relative' }}>
      <div style={{ width: 46, textAlign: 'right', flexShrink: 0, fontSize: 11, fontWeight: 700, color }}>{time}</div>
      <div style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
        background: color, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 14, zIndex: 1, boxShadow: `0 0 0 3px ${color}33`, marginLeft: -9 }}>
        {emoji === '🌅' ? '☀' : '🌙'}
      </div>
      <div style={{ padding: '7px 14px', borderRadius: 12,
        background: color+'18', border: `1.5px solid ${color}44`,
        fontSize: 13, fontWeight: 700, color }}>
        {emoji} {label} — {time}
      </div>
    </div>
  )
}
