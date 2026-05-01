import { useState, useEffect, useRef } from 'react'
import { subscribeEntries, addEntry, deleteEntry } from '../lib/db'
import { format, addDays } from 'date-fns'
import { ru } from 'date-fns/locale'

const TAGS = ['Работа', 'Личное', 'Идеи', 'Цели', 'Здоровье']

const CARDS = [
  { emoji: '🐨', color: '#E8F4F0', accent: '#4CAF85', title: 'Факт дня', text: 'Коалы спят до 22 часов в сутки — и при этом остаются милыми. Ты тоже заслуживаешь отдыха 🌿' },
  { emoji: '🦦', color: '#FFF3E0', accent: '#FF8A50', title: 'Мотивация', text: 'Выдры держатся за руки во время сна, чтобы не уплыть друг от друга. Держись за свои цели так же крепко 💛' },
  { emoji: '🐼', color: '#F3E8FF', accent: '#9C6FDE', title: 'Интересный факт', text: 'Панды тратят 12 часов в день на еду. Ты тоже можешь уделить 12 минут себе — это уже победа 🎋' },
  { emoji: '🦔', color: '#E8F0FF', accent: '#5B8DEF', title: 'Мудрость дня', text: 'Ёжики не могут видеть свои иголки — но они всё равно защищены. Иногда сила внутри нас невидима нам самим 🌟' },
  { emoji: '🐸', color: '#ECFDF5', accent: '#34D399', title: 'Факт дня', text: 'Лягушки пьют воду через кожу. Иногда забота о себе приходит не через очевидные пути 🌊' },
  { emoji: '🦁', color: '#FEF9C3', accent: '#D4A017', title: 'Сила дня', text: 'Даже лев отдыхает 20 часов в сутки перед охотой. Отдых — это не слабость, это стратегия 👑' },
]

