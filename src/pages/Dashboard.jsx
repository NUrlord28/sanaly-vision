import FutureLetter from '../components/FutureLetter'
import GratitudePage from './GratitudePage'
import WeeklyCalendar from '../components/WeeklyCalendar'
import SleepTracker from '../components/SleepTracker'
import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import DiaryPage from './DiaryPage'
import HabitsPage from './HabitsPage'
import TasksPage from './TasksPage'
import MoodPage from './MoodPage'
import NotesPage from './NotesPage'
import LessonsPage from './LessonsPage'

const TABS = [
  { id: 'diary',     label: 'Diary',     icon: '📖' },
  { id: 'tasks',     label: 'Tasks',     icon: '✅' },
  { id: 'habits',    label: 'Habits',    icon: '🎯' },
  { id: 'mood',      label: 'Mood',      icon: '😊' },
  { id: 'notes',     label: 'Notes',     icon: '💡' },
  { id: 'gratitude', label: 'Gratitude', icon: '🙏' },
  { id: 'lessons',   label: 'Lessons',   icon: '🪞' },
]

const SLEEP_KEY = 'sleep_v2_' + new Date().toDateString()

export default function Dashboard({ user, theme, toggleTheme }) {
  const [tab, setTab] = useState('diary')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showSleep, setShowSleep] = useState(false)
  const { logout } = useAuth()

  useEffect(() => {
    if (!localStorage.getItem(SLEEP_KEY)) {
      setTimeout(() => setShowSleep(true), 1000)
    }
  }, [])

  const handleSleepClose = () => {
    localStorage.setItem(SLEEP_KEY, '1')
    setShowSleep(false)
  }

  const pages = {
    diary:     <DiaryPage uid={user.uid} selectedDate={selectedDate} />,
    tasks:     <TasksPage uid={user.uid} selectedDate={selectedDate} />,
    habits:    <HabitsPage uid={user.uid} />,
    mood:      <MoodPage uid={user.uid} selectedDate={selectedDate} />,
    notes:     <NotesPage uid={user.uid} />,
    gratitude: <GratitudePage uid={user.uid} selectedDate={selectedDate} />,
    lessons:   <LessonsPage uid={user.uid} />,
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '0 16px', minHeight: '100vh' }}>

      <FutureLetter uid={user.uid} />
      {showSleep && <SleepTracker uid={user.uid} onClose={handleSleepClose} />}

      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 0', borderBottom: '1px solid var(--border)', marginBottom: 16
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>🧠</span>
          <span style={{ fontWeight: 600, fontSize: 17 }}>Sanaly Vision</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <img src={user.photoURL} alt="" style={{ width: 28, height: 28, borderRadius: '50%' }} />
          <button onClick={() => setShowSleep(true)} style={{
            padding: '6px 10px', borderRadius: 8, background: 'var(--bg2)', fontSize: 14
          }} title="Трекер сна">😴</button>
          <button onClick={toggleTheme} style={{
            padding: '6px 10px', borderRadius: 8, background: 'var(--bg2)', fontSize: 16
          }}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button onClick={logout} style={{
            padding: '6px 10px', borderRadius: 8, background: 'var(--bg2)', fontSize: 13, fontWeight: 500
          }}>Exit</button>
        </div>
      </header>

      <WeeklyCalendar selectedDate={selectedDate} onDateChange={setSelectedDate} />

      <nav style={{ display: 'flex', gap: 4, marginBottom: 28, overflowX: 'auto' }}>
        {TABS.map(({ id, label, icon }) => (
          <button key={id} onClick={() => setTab(id)} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 14px', borderRadius: 10, whiteSpace: 'nowrap',
            background: tab === id ? 'var(--accent)' : 'var(--bg2)',
            color: tab === id ? '#fff' : 'var(--text2)',
            fontWeight: tab === id ? 500 : 400, fontSize: 14,
            border: 'none', cursor: 'pointer'
          }}>
            <span>{icon}</span>{label}
          </button>
        ))}
      </nav>

      <main style={{ paddingBottom: 48 }}>{pages[tab]}</main>
    </div>
  )
}
