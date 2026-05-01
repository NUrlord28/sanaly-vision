import { useState, useEffect } from 'react'
import { db } from '../lib/firebase'
import { collection, addDoc, query, orderBy, limit, getDocs, serverTimestamp } from 'firebase/firestore'
import { format, addHours } from 'date-fns'
import { ru } from 'date-fns/locale'

export default function SleepTracker({ uid, onClose }) {
  const [wakeTime, setWakeTime] = useState('')
  const [sleepTime, setSleepTime] = useState('')
  const [lastSleep, setLastSleep] = useState(null)
  const [step, setStep] = useState('input')
  const [tasks, setTasks] = useState(['', '', ''])

  useEffect(() => {
    const now = new Date()
    const wake = format(now, 'HH:mm')
    setWakeTime(wake)
    const idealSleep = addHours(now, 15)
    setSleepTime(format(idealSleep, 'HH:mm'))
    const load = async () => {
      try {
        const col = collection(db, 'users', uid, 'sleep')
        const q = query(col, orderBy('createdAt', 'desc'), limit(1))
        const snap = await getDocs(q)
        if (!snap.empty) setLastSleep(snap.docs[0].data())
      } catch(e) {}
    }
    load()
  }, [uid])

  const handleWakeChange = (val) => {
    setWakeTime(val)
    if (val) {
      const [h, m] = val.split(':').map(Number)
      const base = new Date()
      base.setHours(h, m, 0, 0)
      const ideal = addHours(base, 15)
      setSleepTime(format(ideal, 'HH:mm'))
    }
  }

  const calcSleep = () => {
    if (!wakeTime || !sleepTime) return null
    const [wH, wM] = wakeTime.split(':').map(Number)
    const [sH, sM] = sleepTime.split(':').map(Number)
    let activeMin = (sH * 60 + sM) - (wH * 60 + wM)
    if (activeMin < 0) activeMin += 24 * 60
    const sleepMin = 24 * 60 - activeMin
    return {
      activeHours: Math.floor(activeMin / 60),
      activeMins: activeMin % 60,
      sleepHours: Math.floor(sleepMin / 60),
      sleepMins: sleepMin % 60,
      sleepTotal: sleepMin
    }
  }

  const info = calcSleep()

  const sleepQuality = () => {
    if (!info) return null
    const s = info.sleepTotal
    if (s >= 450 && s <= 540) return { label: 'Идеально ✨', color: '#10B981', emoji: '🌟' }
    if (s >= 420) return { label: 'Хорошо 👍', color: '#34D399', emoji: '😊' }
    if (s >= 360) return { label: 'Нормально', color: '#F59E0B', emoji: '😐' }
    if (s > 540) return { label: 'Многовато', color: '#F59E0B', emoji: '😴' }
    return { label: 'Маловато ⚠️', color: '#EF4444', emoji: '😩' }
  }

  const quality = sleepQuality()

  const save = async () => {
    const col = collection(db, 'users', uid, 'sleep')
    await addDoc(col, {
      wakeTime, sleepTime,
      duration: info?.activeHours * 60 + info?.activeMins || 0,
      tasks: tasks.filter(t => t.trim()),
      createdAt: serverTimestamp()
    })
    setStep('done')
  }

  const today = format(new Date(), 'EEEE, d MMMM', { locale: ru })

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(15,15,15,0.75)',
      backdropFilter: 'blur(10px)',
      zIndex: 2000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16
    }}>
      <style>{`
        @keyframes slideUp {
          from { opacity:0; transform:translateY(40px) scale(0.97); }
          to   { opacity:1; transform:translateY(0) scale(1); }
        }
      `}</style>
      <div style={{
        background: 'var(--surface)', borderRadius: 28,
        padding: '32px 28px', maxWidth: 400, width: '100%',
        boxShadow: '0 24px 80px rgba(0,0,0,0.35)',
        animation: 'slideUp 0.4s cubic-bezier(0.4,0,0.2,1)',
        maxHeight: '90vh', overflowY: 'auto'
      }}>
        {step === 'input' && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>🌅</div>
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4, color: 'var(--text)' }}>Доброе утро!</h2>
              <p style={{ color: 'var(--text3)', fontSize: 13, textTransform: 'capitalize' }}>{today}</p>
            </div>

            {lastSleep && (
              <div style={{
                background: 'var(--bg2)', borderRadius: 14, padding: '10px 16px',
                marginBottom: 20, fontSize: 13, color: 'var(--text2)', border: '1px solid var(--border)'
              }}>
                <span style={{ fontWeight: 600 }}>Прошлой ночью: </span>
                {Math.floor((lastSleep.duration || 0) / 60)}ч {(lastSleep.duration || 0) % 60}м активного времени
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)',
                  display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                  🌅 Проснулся в
                </label>
                <input type="time" value={wakeTime} onChange={e => handleWakeChange(e.target.value)}
                  style={{ borderRadius: 12, padding: '10px 14px', fontSize: 20, fontWeight: 800,
                    textAlign: 'center', border: '1.5px solid var(--border)',
                    background: 'var(--bg2)', color: '#4F46E5',
                    width: '100%', fontFamily: 'inherit', outline: 'none' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)',
                  display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                  🌙 Лягу спать в
                </label>
                <input type="time" value={sleepTime} onChange={e => setSleepTime(e.target.value)}
                  style={{ borderRadius: 12, padding: '10px 14px', fontSize: 20, fontWeight: 800,
                    textAlign: 'center', border: '1.5px solid var(--border)',
                    background: 'var(--bg2)', color: '#6D28D9',
                    width: '100%', fontFamily: 'inherit', outline: 'none' }}
                />
              </div>
            </div>

            {info && quality && (
              <div style={{
                background: quality.color + '18',
                border: `1.5px solid ${quality.color}44`,
                borderRadius: 16, padding: '16px 18px',
                marginBottom: 20
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div style={{ textAlign: 'center', flex: 1 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)',
                      textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 }}>
                      ☀️ Активное время
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#667eea' }}>
                      {info.activeHours}ч {info.activeMins}м
                    </div>
                  </div>
                  <div style={{ width: 1, background: 'var(--border)' }} />
                  <div style={{ textAlign: 'center', flex: 1 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)',
                      textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 }}>
                      🌙 Время сна
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: quality.color }}>
                      {info.sleepHours}ч {info.sleepMins}м
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'center', fontSize: 13, color: quality.color, fontWeight: 600 }}>
                  {quality.emoji} Качество сна: {quality.label}
                </div>
                <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>
                  С {sleepTime} до {wakeTime} = {info.sleepHours}ч {info.sleepMins}м сна
                </div>
              </div>
            )}

            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)', marginBottom: 10 }}>
                🎯 3 главные задачи на сегодня
              </div>
              {tasks.map((t, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                    background: ['#667eea22','#764ba222','#f093fb22'][i],
                    border: `1.5px solid ${['#667eea','#764ba2','#f093fb'][i]}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 700, color: ['#667eea','#764ba2','#f093fb'][i]
                  }}>{i+1}</div>
                  <input value={t} onChange={e => { const n=[...tasks]; n[i]=e.target.value; setTasks(n) }}
                    placeholder={['Самое важное...','Второе по важности...','И ещё одно...'][i]}
                    style={{ borderRadius: 10, padding: '8px 12px', fontSize: 14,
                      border: '1px solid var(--border)', background: 'var(--bg2)',
                      color: 'var(--text)', flex: 1, fontFamily: 'inherit', outline: 'none' }}
                  />
                </div>
              ))}
            </div>

            <button onClick={save} style={{
              width: '100%', padding: '14px', borderRadius: 16, fontWeight: 700, fontSize: 15,
              background: 'linear-gradient(135deg,#667eea,#764ba2)',
              color: '#fff', border: 'none', cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(102,126,234,0.4)'
            }}>Начать день 🚀</button>
          </>
        )}

        {step === 'done' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🚀</div>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: 'var(--text)' }}>День спланирован!</h2>
            <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.7, marginBottom: 24 }}>
              Активное время: <strong>{info?.activeHours}ч {info?.activeMins}м</strong><br/>
              Время сна: <strong>{info?.sleepHours}ч {info?.sleepMins}м</strong>
            </p>
            {tasks.filter(t=>t.trim()).length > 0 && (
              <div style={{ textAlign: 'left', marginBottom: 24 }}>
                {tasks.filter(t=>t.trim()).map((t,i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:10,
                    padding:'10px 14px', borderRadius:12, background:'var(--bg2)',
                    marginBottom:8, border:'1px solid var(--border)' }}>
                    <span style={{ fontSize:16 }}>{'🥇🥈🥉'[i]}</span>
                    <span style={{ fontSize:14, color:'var(--text)' }}>{t}</span>
                  </div>
                ))}
              </div>
            )}
            <button onClick={onClose} style={{
              width: '100%', padding: '14px', borderRadius: 16, fontWeight: 700, fontSize: 15,
              background: 'linear-gradient(135deg,#10B981,#34D399)',
              color: '#fff', border: 'none', cursor: 'pointer'
            }}>Отлично, погнали! ✨</button>
          </div>
        )}
      </div>
    </div>
  )
}
