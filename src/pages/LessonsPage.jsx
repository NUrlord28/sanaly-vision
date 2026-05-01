import { useState, useEffect } from 'react'
import { db } from '../lib/firebase'
import { collection, addDoc, onSnapshot, deleteDoc, doc, orderBy, query, serverTimestamp } from 'firebase/firestore'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

const TYPES = [
  { id: 'fail',    label: 'Неудача',   emoji: '❌', color: '#EF4444', bg: 'rgba(239,68,68,0.1)' },
  { id: 'lesson',  label: 'Урок',      emoji: '📚', color: '#F59E0B', bg: 'rgba(245,158,11,0.1)' },
  { id: 'regret',  label: 'Сожаление', emoji: '💭', color: '#8B5CF6', bg: 'rgba(139,92,246,0.1)' },
  { id: 'growth',  label: 'Рост',      emoji: '🌱', color: '#10B981', bg: 'rgba(16,185,129,0.1)' },
]

export default function LessonsPage({ uid }) {
  const [items, setItems] = useState([])
  const [text, setText] = useState('')
  const [type, setType] = useState('fail')
  const [whatLearned, setWhatLearned] = useState('')
  const [isWriting, setIsWriting] = useState(false)

  useEffect(() => {
    const col = collection(db, 'users', uid, 'lessons')
    const q = query(col, orderBy('createdAt', 'desc'))
    return onSnapshot(q, snap => setItems(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
  }, [uid])

  const save = async () => {
    if (!text.trim()) return
    const col = collection(db, 'users', uid, 'lessons')
    await addDoc(col, {
      text: text.trim(),
      whatLearned: whatLearned.trim(),
      type, createdAt: serverTimestamp()
    })
    setText(''); setWhatLearned(''); setIsWriting(false)
  }

  const currentType = TYPES.find(t => t.id === type)
  const stats = TYPES.map(t => ({ ...t, count: items.filter(i => i.type === t.id).length }))

  return (
    <div>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes popIn { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }
        .lesson-card { transition:all 0.2s; }
        .lesson-card:hover { transform:translateY(-2px); box-shadow:0 6px 20px rgba(0,0,0,0.1) !important; }
      `}</style>

      {/* Заголовок */}
      <div style={{ marginBottom: 24, animation: 'fadeUp 0.4s ease' }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', marginBottom: 6 }}>
          🪞 Честный дневник
        </h2>
        <p style={{ fontSize: 13, color: 'var(--text3)', lineHeight: 1.6 }}>
          Неудачи — это данные, не приговор. Записывай честно, чтобы расти.
        </p>
      </div>

      {/* Статистика */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 20 }}>
        {stats.map(s => (
          <div key={s.id} style={{
            background: s.bg, border: `1px solid ${s.color}33`,
            borderRadius: 14, padding: '12px 8px', textAlign: 'center'
          }}>
            <div style={{ fontSize: 20 }}>{s.emoji}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.count}</div>
            <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Кнопка добавить */}
      {!isWriting ? (
        <button onClick={() => setIsWriting(true)} style={{
          display: 'flex', alignItems: 'center', gap: 10,
          width: '100%', padding: '16px 20px', borderRadius: 18,
          background: 'var(--surface)', border: '2px dashed var(--border)',
          color: 'var(--text3)', fontSize: 15, marginBottom: 20,
          cursor: 'pointer', transition: 'all 0.2s'
        }}>
          <span style={{ fontSize: 20 }}>��</span>
          Записать честно...
        </button>
      ) : (
        <div style={{
          background: 'var(--surface)',
          border: `2px solid ${currentType?.color}55`,
          borderRadius: 20, padding: 20, marginBottom: 20,
          animation: 'popIn 0.25s ease',
          boxShadow: `0 4px 20px ${currentType?.color}18`
        }}>
          {/* Выбор типа */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
            {TYPES.map(t => (
              <button key={t.id} onClick={() => setType(t.id)} style={{
                padding: '6px 12px', borderRadius: 10, fontSize: 12, fontWeight: 600,
                background: type === t.id ? t.color : 'var(--bg2)',
                color: type === t.id ? '#fff' : 'var(--text2)',
                border: 'none', cursor: 'pointer', transition: 'all 0.15s'
              }}>{t.emoji} {t.label}</button>
            ))}
          </div>

          <textarea value={text} onChange={e => setText(e.target.value)} autoFocus
            placeholder="Что произошло? Опиши честно, без оправданий..."
            rows={3} style={{
              background: 'var(--bg2)', borderRadius: 12, marginBottom: 10,
              border: '1px solid var(--border)', padding: '10px 14px',
              fontSize: 14, color: 'var(--text)', width: '100%',
              resize: 'none', fontFamily: 'inherit', outline: 'none'
            }}
          />

          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text3)', marginBottom: 6 }}>
            💡 Что из этого можно извлечь?
          </div>
          <textarea value={whatLearned} onChange={e => setWhatLearned(e.target.value)}
            placeholder="Урок, который я беру из этого..."
            rows={2} style={{
              background: 'var(--bg2)', borderRadius: 12, marginBottom: 14,
              border: '1px solid var(--border)', padding: '10px 14px',
              fontSize: 14, color: 'var(--text)', width: '100%',
              resize: 'none', fontFamily: 'inherit', outline: 'none'
            }}
          />

          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => { setIsWriting(false); setText(''); setWhatLearned('') }} style={{
              flex: 1, padding: '10px', borderRadius: 12,
              background: 'var(--bg2)', color: 'var(--text2)',
              fontWeight: 500, border: 'none', cursor: 'pointer'
            }}>Отмена</button>
            <button onClick={save} disabled={!text.trim()} style={{
              flex: 2, padding: '10px', borderRadius: 12, fontWeight: 700,
              background: text.trim() ? currentType?.color : 'var(--bg3)',
              color: text.trim() ? '#fff' : 'var(--text3)',
              border: 'none', cursor: text.trim() ? 'pointer' : 'default'
            }}>Записать честно ✓</button>
          </div>
        </div>
      )}

      {/* Список записей */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((item, i) => {
          const t = TYPES.find(t => t.id === item.type) || TYPES[0]
          return (
            <div key={item.id} className="lesson-card" style={{
              background: 'var(--surface)',
              border: `1.5px solid ${t.color}33`,
              borderRadius: 16, padding: '14px 16px',
              animation: `fadeUp 0.25s ease ${i*0.04}s both`
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{
                    fontSize: 11, fontWeight: 700, color: t.color,
                    background: t.bg, padding: '3px 10px', borderRadius: 8
                  }}>{t.emoji} {t.label}</span>
                  <span style={{ fontSize: 11, color: 'var(--text3)' }}>
                    {item.createdAt ? format(item.createdAt.toDate(), 'd MMM', { locale: ru }) : ''}
                  </span>
                </div>
                <button onClick={() => deleteDoc(doc(db, 'users', uid, 'lessons', item.id))}
                  style={{ color: 'var(--text3)', background: 'none', border: 'none',
                    cursor: 'pointer', fontSize: 13 }}>✕</button>
              </div>

              <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.6,
                marginBottom: item.whatLearned ? 10 : 0 }}>{item.text}</p>

              {item.whatLearned && (
                <div style={{
                  background: 'rgba(16,185,129,0.08)',
                  border: '1px solid rgba(16,185,129,0.2)',
                  borderRadius: 10, padding: '8px 12px', marginTop: 8
                }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#10B981' }}>💡 Урок: </span>
                  <span style={{ fontSize: 13, color: 'var(--text2)' }}>{item.whatLearned}</span>
                </div>
              )}
            </div>
          )
        })}

        {items.length === 0 && !isWriting && (
          <div style={{ textAlign: 'center', color: 'var(--text3)', padding: '48px 0' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🪞</div>
            <p style={{ fontSize: 14, lineHeight: 1.7 }}>
              Честность с собой — начало роста.<br/>
              Запиши первую неудачу или урок.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
