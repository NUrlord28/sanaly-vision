import { db } from './firebase'
import { collection, addDoc, updateDoc, deleteDoc, doc, orderBy, query, onSnapshot, serverTimestamp, where, Timestamp } from 'firebase/firestore'
import { startOfDay, endOfDay } from 'date-fns'

const col = (uid, name) => collection(db, 'users', uid, name)

const toTimestamp = (date) => Timestamp.fromDate(startOfDay(date))
const toTimestampEnd = (date) => Timestamp.fromDate(endOfDay(date))

export const addEntry = (uid, data) => addDoc(col(uid, 'entries'), { ...data, createdAt: serverTimestamp() })
export const updateEntry = (uid, id, data) => updateDoc(doc(db, 'users', uid, 'entries', id), data)
export const deleteEntry = (uid, id) => deleteDoc(doc(db, 'users', uid, 'entries', id))
export const subscribeEntries = (uid, date, cb) => {
  if (!uid || !date) return () => {}
  return onSnapshot(query(col(uid, 'entries'), where('createdAt', '>=', toTimestamp(date)), where('createdAt', '<=', toTimestampEnd(date)), orderBy('createdAt', 'desc')), snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}

export const addTask = (uid, data) => addDoc(col(uid, 'tasks'), { ...data, done: false, createdAt: serverTimestamp() })
export const updateTask = (uid, id, data) => updateDoc(doc(db, 'users', uid, 'tasks', id), data)
export const deleteTask = (uid, id) => deleteDoc(doc(db, 'users', uid, 'tasks', id))
export const subscribeTasks = (uid, date, cb) => {
  if (!uid || !date) return () => {}
  return onSnapshot(query(col(uid, 'tasks'), where('createdAt', '>=', toTimestamp(date)), where('createdAt', '<=', toTimestampEnd(date)), orderBy('createdAt', 'desc')), snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}

export const addHabit = (uid, data) => addDoc(col(uid, 'habits'), { ...data, createdAt: serverTimestamp() })
export const updateHabit = (uid, id, data) => updateDoc(doc(db, 'users', uid, 'habits', id), data)
export const deleteHabit = (uid, id) => deleteDoc(doc(db, 'users', uid, 'habits', id))
export const subscribeHabits = (uid, cb) => {
  if (!uid) return () => {}
  return onSnapshot(query(col(uid, 'habits'), orderBy('createdAt', 'asc')), snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}

export const addMood = (uid, data) => addDoc(col(uid, 'moods'), { ...data, createdAt: serverTimestamp() })
export const subscribeMoods = (uid, date, cb) => {
  if (!uid || !date) return () => {}
  return onSnapshot(query(col(uid, 'moods'), where('createdAt', '>=', toTimestamp(date)), where('createdAt', '<=', toTimestampEnd(date)), orderBy('createdAt', 'desc')), snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}

export const addNote = (uid, data) => addDoc(col(uid, 'notes'), { ...data, createdAt: serverTimestamp() })
export const updateNote = (uid, id, data) => updateDoc(doc(db, 'users', uid, 'notes', id), data)
export const deleteNote = (uid, id) => deleteDoc(doc(db, 'users', uid, 'notes', id))
export const subscribeNotes = (uid, cb) => {
  if (!uid) return () => {}
  return onSnapshot(query(col(uid, 'notes'), orderBy('createdAt', 'desc')), snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}
