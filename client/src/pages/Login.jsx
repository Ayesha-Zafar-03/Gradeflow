import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { User, Lock, Eye, EyeOff, Mail } from 'lucide-react'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      {/* Hero / Decorative triangles */}
      <div style={styles.tri1} />
      <div style={styles.tri2} />
      <div style={styles.tri3} />

      <div style={styles.card}>
        <button style={styles.back} onClick={() => navigate('/')}>← Back</button>

        <div style={styles.header}>
          <User size={48} color="rgb(132,177,121)" />
          <h1 style={styles.title}>TEACHER LOGIN</h1>
          <div style={styles.titleLine} />
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputWrap}>
            <Mail size={18} color="rgb(132,177,121)" />
            <input
              style={styles.input}
              type="email"
              placeholder="Email ID"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div style={styles.inputWrap}>
            <Lock size={18} color="rgb(132,177,121)" />
            <input
              style={styles.input}
              type={showPass ? 'text' : 'password'}
              placeholder="Password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
            />
            <button type="button" style={styles.showBtn} onClick={() => setShowPass(!showPass)}>
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <div style={styles.row}>
            <label style={styles.remember}>
              <input type="checkbox" style={{ accentColor: 'rgb(132,177,121)' }} />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" style={styles.forgot}>Forgot Password?</Link>
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button
            type="submit"
            style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }}
            disabled={loading}
            onMouseEnter={e => !loading && (e.currentTarget.style.background = 'rgb(162,203,139)')}
            onMouseLeave={e => !loading && (e.currentTarget.style.background = 'rgb(132,177,121)')}
          >
            {loading ? 'LOGGING IN...' : 'LOGIN'}
          </button>
        </form>

        <p style={styles.signupText}>
          Don't have an account?{' '}
          <Link to="/signup" style={styles.signupLink}>Sign Up</Link>
        </p>
      </div>
    </div>
  )
}

const styles = {
  container: {
    width: '100vw',
    height: '100vh',
    background: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Nunito', sans-serif",
    position: 'fixed',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
  tri1: {
    position: 'absolute', top: '-80px', right: '-80px',
    width: '300px', height: '300px',
    background: 'rgba(132,177,121,0.15)',
    clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
    transform: 'rotate(20deg)',
  },
  tri2: {
    position: 'absolute', bottom: '-60px', left: '-60px',
    width: '250px', height: '250px',
    background: 'rgba(199,234,187,0.15)',
    clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
    transform: 'rotate(-30deg)',
  },
  tri3: {
    position: 'absolute', top: '30%', right: '8%',
    width: '150px', height: '150px',
    background: 'rgba(162,203,139,0.1)',
    clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
    transform: 'rotate(15deg)',
  },
  card: {
    background: 'linear-gradient(145deg, rgba(232,245,189,0.6), rgba(199,234,187,0.6), rgba(162,203,139,0.6), rgba(132,177,121,0.6))',
    borderRadius: '24px',
    padding: '50px 40px',
    width: '100%',
    maxWidth: '400px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.08)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    backdropFilter: 'blur(12px)',
  },
  back: {
    background: 'none',
    border: 'none',
    color: 'rgb(132,177,121)',
    cursor: 'pointer',
    fontSize: '14px',
    alignSelf: 'flex-start',
    marginBottom: '24px',
    fontWeight: '600',
  },
  header: { textAlign: 'center', marginBottom: '36px' },
  title: { color: '#0f172a', fontSize: '24px', fontWeight: '800', margin: '16px 0 8px' },
  titleLine: { width: '60px', height: '3px', background: 'rgb(132,177,121)', margin: '0 auto', borderRadius: '2px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' },
  inputWrap: {
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255,255,255,0.85)',
    border: '1px solid rgba(132,177,121,0.5)',
    borderRadius: '12px',
    padding: '10px 14px',
    gap: '10px',
    transition: 'all 0.3s ease',
  },
  input: {
    flex: 1,
    border: 'none',
    outline: 'none',
    fontSize: '14px',
    fontWeight: 600,
    color: '#0f172a',
    background: 'transparent',
  },
  showBtn: { background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  remember: { display: 'flex', alignItems: 'center', gap: '6px', color: '#0f172a', fontSize: '12px', cursor: 'pointer' },
  forgot: { color: '#0f172a', fontSize: '12px', textDecoration: 'none' },
  error: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '8px', color: '#f87171', padding: '10px 14px', fontSize: '13px', textAlign: 'center' },
  submitBtn: { background: 'rgb(132,177,121)', color: '#ffffff', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.3s ease', boxShadow: '0 4px 12px rgba(132,177,121,0.25)' },
  signupText: { textAlign: 'center', color: '#0f172a', fontSize: '13px', marginTop: '20px', letterSpacing: '0.5px' },
  signupLink: { color: 'rgb(162,203,139)', fontWeight: '700', textDecoration: 'none' },
}