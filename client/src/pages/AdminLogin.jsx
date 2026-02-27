// client/src/pages/AdminLogin.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await axios.post('/admin/login', form)
      localStorage.setItem('adminToken', res.data.token)
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid admin credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      {/* Decorative triangles */}
      <div style={styles.tri1} />
      <div style={styles.tri2} />
      <div style={styles.tri3} />

      <div style={styles.card}>
        <button style={styles.back} onClick={() => navigate('/')}>← Back</button>

        <div style={styles.header}>
          <div style={styles.iconWrap}>🛡️</div>
          <h1 style={styles.title}>ADMIN LOGIN</h1>
          <div style={styles.titleLine} />
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <div style={styles.inputWrap}>
              <span style={styles.inputIcon}>👤</span>
              <input
                style={styles.input}
                type="text"
                placeholder="Username"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={styles.field}>
            <div style={styles.inputWrap}>
              <span style={styles.inputIcon}>🔒</span>
              <input
                style={styles.input}
                type={showPass ? 'text' : 'password'}
                placeholder="Password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
              <button type="button" style={styles.showBtn} onClick={() => setShowPass(!showPass)}>
                {showPass ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button
            type="submit"
            style={styles.submitBtn}
            disabled={loading}
            onMouseEnter={e => e.currentTarget.style.background = 'rgb(162,203,139)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgb(132,177,121)'}
          >
            {loading ? 'LOGGING IN...' : 'LOGIN'}
          </button>
        </form>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0a1628 0%, #0d2137 50%, #0a1628 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Trebuchet MS', sans-serif",
    position: 'relative',
    overflow: 'hidden',
  },
  tri1: {
    position: 'absolute', top: '-80px', right: '-80px',
    width: '300px', height: '300px',
    background: 'rgba(132,177,121,0.08)',
    clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
    transform: 'rotate(20deg)',
  },
  tri2: {
    position: 'absolute', bottom: '-60px', left: '-60px',
    width: '250px', height: '250px',
    background: 'rgba(199,234,187,0.06)',
    clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
    transform: 'rotate(-30deg)',
  },
  tri3: {
    position: 'absolute', top: '30%', left: '5%',
    width: '150px', height: '150px',
    background: 'rgba(162,203,139,0.05)',
    clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
    transform: 'rotate(15deg)',
  },
  card: {
    background: 'rgba(10,22,40,0.85)',
    border: '1px solid rgba(132,177,121,0.25)',
    borderRadius: '16px',
    padding: '40px 36px',
    width: '100%',
    maxWidth: '380px',
    boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
    backdropFilter: 'blur(12px)',
    position: 'relative',
    zIndex: 1,
  },
  back: {
    background: 'none',
    border: 'none',
    color: 'rgba(199,234,187,0.5)',
    cursor: 'pointer',
    fontSize: '13px',
    padding: '0',
    marginBottom: '24px',
    display: 'block',
    letterSpacing: '1px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '32px',
  },
  iconWrap: {
    fontSize: '36px',
    marginBottom: '12px',
  },
  title: {
    color: 'rgb(199,234,187)',
    fontSize: '20px',
    fontWeight: '700',
    letterSpacing: '3px',
    margin: '0 0 12px',
  },
  titleLine: {
    height: '2px',
    background: 'linear-gradient(90deg, transparent, rgb(132,177,121), transparent)',
    width: '80%',
    margin: '0 auto',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  field: {},
  inputWrap: {
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(132,177,121,0.2)',
    borderRadius: '8px',
    padding: '0 14px',
    gap: '10px',
  },
  inputIcon: {
    fontSize: '16px',
    opacity: 0.6,
  },
  input: {
    flex: 1,
    background: 'none',
    border: 'none',
    outline: 'none',
    color: '#fff',
    fontSize: '14px',
    padding: '13px 0',
    fontFamily: "'Trebuchet MS', sans-serif",
  },
  showBtn: {
    background: 'none',
    border: 'none',
    color: 'rgba(199,234,187,0.5)',
    cursor: 'pointer',
    fontSize: '12px',
    letterSpacing: '1px',
  },
  error: {
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.25)',
    borderRadius: '8px',
    color: '#f87171',
    padding: '10px 14px',
    fontSize: '13px',
    textAlign: 'center',
  },
  submitBtn: {
    background: 'rgb(132,177,121)',
    color: '#0a1628',
    border: 'none',
    borderRadius: '8px',
    padding: '14px',
    fontSize: '14px',
    fontWeight: '700',
    letterSpacing: '2px',
    cursor: 'pointer',
    marginTop: '8px',
    transition: 'background 0.2s ease',
  },
}