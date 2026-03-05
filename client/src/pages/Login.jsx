import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { GraduationCap, Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [focused, setFocused] = useState(null)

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
    <div style={s.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&display=swap');
        @keyframes slideUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-6px)} 40%,80%{transform:translateX(6px)} }
        .login-card { animation: slideUp 0.55s cubic-bezier(.22,1,.36,1) both; }
        .error-banner { animation: shake 0.4s ease; }
        .input-field { transition: all 0.2s ease; }
        .input-field:hover { border-color: rgb(162,203,139) !important; }
        .submit-btn { transition: all 0.2s ease; }
        .submit-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 28px rgba(132,177,121,0.45) !important; }
        .submit-btn:active:not(:disabled) { transform: translateY(0); }
        .back-link { transition: color 0.2s; }
        .back-link:hover { color: rgb(132,177,121) !important; }
        .toggle-btn { transition: color 0.2s; }
        .toggle-btn:hover { color: rgb(80,130,70) !important; }
        .forgot-link { transition: color 0.2s; }
        .forgot-link:hover { color: rgb(80,130,70) !important; }
      `}</style>

      {/* Background decorations */}
      <div style={s.blob1} />
      <div style={s.blob2} />
      <div style={s.blob3} />
      <div style={s.blob4} />

      {/* Grid pattern overlay */}
      <div style={s.grid} />

      <div className="login-card" style={s.card}>

        {/* Back button */}
        <button className="back-link" onClick={() => navigate('/')} style={s.backBtn}>
          ← Back to home
        </button>

        {/* Logo */}
        <div style={s.logoWrap}>
          <div style={s.logoIcon}>
            <GraduationCap size={26} color="white" />
          </div>
          <div>
            <div style={s.logoTitle}>Teacher CRM</div>
            <div style={s.logoSub}>Assessment Platform</div>
          </div>
        </div>

        {/* Heading */}
        <div style={s.headWrap}>
          <h1 style={s.heading}>Welcome back</h1>
          <p style={s.subheading}>Sign in to your teacher account</p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="error-banner" style={s.errorBanner}>
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={s.form}>

          {/* Email */}
          <div style={s.fieldWrap}>
            <label style={s.label}>Email address</label>
            <div className="input-field" style={{ ...s.inputBox, borderColor: focused === 'email' ? 'rgb(132,177,121)' : 'rgb(220,232,218)', boxShadow: focused === 'email' ? '0 0 0 3px rgba(132,177,121,0.15)' : 'none' }}>
              <Mail size={16} color={focused === 'email' ? 'rgb(132,177,121)' : '#94a3b8'} style={{ flexShrink: 0, transition: 'color 0.2s' }} />
              <input
                type="email"
                placeholder="you@school.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                onFocus={() => setFocused('email')}
                onBlur={() => setFocused(null)}
                required
                style={s.input}
              />
            </div>
          </div>

          {/* Password */}
          <div style={s.fieldWrap}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
              <label style={{ ...s.label, marginBottom: 0 }}>Password</label>
               <Link to="/forgot-password" style={s.forgotLink}>Forgot password?</Link>
              
            </div>
            <div className="input-field" style={{ ...s.inputBox, borderColor: focused === 'pass' ? 'rgb(132,177,121)' : 'rgb(220,232,218)', boxShadow: focused === 'pass' ? '0 0 0 3px rgba(132,177,121,0.15)' : 'none' }}>
              <Lock size={16} color={focused === 'pass' ? 'rgb(132,177,121)' : '#94a3b8'} style={{ flexShrink: 0, transition: 'color 0.2s' }} />
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Enter your password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                onFocus={() => setFocused('pass')}
                onBlur={() => setFocused(null)}
                required
                style={s.input}
              />
              <button type="button" className="toggle-btn" onClick={() => setShowPass(!showPass)} style={s.eyeBtn}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Remember me */}
          <label style={s.rememberRow}>
            <input type="checkbox" style={{ accentColor: 'rgb(132,177,121)', width: 15, height: 15 }} />
            <span style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>Remember me for 30 days</span>
          </label>

          {/* Submit */}
          <button type="submit" className="submit-btn" disabled={loading} style={{ ...s.submitBtn, opacity: loading ? 0.75 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                Signing in...
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                Sign In <ArrowRight size={16} />
              </span>
            )}
          </button>
        </form>

        {/* Divider */}
        <div style={s.divider}>
          <div style={s.dividerLine} />
          <span style={s.dividerText}>or</span>
          <div style={s.dividerLine} />
        </div>

        {/* Sign up link */}
        <p style={s.signupText}>
          Don't have an account?{' '}
          <Link to="/signup" style={s.signupLink}>Create one free →</Link>
        </p>
      </div>

      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  )
}

const s = {
  page: { minHeight: '100vh', background: 'rgb(248,253,246)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Nunito', sans-serif", position: 'relative', overflow: 'hidden', padding: '40px 20px' },
  blob1: { position: 'fixed', top: -140, right: -140, width: 420, height: 420, borderRadius: '50%', background: 'radial-gradient(circle, rgba(132,177,121,0.18) 0%, transparent 70%)', pointerEvents: 'none' },
  blob2: { position: 'fixed', bottom: -100, left: -100, width: 350, height: 350, borderRadius: '50%', background: 'radial-gradient(circle, rgba(199,234,187,0.25) 0%, transparent 70%)', pointerEvents: 'none' },
  blob3: { position: 'fixed', top: '40%', left: '-5%', width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(162,203,139,0.12) 0%, transparent 70%)', pointerEvents: 'none' },
  blob4: { position: 'fixed', bottom: '20%', right: '-3%', width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle, rgba(132,177,121,0.1) 0%, transparent 70%)', pointerEvents: 'none' },
  grid: { position: 'fixed', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(132,177,121,0.06) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' },
  card: { position: 'relative', zIndex: 1, background: '#fff', borderRadius: 24, padding: '40px 40px 36px', width: '100%', maxWidth: 420, boxShadow: '0 4px 6px rgba(0,0,0,0.03), 0 20px 60px rgba(132,177,121,0.12), 0 0 0 1px rgba(199,234,187,0.6)', display: 'flex', flexDirection: 'column' },
  backBtn: { background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 13, fontWeight: 600, alignSelf: 'flex-start', marginBottom: 24, padding: 0, fontFamily: 'inherit' },
  logoWrap: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 },
  logoIcon: { width: 44, height: 44, borderRadius: 14, background: 'linear-gradient(135deg, rgb(132,177,121), rgb(80,140,70))', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(132,177,121,0.4)' },
  logoTitle: { fontSize: 15, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.3px' },
  logoSub: { fontSize: 10, color: 'rgb(132,177,121)', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' },
  headWrap: { marginBottom: 24 },
  heading: { fontSize: 26, fontWeight: 900, color: '#0f172a', margin: '0 0 6px', letterSpacing: '-0.5px' },
  subheading: { fontSize: 14, color: '#64748b', margin: 0, fontWeight: 500 },
  errorBanner: { display: 'flex', alignItems: 'center', gap: 9, background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, padding: '11px 14px', color: '#dc2626', fontSize: 13, fontWeight: 600, marginBottom: 20 },
  form: { display: 'flex', flexDirection: 'column', gap: 18 },
  fieldWrap: { display: 'flex', flexDirection: 'column' },
  label: { fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 7 },
  inputBox: { display: 'flex', alignItems: 'center', gap: 10, border: '1.5px solid rgb(220,232,218)', borderRadius: 12, padding: '11px 14px', background: '#fafffe', transition: 'all 0.2s' },
  input: { flex: 1, border: 'none', outline: 'none', fontSize: 14, fontWeight: 600, color: '#0f172a', background: 'transparent', fontFamily: 'inherit' },
  eyeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center', padding: 0 },
  rememberRow: { display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: -4 },
  forgotLink: { fontSize: 12, fontWeight: 700, color: 'rgb(132,177,121)', textDecoration: 'none' },
  submitBtn: { background: 'linear-gradient(135deg, rgb(132,177,121), rgb(80,140,70))', color: '#fff', border: 'none', borderRadius: 12, padding: '13px', fontSize: 15, fontWeight: 800, fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(132,177,121,0.35)', marginTop: 4 },
  divider: { display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0 0' },
  dividerLine: { flex: 1, height: 1, background: 'rgb(232,245,189)' },
  dividerText: { fontSize: 12, color: '#94a3b8', fontWeight: 600 },
  signupText: { textAlign: 'center', fontSize: 13, color: '#64748b', margin: '14px 0 0', fontWeight: 500 },
  signupLink: { color: 'rgb(80,130,70)', fontWeight: 800, textDecoration: 'none' },
}