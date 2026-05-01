import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { db } from '../lib/firebase'
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, where, Timestamp } from 'firebase/firestore'
import { startOfDay, endOfDay } from 'date-fns'

export default function GratitudePage({ uid, selectedDate }) {
  const [items, setItems] = useState([])
  const [inputs, setInputs] = useState(['', '', ''])
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!uid || !selectedDate) return
    const col = collection(db, 'users', uid, 'gratitude')
    const q = query(col,
      where('createdAt', '>=', Timestamp.fromDate(startOfDay(selectedDate))),
      where('createdAt', '<=', Timestamp.fromDate(endOfDay(selectedDate))),
      orderBy('createdAt', 'desc')
    )
    return onSnapshot(q, snap => {
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      setItems(docs)
      setSaved(docs.length > 0)
    })
  }, [uid, selectedDate])

  const save = async () => {
    const filled = inputs.filter(i => i.trim())
    if (!filled.length) return
    const col = collection(db, 'users', uid, 'gratitude')
    for (const text of filled) {
      await addDoc(col, { text, createdAt: serverTimestamp() })
    }
    setInputs(['', '', ''])
  }

  const dateLabel = selectedDate ? format(selectedDate, 'd MMMM, EEEE', { locale: ru }) : ''

  return (
    <div style={{ maxWidth: 520, margin: '0 auto' }}>
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        .gratitude-input:focus { border-color: #F9A825 !important; background: #FFFDE7 !important; }
      `}</style>

      {/* Заголовок */}
      <div style={{ textAlign: 'center', marginBottom: 32, animation: 'fadeUp 0.4s ease' }}>
        <div style={{ fontSize: 52, marginBottom: 10 }}>🙏</div>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Благодарность дня</h2>
        <p style={{ color: 'var(--text3)', fontSize: 13 }}>{dateLabel}</p>
      </div>

      {!saved ? (
        <div style={{ animation: 'fadeUp 0.4s ease 0.1s both' }}>
          <p style={{ textAlign: 'center', color: 'var(--text2)', fontSize: 14, marginBottom: 24, lineHeight: 1.7 }}>
            Напиши 3 вещи, за которые ты благодарен сегодня.<br />
            Это занимает 1 минуту — и меняет весь день 🌟
          </p>

          {inputs.map((val, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                background: ['#FFF9C4', '#E8F5E9', '#E3F2FD'][i],
                border: `2px solid ${['#F9A825', '#66BB6A', '#42A5F5'][i]}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700, color: ['#F9A825', '#66BB6A', '#42A5F5'][i]
              }}>
                {i + 1}
              </div>
              <input
                className="gratitude-input"
                value={val}
                onChange={e => {
                  const next = [...inputs]
                  next[i] = e.target.value
                  setInputs(next)
                }}
                placeholder={[
                  'Я благодарен за...',
                  'Сегодня меня порадовало...',
                  'Мне повезло, что...'
                ][i]}
                style={{ borderRadius: 12, transition: 'all 0.2s' }}
              />
            </div>
          ))}

          <button onClick={save} disabled={!inputs.some(i => i.trim())} style={{
            width: '100%', marginTop: 8, padding: '14px',
            borderRadius: 16, fontWeight: 700, fontSize: 15,
            background: inputs.some(i => i.trim())
              ? 'linear-gradient(135deg, #F9A825, #FF7043)'
              : 'var(--bg3)',
            color: inputs.some(i => i.trim()) ? '#fff' : 'var(--text3)',
            border: 'none', cursor: inputs.some(i => i.trim()) ? 'pointer' : 'default',
            transition: 'all 0.2s'
          }}>
            Сохранить благодарность ✨
          </button>
        </div>
      ) : (
        <div style={{ animation: 'fadeUp 0.4s ease' }}>
          <div style={{
            background: 'linear-gradient(135deg, #FFF9C422, #E8F5E922)',
            border: '1.5px solid #F9A82544',
            borderRadius: 20, padding: '24px 20px', marginBottom: 16, textAlign: 'center'
          }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>✨</div>
            <p style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Записано!</p>
            <p style={{ fontSize: 13, color: 'var(--text3)' }}>Ты замечаешь хорошее — это важно</p>
          </div>

          {items.map((item, i) => (
            <div key={item.id} style={{
              display: 'flex', alignItems: 'flex-start', gap: 12,
              padding: '12px 16px', borderRadius: 14,
              background: 'var(--surface)', border: '1px solid var(--border)',
              marginBottom: 8,
              animation: `fadeUp 0.3s ease ${i * 0.08}s both`
            }}>
              <span style={{ fontSize: 18 }}>{'🌟'[0]}</span>
              <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--text)', margin: 0 }}>{item.text}</p>
            </div>
          ))}

          <button onClick={() => setSaved(false)} style={{
            width: '100%', marginTop: 12, padding: '12px',
            borderRadius: 14, fontSize: 14, fontWeight: 500,
            background: 'var(--bg2)', color: 'var(--text2)',
            border: '1px solid var(--border)'
          }}>
            + Добавить ещё
          </button>
        </div>
      )}
    </div>
  )
}