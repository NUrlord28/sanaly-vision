import { useState, useEffect } from 'react'
import { subscribeMoods, addMood } from '../lib/db'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

const MOODS = [
  { emoji: '😄', label: 'Отлично', value: 5, color: '#4CAF50', bg: '#E8F5E9' },
  { emoji: '🙂', label: 'Хорошо', value: 4, color: '#8BC34A', bg: '#F1F8E9' },
  { emoji: '😐', label: 'Нормально', value: 3, color: '#FFC107', bg: '#FFF9C4' },
  { emoji: '😕', label: 'Плохо', value: 2, color: '#FF9800', bg: '#FFF3E0' },
  { emoji: '😞', label: 'Ужасно', value: 1, color: '#F44336', bg: '#FFEBEE' },
]

export default function MoodPage({ uid, selectedDate }) {
  const [moods, setMoods] = useState([])
  const [selected, setSelected] = useState(null)
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)
  const [energy, setEnergy] = useState(3)

  useEffect(() => {
    if (!selectedDate) return
    return subscribeMoods(uid, selectedDate, (data) => {
      setMoods(data)
      setSaved(data.length > 0)
    })
  }, [uid, selectedDate])

  const save = async () => {
    if (!selected) return
    await addMood(uid, {
      mood: selected.value,
      emoji: selected.emoji,
      label: selected.label,
      note: note.trim(),
      energy,
      color: selected.color
    })
    setSelected(null)
    setNote('')
  }

  const dateLabel = selectedDate ? format(selectedDate, 'd MMMM', { locale: ru }) : ''
  const latestMood = moods[0]

  return (
    <div style={{ maxWidth: 520, margin: '0 auto' }}>
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.08); } }
        .mood-btn { transition: all 0.2s; cursor: pointer; border: none; background: none; }
        .mood-btn:hover { transform: translateY(-4px) scale(1.1); }
        .mood-btn.active { transform: translateY(-6px) scale(1.15); }
        .energy-dot { transition: all 0.15s; cursor: pointer; }
        .energy-dot:hover { transform: scale(1.2); }
      `}</style>

      {/* Заголовок */}
      <div style={{ textAlign: 'center', marginBottom: 28, animation: 'fadeUp 0.4s ease' }}>
        {latestMood ? (
          <div style={{ fontSize: 64, animation: 'pulse 2s ease infinite' }}>{latestMood.emoji}</div>
        ) : (
          <div style={{ fontSize: 48 }}>🌤</div>
        )}
        <h2 style={{ fontSize: 18, fontWeight: 700, marginTop: 8, marginBottom: 4 }}>
          Как ты себя чувствуешь?
        </h2>
        <p style={{ color: 'var(--text3)', fontSize: 13 }}>{dateLabel}</p>
      </div>

      {/* Если уже записано — показываем итог */}
      {saved && latestMood ? (
        <div style={{ animation: 'fadeUp 0.4s ease' }}>
          {/* Карточка настроения */}
          <div style={{
            background: latestMood.color + '18',
            border: `2px solid ${latestMood.color}44`,
            borderRadius: 24, padding: '24px 20px',
            textAlign: 'center', marginBottom: 16
          }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>{latestMood.emoji}</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: latestMood.color }}>{latestMood.label}</div>
            {latestMood.note && (
              <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 10, lineHeight: 1.6 }}>
                "{latestMood.note}"
              </p>
            )}
            {latestMood.energy && (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 6 }}>Уровень энергии</div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
                  {[1,2,3,4,5].map(i => (
                    <div key={i} style={{
                      width: 10, height: 10, borderRadius: '50%',
                      background: i <= latestMood.energy ? latestMood.color : 'var(--bg3)'
                    }} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* История дня */}
          {moods.length > 1 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text3)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>
                Сегодня
              </div>
              {moods.map((m, i) => (
                <div key={m.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 14px', borderRadius: 14,
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  marginBottom: 8, animation: `fadeUp 0.3s ease ${i*0.05}s both`
                }}>
                  <span style={{ fontSize: 22 }}>{m.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: 14 }}>{m.label}</div>
                    {m.note && <div style={{ color: 'var(--text3)', fontSize: 12 }}>{m.note}</div>}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>
                    {m.createdAt ? format(m.createdAt.toDate(), 'HH:mm') : ''}
                  </div>
                </div>
              ))}
            </div>
          )}

          <button onClick={() => setSaved(false)} style={{
            width: '100%', padding: '12px', borderRadius: 14,
            background: 'var(--bg2)', color: 'var(--text2)',
            border: '1px solid var(--border)', fontSize: 14, fontWeight: 500
          }}>
            + Записать ещё
          </button>
        </div>
      ) : (
        /* Форма выбора настроения */
        <div style={{ animation: 'fadeUp 0.4s ease 0.1s both' }}>

          {/* Выбор эмодзи */}
          <div style={{
            display: 'flex', justifyContent: 'space-around',
            background: 'var(--surface)', borderRadius: 24,
            padding: '24px 16px', marginBottom: 16,
            border: '1px solid var(--border)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)'
          }}>
            {MOODS.map(m => (
              <button
                key={m.value}
                className={`mood-btn ${selected?.value === m.value ? 'active' : ''}`}
                onClick={() => setSelected(m)}
              >
                <div style={{ fontSize: 38 }}>{m.emoji}</div>
                <div style={{
                  fontSize: 10, fontWeight: 600, marginTop: 6,
                  color: selected?.value === m.value ? m.color : 'var(--text3)',
                  transition: 'color 0.2s'
                }}>{m.label}</div>
                {selected?.value === m.value && (
                  <div style={{
                    width: 6, height: 6, borderRadius: '50%',
                    background: m.color, margin: '4px auto 0'
                  }} />
                )}
              </button>
            ))}
          </div>

          {/* Уровень энергии */}
          <div style={{
            background: 'var(--surface)', borderRadius: 18,
            padding: '16px 20px', marginBottom: 16,
            border: '1px solid var(--border)'
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)', marginBottom: 12 }}>
              ⚡ Уровень энергии
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--text3)' }}>Низкий</span>
              <div style={{ display: 'flex', gap: 8, flex: 1, justifyContent: 'center' }}>
                {[1,2,3,4,5].map(i => (
                  <div
                    key={i}
                    className="energy-dot"
                    onClick={() => setEnergy(i)}
                    style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: i <= energy
                        ? `hsl(${200 + i*20}, 70%, 55%)`
                        : 'var(--bg2)',
                      border: i <= energy ? 'none' : '1.5px solid var(--border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700,
                      color: i <= energy ? '#fff' : 'var(--text3)'
                    }}
                  >
                    {i}
                  </div>
                ))}
              </div>
              <span style={{ fontSize: 12, color: 'var(--text3)' }}>Высокий</span>
            </div>
          </div>

          {/* Заметка */}
          <div style={{
            background: 'var(--surface)', borderRadius: 18,
            padding: '16px 20px', marginBottom: 20,
            border: '1px solid var(--border)'
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)', marginBottom: 10 }}>
              💬 Что повлияло на настроение?
            </div>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Необязательно..."
              rows={3}
              style={{
                background: 'var(--bg2)', borderRadius: 12,
                border: '1px solid var(--border)',
                padding: '10px 14px', fontSize: 14,
                width: '100%', resize: 'none',
                color: 'var(--text)', fontFamily: 'inherit', outline: 'none'
              }}
            />
          </div>

          {/* Кнопка сохранить */}
          <button
            onClick={save}
            disabled={!selected}
            style={{
              width: '100%', padding: '14px',
              borderRadius: 18, fontWeight: 700, fontSize: 15,
              background: selected
                ? `linear-gradient(135deg, ${selected.color}, ${selected.color}bb)`
                : 'var(--bg3)',
              color: selected ? '#fff' : 'var(--text3)',
              border: 'none',
              cursor: selected ? 'pointer' : 'default',
              transition: 'all 0.2s',
              boxShadow: selected ? `0 4px 20px ${selected.color}44` : 'none'
            }}
          >
            {selected ? `${selected.emoji} Сохранить настроение` : 'Выбери настроение выше'}
          </button>
        </div>
      )}
    </div>
  )
}