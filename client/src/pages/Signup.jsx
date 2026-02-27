// client/src/pages/Signup.jsx
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authAPI } from '../services/api'

export default function Signup() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name: '', email: '', password: '', school_name: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')

  const validate = () => {
    const newErrors = {}
    if (!form.full_name) newErrors.full_name = 'Full name is required'
    if (!form.email) newErrors.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Email is invalid'
    if (!form.password) newErrors.password = 'Password is required'
    else if (form.password.length < 6) newErrors.password = 'Min 6 characters'
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return }
    setLoading(true)
    setServerError('')
    try {
      await authAPI.signup(form)
      navigate('/verify-email', { state: { email: form.email } })
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
  }

  const fields = [
    { name: 'full_name', label: 'Full Name', type: 'text', placeholder: 'John Doe', icon: '👤', required: true },
    { name: 'email', label: 'Email ID', type: 'email', placeholder: 'you@example.com', icon: '✉️', required: true },
    { name: 'password', label: 'Password', type: 'password', placeholder: 'Min 6 characters', icon: '🔒', required: true },
    { name: 'school_name', label: 'School Name', type: 'text', placeholder: 'Green Valley School (optional)', icon: '🏫', required: false },
  ]

  return (
    <div style={styles.container}>
      {/* Decorative triangles */}
      <div style={styles.tri1} />
      <div style={styles.tri2} />
      <div style={styles.tri3} />

      <div style={styles.card}>
        <button style={styles.back} onClick={() => navigate('/')}>← Back</button>

        <div style={styles.header}>
          <div style={styles.iconWrap}>📝</div>
          <h1 style={styles.title}>CREATE ACCOUNT</h1>
          <div style={styles.titleLine} />
          <p style={styles.subtitle}>Join as a Teacher</p>
        </div>

        {serverError && (
          <div style={styles.serverError}>{serverError}</div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          {fields.map(field => (
            <div key={field.name} style={styles.field}>
              <label style={styles.label}>{field.label}{!field.required && <span style={styles.optional}> (optional)</span>}</label>
              <div style={{
                ...styles.inputWrap,
                borderColor: errors[field.name] ? 'rgba(239,68,68,0.4)' : 'rgba(132,177,121,0.2)'
              }}>
                <span style={styles.inputIcon}>{field.icon}</span>
                <input
                  name={field.name}
                  type={field.type}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  style={styles.input}
                />
              </div>
              {errors[field.name] && (
                <span style={styles.fieldError}>⚠ {errors[field.name]}</span>
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }}
            onMouseEnter={e => !loading && (e.currentTarget.style.background = 'rgb(162,203,139)')}
            onMouseLeave={e => !loading && (e.currentTarget.style.background = 'rgb(132,177,121)')}
          >
            {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <p style={styles.loginText}>
          Already have an account?{' '}
          <Link to="/login" style={styles.loginLink}>Login</Link>
        </p>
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
    padding: '20px',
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
    position: 'absolute', top: '20%', left: '5%',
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
    maxWidth: '400px',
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
    marginBottom: '20px',
    display: 'block',
    letterSpacing: '1px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '24px',
  },
  iconWrap: {
    fontSize: '36px',
    marginBottom: '10px',
  },
  title: {
    color: 'rgb(199,234,187)',
    fontSize: '18px',
    fontWeight: '700',
    letterSpacing: '3px',
    margin: '0 0 10px',
  },
  titleLine: {
    height: '2px',
    background: 'linear-gradient(90deg, transparent, rgb(132,177,121), transparent)',
    width: '80%',
    margin: '0 auto 8px',
  },
  subtitle: {
    color: 'rgba(132,177,121,0.5)',
    fontSize: '12px',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
    margin: 0,
  },
  serverError: {
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.25)',
    borderRadius: '8px',
    color: '#f87171',
    padding: '10px 14px',
    fontSize: '13px',
    textAlign: 'center',
    marginBottom: '16px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    color: 'rgba(199,234,187,0.6)',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  },
  optional: {
    color: 'rgba(132,177,121,0.4)',
    fontWeight: '400',
    textTransform: 'none',
    letterSpacing: '0',
    fontSize: '11px',
  },
  inputWrap: {
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(132,177,121,0.2)',
    borderRadius: '8px',
    padding: '0 14px',
    gap: '10px',
    transition: 'border-color 0.2s',
  },
  inputIcon: { fontSize: '14px', opacity: 0.6 },
  input: {
    flex: 1,
    background: 'none',
    border: 'none',
    outline: 'none',
    color: '#fff',
    fontSize: '14px',
    padding: '12px 0',
    fontFamily: "'Trebuchet MS', sans-serif",
  },
  fieldError: {
    color: '#f87171',
    fontSize: '11px',
    letterSpacing: '0.5px',
  },
  submitBtn: {
    background: 'rgb(132,177,121)',
    color: '#0a1628',
    border: 'none',
    borderRadius: '8px',
    padding: '14px',
    fontSize: '13px',
    fontWeight: '700',
    letterSpacing: '2px',
    cursor: 'pointer',
    marginTop: '4px',
    transition: 'background 0.2s ease',
  },
  loginText: {
    textAlign: 'center',
    color: 'rgba(199,234,187,0.4)',
    fontSize: '13px',
    marginTop: '20px',
    marginBottom: 0,
    letterSpacing: '0.5px',
  },
  loginLink: {
    color: 'rgb(162,203,139)',
    fontWeight: '700',
    textDecoration: 'none',
  },
}