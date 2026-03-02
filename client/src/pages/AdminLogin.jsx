import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Shield, User, Lock, Eye, EyeOff } from 'lucide-react'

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
      <div style={styles.card}>
        <button style={styles.back} onClick={() => navigate('/')}>← Back</button>

        <div style={styles.header}>
          <Shield size={48} color="rgb(132,177,121)" />
          <h1 style={styles.title}>ADMIN LOGIN</h1>
          <div style={styles.titleLine} />
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputWrap}>
            <User size={18} color="rgb(132,177,121)" />
            <input
              style={styles.input}
              type="text"
              placeholder="Username"
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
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
    width: '100vw',
    height: '100vh',
    background: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Nunito', sans-serif",
    overflow: 'hidden',
    position: 'fixed',
    top: 0,
    left: 0,
  },
  card: {
    background: 'linear-gradient(145deg, rgba(232,245,189,0.7), rgba(199,234,187,0.7), rgba(162,203,139,0.7), rgba(132,177,121,0.7))',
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
  form: { display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' },
  inputWrap: {
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255,255,255,0.9)',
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
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    padding: '14px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(132,177,121,0.25)',
  },
}