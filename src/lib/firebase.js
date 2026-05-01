import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
const firebaseConfig = {
  apiKey: "AIzaSyCnly7WgB5fgHCdb6Cfpfxn9mYwJ455VkI",
  authDomain: "sanaly-vision.firebaseapp.com",
  projectId: "sanaly-vision",
  storageBucket: "sanaly-vision.firebasestorage.app",
  messagingSenderId: "231138000556",
  appId: "1:231138000556:web:eca66d1e2b2f1ddb576909"
}
const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()
