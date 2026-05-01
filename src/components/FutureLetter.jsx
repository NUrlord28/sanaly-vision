import { useState, useEffect } from 'react'
import { db } from '../lib/firebase'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

const LETTER_KEY = 'letter_checked_' + format(new Date(), 'yyyy-MM-dd')

export default function FutureLetter({ uid }) {
  const [letter, setLetter] = useState(null)
  const [isOpen, setIsOpen] = useState(false)
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (localStorage.getItem(LETTER_KEY)) return
    const check = async () => {
      try {
        const today = format(new Date(), 'yyyy-MM-dd')
        const col = collection(db, 'users', uid, 'entries')
        const q = query(col,
          where('isFutureLetter', '==', true),
          where('deliverAt', '==', today)
        )
        const snap = await getDocs(q)
        if (!snap.empty) {
          const d = snap.docs[0]
          setLetter({ id: d.id, ...d.data() })
          setTimeout(() => setShow(true), 1200)
        }
      } catch(e) {}
    }
    check()
  }, [uid])

  const close = () => {
    setShow(false)
    localStorage.setItem(LETTER_KEY, '1')
  }

  if (!letter || !show) return null

  const sentDate = letter.createdAt?.toDate
    ? format(letter.createdAt.toDate(), 'd MMMM yyyy', { locale: ru })
    : ''

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(10,8,20,0.75)',
      backdropFilter: 'blur(12px)',
      zIndex: 3000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20
    }}>
      <style>{`
        @keyframes floatIn {
          from { opacity:0; transform:translateY(60px) scale(0.9); }
          to   { opacity:1; transform:translateY(0) scale(1); }
        }
        @keyframes contentReveal {
          from { opacity:0; transform:translateY(16px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes envPulse {
          0%,100% { transform:scale(1); }
          50%      { transform:scale(1.04); }
        }
      `}</style>

      {!isOpen ? (
        <div style={{ textAlign: 'center', animation: 'floatIn 0.6s cubic-bezier(0.34,1.56,0.64,1)' }}>
          <div style={{ animation: 'envPulse 2s ease infinite', display: 'inline-block', cursor: 'pointer' }}
            onClick={() => setIsOpen(true)}>
            <div style={{
              width: 200, height: 140, margin: '0 auto',
              background: 'linear-gradient(135deg, #fdf6e3, #fae8c8)',
              borderRadius: 16,
              boxShadow: '0 20px 60px rgba(249,168,37,0.4), 0 4px 20px rgba(0,0,0,0.3)',
              border: '2px solid rgba(249,168,37,0.5)',
              position: 'relative', overflow: 'hidden'
            }}>
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: '45%',
                background: 'linear-gradient(135deg, rgba(249,168,37,0.7), rgba(255,143,0,0.7))',
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)'
              }} />
              <div style={{
                position: 'absolute', top: '50%', left: '50%',
                transform: 'translate(-50%,-50%)',
                width: 52, height: 52, borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, boxShadow: '0 4px 16px rgba(102,126,234,0.5)',
                border: '3px solid #fff', zIndex: 2
              }}>
                <span>✉️</span>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 28, color: '#fff' }}>
            <div style={{
              fontSize: 22, fontWeight: 800, marginBottom: 8,
              color: '#F9A825'
            }}>
              Письмо из прошлого
            </div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)', marginBottom: 6 }}>
              Ты написал это {sentDate}
            </div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 28 }}>
              Нажми на конверт чтобы открыть
            </div>
            <button onClick={() => setIsOpen(true)} style={{
              padding: '12px 32px', borderRadius: 14, fontWeight: 700,
              fontSize: 15, cursor: 'pointer', border: 'none',
              background: 'linear-gradient(135deg, #F9A825, #FF8F00)',
              color: '#fff', boxShadow: '0 4px 20px rgba(249,168,37,0.5)'
            }}>
              Открыть письмо
            </button>
          </div>
        </div>
      ) : (
        <div style={{
          background: 'linear-gradient(160deg, #fdf6e3, #fae8c8, #fff9f0)',
          borderRadius: 24, padding: '36px 28px',
          maxWidth: 400, width: '100%',
          boxShadow: '0 32px 80px rgba(0,0,0,0.4)',
          animation: 'contentReveal 0.45s cubic-bezier(0.34,1.2,0.64,1)',
          position: 'relative'
        }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>💌</div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2,
              textTransform: 'uppercase', color: '#F9A825', marginBottom: 4 }}>
              Письмо себе
            </div>
            {sentDate && (
              <div style={{ fontSize: 12, color: '#9B8B6E' }}>Написано {sentDate}</div>
            )}
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.7)',
            borderRadius: 16, padding: '20px',
            marginBottom: 24,
            border: '1px solid rgba(249,168,37,0.2)',
            backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, rgba(249,168,37,0.15) 27px, rgba(249,168,37,0.15) 28px)',
            minHeight: 100
          }}>
            <p style={{
              fontSize: 15, lineHeight: 1.9, color: '#4A3728',
              fontFamily: 'Georgia, serif', margin: 0
            }}>
              {letter.text}
            </p>
          </div>

          <div style={{
            textAlign: 'right', marginBottom: 24,
            fontFamily: 'Georgia, serif', color: '#9B8B6E',
            fontSize: 14, fontStyle: 'italic'
          }}>
            — С любовью, прошлый ты
          </div>

          <button onClick={close} style={{
            width: '100%', padding: '13px', borderRadius: 16,
            fontWeight: 700, fontSize: 15,
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            color: '#fff', border: 'none', cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(102,126,234,0.4)'
          }}>
            Спасибо, прошлый я
          </button>
        </div>
      )}
    </div>
  )
}
