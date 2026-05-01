import { useState } from 'react'
import { format, startOfWeek, addDays, isSameDay, addWeeks, subWeeks } from 'date-fns'
import { ru } from 'date-fns/locale'

export default function WeeklyCalendar({ selectedDate, onDateChange }) {
  const today = new Date()
  const [weekOffset, setWeekOffset] = useState(0)

  const baseDate = weekOffset === 0 ? today : addWeeks(today, weekOffset)
  const start = startOfWeek(baseDate, { weekStartsOn: 1 })
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))

  const monthLabel = format(start, 'LLLL yyyy', { locale: ru })

  return (
    <div style={{
      background: 'var(--surface)',
      borderRadius: 24,
      border: '1px solid var(--border)',
      marginBottom: 24,
      boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
      overflow: 'hidden'
    }}>
      {/* Шапка с месяцем и стрелками */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px 0',
      }}>
        <button onClick={() => setWeekOffset(w => w - 1)} style={{
          width: 32, height: 32, borderRadius: '50%',
          background: 'var(--bg2)', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, color: 'var(--text2)', transition: 'all 0.15s'
        }}>‹</button>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', textTransform: 'capitalize' }}>
            {monthLabel}
          </div>
          {weekOffset !== 0 && (
            <button onClick={() => setWeekOffset(0)} style={{
              fontSize: 11, color: 'var(--accent)', background: 'none',
              border: 'none', cursor: 'pointer', fontWeight: 500, marginTop: 2
            }}>
              Сегодня
            </button>
          )}
        </div>

        <button onClick={() => setWeekOffset(w => w + 1)} style={{
          width: 32, height: 32, borderRadius: '50%',
          background: 'var(--bg2)', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, color: 'var(--text2)', transition: 'all 0.15s'
        }}>›</button>
      </div>

      {/* Дни недели */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        padding: '12px 8px 16px',
      }}>
        {days.map((day) => {
          const isSelected = isSameDay(day, selectedDate)
          const isToday = isSameDay(day, today)
          const isPast = day < today && !isToday

          return (
            <button
              key={day.toString()}
              onClick={() => onDateChange(day)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: 6, flex: 1, background: 'none', border: 'none', cursor: 'pointer',
                opacity: isPast && !isSelected ? 0.5 : 1,
                transition: 'opacity 0.15s'
              }}
            >
              <span style={{
                fontSize: 10, color: 'var(--text3)', fontWeight: 700, textTransform: 'uppercase'
              }}>
                {format(day, 'EEEEEE', { locale: ru })}
              </span>

              <div style={{
                width: 40, height: 40,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderRadius: '50%', fontSize: 16, fontWeight: 700,
                background: isSelected
                  ? 'linear-gradient(135deg, #667eea, #764ba2)'
                  : isToday ? 'var(--green)22' : 'transparent',
                color: isSelected ? '#fff' : isToday ? 'var(--green)' : 'var(--text)',
                border: isToday && !isSelected ? '1.5px solid var(--green)' : 'none',
                boxShadow: isSelected ? '0 4px 12px rgba(102,126,234,0.4)' : 'none',
                transition: 'all 0.2s cubic-bezier(0.4,0,0.2,1)'
              }}>
                {format(day, 'd')}
              </div>

              <div style={{ display: 'flex', gap: 3 }}>
                <span style={{
                  fontSize: 11,
                  filter: isSelected ? 'grayscale(0)' : 'grayscale(1)',
                  opacity: isSelected ? 1 : 0.35
                }}>⏰</span>
                <span style={{
                  fontSize: 11,
                  filter: isSelected ? 'grayscale(0)' : 'grayscale(1)',
                  opacity: isSelected ? 1 : 0.35
                }}>🌙</span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}