export default function DiaryPage({ uid, selectedDate }) {
  const [entries, setEntries] = useState([])
  const [text, setText] = useState('')
  const [selectedTags, setSelectedTags] = useState([])
  const [expandedEntry, setExpandedEntry] = useState(null)
  const [animKey, setAnimKey] = useState(0)
  const [activeCard, setActiveCard] = useState(null)
  const [showFuture, setShowFuture] = useState(false)
  const [futureText, setFutureText] = useState('')
  const [futureDate, setFutureDate] = useState('')
  const prevDate = useRef(selectedDate)

  useEffect(() => {
    if (!selectedDate) return
    if (prevDate.current !== selectedDate) {
      setAnimKey(k => k + 1)
      prevDate.current = selectedDate
    }
    return subscribeEntries(uid, selectedDate, setEntries)
  }, [uid, selectedDate])

  const toggleTag = (tag) =>
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])

  const save = async () => {
    if (!text.trim()) return
    await addEntry(uid, { text: text.trim(), tags: selectedTags })
    setText('')
    setSelectedTags([])
  }

  const saveFuture = async () => {
    if (!futureText.trim() || !futureDate) return
    await addEntry(uid, {
      text: futureText.trim(),
      tags: ['✉️ Письмо себе'],
      deliverAt: futureDate,
      isFutureLetter: true
    })
    setFutureText('')
    setFutureDate('')
    setShowFuture(false)
  }

  const dateLabel = selectedDate ? format(selectedDate, 'd MMMM', { locale: ru }) : ''
  const dayLabel = selectedDate ? format(selectedDate, 'EEEE', { locale: ru }) : ''
  const randomCard = CARDS[new Date().getDate() % CARDS.length]

  return (
    <div key={animKey} style={{ animation: 'slideIn 0.35s cubic-bezier(0.4,0,0.2,1)' }}>
      <style>{`
        @keyframes slideIn { from { opacity:0; transform:translateX(24px); } to { opacity:1; transform:translateX(0); } }
        @keyframes popIn { from { opacity:0; transform:scale(0.85) translateY(10px); } to { opacity:1; transform:scale(1) translateY(0); } }
        .tag-pill { transition: all 0.15s; cursor: pointer; }
        .tag-pill:hover { transform: translateY(-1px); }
        .entry-row { transition: all 0.2s; cursor: pointer; }
        .entry-row:hover { background: var(--bg2) !important; }
        .card-btn { transition: all 0.2s; }
        .card-btn:hover { transform: scale(1.08); }
        .save-btn { transition: all 0.2s; }
        .save-btn:hover { opacity: 0.88; transform: translateY(-1px); }
      `}</style>

      {/* Карточка дня — в правом углу */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <button className="card-btn" onClick={() => setActiveCard(randomCard)} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 14px', borderRadius: 20,
          background: 'linear-gradient(135deg, #667eea22, #764ba222)',
          border: '1px solid #667eea44',
          fontSize: 13, fontWeight: 600, color: 'var(--accent)',
          cursor: 'pointer'
        }}>
          ✨ Карточка дня
        </button>
      </div>

      {/* Всплывающая карточка */}
      {activeCard && (
        <div onClick={() => setActiveCard(null)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
          zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: activeCard.color,
            borderRadius: 28, padding: '36px 32px',
            maxWidth: 340, width: '90%', textAlign: 'center',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
            animation: 'popIn 0.3s cubic-bezier(0.4,0,0.2,1)'
          }}>
            <div style={{ fontSize: 72, marginBottom: 8, lineHeight: 1 }}>{activeCard.emoji}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: activeCard.accent, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10 }}>
              {activeCard.title}
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.7, color: '#333', margin: 0 }}>{activeCard.text}</p>
            <button onClick={() => setActiveCard(null)} style={{
              marginTop: 24, padding: '10px 28px', borderRadius: 14,
              background: activeCard.accent, color: '#fff',
              fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer'
            }}>Спасибо! 🌟</button>
          </div>
        </div>
      )}

      {/* Основной блок дневника */}
      <div style={{ display: 'flex', gap: 0, borderRadius: 24, overflow: 'hidden', boxShadow: '0 4px 24px rgba(102,126,234,0.10)' }}>

        {/* Боковая дата */}
        <div style={{
          writingMode: 'vertical-rl', textOrientation: 'mixed',
          transform: 'rotate(180deg)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '28px 12px',
          background: 'linear-gradient(180deg, #667eea, #764ba2)',
          minWidth: 52, color: '#fff',
          fontSize: 13, fontWeight: 700,
          letterSpacing: 2, userSelect: 'none'
        }}>
          {dateLabel}
        </div>

        {/* Левая панель */}
        <div style={{
          width: 180, background: '#FAFAF8',
          borderRight: '1px solid var(--border)',
          padding: '20px 16px',
          display: 'flex', flexDirection: 'column', gap: 16
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#999', textTransform: 'uppercase', letterSpacing: 1.5 }}>
            {dayLabel}
          </div>

          {/* Метки */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#666', marginBottom: 8 }}>Мои метки</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {TAGS.map(tag => (
                <button key={tag} className="tag-pill" onClick={() => toggleTag(tag)} style={{
                  padding: '5px 10px', borderRadius: 10, fontSize: 12, fontWeight: 500,
                  textAlign: 'left',
                  background: selectedTags.includes(tag) ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'var(--bg2)',
                  color: selectedTags.includes(tag) ? '#fff' : 'var(--text2)',
                  border: 'none'
                }}>
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Письмо себе */}
          <button onClick={() => setShowFuture(true)} style={{
            padding: '8px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600,
            background: 'linear-gradient(135deg, #f093fb22, #f5576c22)',
            color: '#f5576c', border: '1px solid #f5576c44',
            cursor: 'pointer', textAlign: 'left', marginTop: 'auto'
          }}>
            ✉️ Письмо себе
          </button>
        </div>

        {/* Правая часть — поле ввода */}
        <div style={{
          flex: 1, background: 'var(--surface)',
          padding: '24px 20px',
          display: 'flex', flexDirection: 'column', gap: 12
        }}>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Напишите здесь что-нибудь..."
            style={{
              flex: 1, minHeight: 220,
              background: 'transparent', border: 'none',
              fontSize: 15, color: 'var(--text)',
              lineHeight: 1.9, resize: 'none',
              fontStyle: text ? 'normal' : 'italic',
              fontFamily: 'inherit', padding: 0, outline: 'none'
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text3)' }}>{text.length} символов</span>
            <button className="save-btn" onClick={save} disabled={!text.trim()} style={{
              padding: '10px 28px', borderRadius: 14,
              background: text.trim() ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'var(--bg3)',
              color: text.trim() ? '#fff' : 'var(--text3)',
              fontWeight: 600, fontSize: 14, border: 'none', cursor: text.trim() ? 'pointer' : 'default'
            }}>
              Сохранить ✓
            </button>
          </div>
        </div>
      </div>

      {/* Письмо себе в будущее — модалка */}
      {showFuture && (
        <div onClick={() => setShowFuture(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
          zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'var(--surface)', borderRadius: 24, padding: '32px 28px',
            maxWidth: 380, width: '90%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
            animation: 'popIn 0.3s cubic-bezier(0.4,0,0.2,1)'
          }}>
            <div style={{ fontSize: 32, textAlign: 'center', marginBottom: 8 }}>✉️</div>
            <h3 style={{ textAlign: 'center', marginBottom: 4, fontSize: 18, fontWeight: 700 }}>Письмо себе в будущее</h3>
            <p style={{ textAlign: 'center', color: 'var(--text3)', fontSize: 13, marginBottom: 20 }}>
              Напиши себе — оно появится в дневнике в выбранную дату
            </p>
            <textarea
              value={futureText}
              onChange={e => setFutureText(e.target.value)}
              placeholder="Дорогой я в будущем..."
              rows={5}
              style={{ width: '100%', borderRadius: 12, marginBottom: 12, fontSize: 14, padding: '12px 14px', background: 'var(--bg2)', border: '1px solid var(--border)', color: 'var(--text)', resize: 'none', fontFamily: 'inherit', outline: 'none' }}
            />
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', display: 'block', marginBottom: 6 }}>
                Доставить в этот день:
              </label>
              <input
                type="date"
                value={futureDate}
                onChange={e => setFutureDate(e.target.value)}
                min={format(addDays(new Date(), 1), 'yyyy-MM-dd')}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg2)', color: 'var(--text)', fontSize: 14, fontFamily: 'inherit', outline: 'none' }}
              />
            </div>
            <button onClick={saveFuture} disabled={!futureText.trim() || !futureDate} style={{
              width: '100%', padding: '12px', borderRadius: 14,
              background: futureText.trim() && futureDate ? 'linear-gradient(135deg, #f093fb, #f5576c)' : 'var(--bg3)',
              color: futureText.trim() && futureDate ? '#fff' : 'var(--text3)',
              fontWeight: 700, fontSize: 15, border: 'none',
              cursor: futureText.trim() && futureDate ? 'pointer' : 'default'
            }}>
              Отправить в будущее 🚀
            </button>
          </div>
        </div>
      )}

      {/* Записи дня — компактные */}
      {entries.length > 0 && (
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {entries.map((e, i) => (
            <div key={e.id} className="entry-row"
              onClick={() => setExpandedEntry(expandedEntry === e.id ? null : e.id)}
              style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 14, padding: '12px 16px',
                animation: `slideIn 0.25s ease ${i * 0.04}s both`
              }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, color: 'var(--text3)' }}>
                    {e.createdAt ? format(e.createdAt.toDate(), 'HH:mm') : ''}
                  </span>
                  {(e.tags || []).map(tag => (
                    <span key={tag} style={{
                      fontSize: 10, padding: '2px 7px', borderRadius: 8,
                      background: 'linear-gradient(135deg, #667eea22, #764ba222)',
                      color: 'var(--accent)', fontWeight: 600
                    }}>{tag}</span>
                  ))}
                  {/* Превью текста */}
                  {expandedEntry !== e.id && (
                    <span style={{ fontSize: 13, color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200 }}>
                      {e.text}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, color: 'var(--text3)' }}>{expandedEntry === e.id ? '▲' : '▼'}</span>
                  <button onClick={ev => { ev.stopPropagation(); deleteEntry(uid, e.id) }} style={{ color: 'var(--text3)', fontSize: 14, background: 'none', border: 'none', cursor: 'pointer' }}>🗑</button>
                </div>
              </div>
              {expandedEntry === e.id && (
                <p style={{ color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: 1.7, margin: '10px 0 0', fontSize: 14 }}>
                  {e.text}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}