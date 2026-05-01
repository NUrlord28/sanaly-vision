import { useState, useEffect } from 'react'
import { subscribeNotes, addNote, deleteNote } from '../lib/db'

const NOTE_COLORS = [
  { bg: '#FFF9C4', border: '#F9A825' },
  { bg: '#E8F5E9', border: '#66BB6A' },
  { bg: '#E3F2FD', border: '#42A5F5' },
  { bg: '#FCE4EC', border: '#EF9A9A' },
  { bg: '#F3E5F5', border: '#CE93D8' },
  { bg: '#FFF3E0', border: '#FFA726' },
]

export default function NotesPage({ uid }) {
  const [notes, setNotes] = useState([])
  const [text, setText] = useState('')
  const [color, setColor] = useState(0)
  const [isWriting, setIsWriting] = useState(false)

  useEffect(() => subscribeNotes(uid, setNotes), [uid])

  const save = async () => {
    if (!text.trim()) return
    await addNote(uid, { text: text.trim(), colorIndex: color })
    setText('')
    setIsWriting(false)
  }

  return (
    <div>
      <style>{`
        @keyframes popIn { from{opacity:0;transform:scale(0.92) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        .note-card { transition: all 0.2s; }
        .note-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.13) !important; }
        .del-btn { transition: all 0.15s; }
        .del-btn:hover { background: rgba(239,68,68,0.15) !important; color: #EF4444 !important; }
      `}</style>

      {/* Кнопка новой заметки */}
      {!isWriting ? (
        <button onClick={() => setIsWriting(true)} style={{
          display: 'flex', alignItems: 'center', gap: 10,
          width: '100%', padding: '16px 20px', borderRadius: 18,
          background: 'var(--surface)', border: '2px dashed var(--border)',
          color: 'var(--text3)', fontSize: 15, marginBottom: 20,
          cursor: 'pointer', transition: 'all 0.2s'
        }}>
          <span style={{ fontSize: 20 }}>💡</span>
          Новая идея или заметка...
        </button>
      ) : (
        <div style={{
          background: NOTE_COLORS[color].bg,
          border: `2px solid ${NOTE_COLORS[color].border}`,
          borderRadius: 20, padding: 20, marginBottom: 20,
          animation: 'popIn 0.25s ease',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
        }}>
          <textarea autoFocus value={text} onChange={e => setText(e.target.value)}
            placeholder="Запиши идею пока не забыл..." rows={4}
            style={{
              background: 'transparent', border: 'none', outline: 'none',
              fontSize: 15, lineHeight: 1.8, width: '100%',
              color: '#333', fontFamily: 'inherit', resize: 'none'
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {NOTE_COLORS.map((c, i) => (
                <div key={i} onClick={() => setColor(i)} style={{
                  width: 22, height: 22, borderRadius: '50%',
                  background: c.border,
                  border: color === i ? '3px solid #333' : '2px solid transparent',
                  cursor: 'pointer', transition: 'transform 0.15s',
                  transform: color === i ? 'scale(1.2)' : 'scale(1)'
                }} />
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => { setIsWriting(false); setText('') }} style={{
                padding: '8px 16px', borderRadius: 10, fontSize: 13,
                background: 'rgba(0,0,0,0.08)', color: '#555',
                fontWeight: 500, border: 'none', cursor: 'pointer'
              }}>Отмена</button>
              <button onClick={save} disabled={!text.trim()} style={{
                padding: '8px 20px', borderRadius: 10, fontSize: 13, fontWeight: 600,
                background: text.trim() ? NOTE_COLORS[color].border : '#ccc',
                color: '#fff', border: 'none', cursor: text.trim() ? 'pointer' : 'default'
              }}>Сохранить ✓</button>
            </div>
          </div>
        </div>
      )}

      {/* Счётчик */}
      {notes.length > 0 && (
        <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 12, fontWeight: 500 }}>
          {notes.length} {notes.length === 1 ? 'заметка' : notes.length < 5 ? 'заметки' : 'заметок'}
        </div>
      )}

      {/* Сетка заметок */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        gap: 14
      }}>
        {notes.map((n, i) => {
          const c = NOTE_COLORS[n.colorIndex ?? 0]
          return (
            <div key={n.id} className="note-card" style={{
              background: c.bg,
              border: `1.5px solid ${c.border}`,
              borderRadius: 16, padding: '14px 12px 10px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
              animation: `popIn 0.25s ease ${i * 0.03}s both`,
              position: 'relative', minHeight: 100,
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between'
            }}>
              <p style={{
                fontSize: 14, lineHeight: 1.6, color: '#333',
                whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                marginBottom: 10, flex: 1
              }}>{n.text}</p>

              {/* Кнопка удалить — всегда видна внизу карточки */}
              <button
                className="del-btn"
                onClick={() => deleteNote(uid, n.id)}
                style={{
                  alignSelf: 'flex-end',
                  padding: '4px 10px', borderRadius: 8,
                  background: 'rgba(0,0,0,0.06)',
                  color: '#999', border: 'none', cursor: 'pointer',
                  fontSize: 12, fontWeight: 500,
                  display: 'flex', alignItems: 'center', gap: 4
                }}
              >
                🗑 Удалить
              </button>
            </div>
          )
        })}
      </div>

      {notes.length === 0 && !isWriting && (
        <div style={{ textAlign: 'center', color: 'var(--text3)', marginTop: 48 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>💭</div>
          <p style={{ fontSize: 14 }}>Здесь будут твои идеи и заметки</p>
        </div>
      )}
    </div>
  )
}