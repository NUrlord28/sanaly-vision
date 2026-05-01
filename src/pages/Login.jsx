import { useAuth } from '../hooks/useAuth'
export default function Login() {
  const { login } = useAuth()
  return (
    <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'100vh',gap:24,background:'var(--bg)'}}>
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:52,marginBottom:12}}>🧠</div>
        <h1 style={{fontSize:28,fontWeight:600,marginBottom:6}}>Sanaly Vision</h1>
        <p style={{color:'var(--text2)'}}>Your personal diary & life tracker</p>
      </div>
      <button onClick={login} style={{display:'flex',alignItems:'center',gap:12,padding:'14px 28px',borderRadius:12,background:'var(--surface)',border:'1px solid var(--border)',fontSize:15,fontWeight:500,cursor:'pointer',boxShadow:'0 4px 16px rgba(0,0,0,0.1)'}}>
        <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 20-8 20-20 0-1.3-.2-2.7-.4-4z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.1 18.9 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5.1l-6.2-5.2C29.4 35.5 26.8 36 24 36c-5.2 0-9.6-2.9-11.3-7.1l-6.5 5C9.5 39.4 16.3 44 24 44z"/><path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.1-2.3 3.9-4.1 5.2l6.2 5.2C40.5 35.6 44 30.3 44 24c0-1.3-.2-2.7-.4-4z"/></svg>
        Continue with Google
      </button>
      <p style={{color:'var(--text3)',fontSize:13}}>Your data is private — only you can access it</p>
    </div>
  )
}
