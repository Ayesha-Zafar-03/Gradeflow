import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Shield, User, Lock, Eye, EyeOff, ArrowRight, AlertCircle, ShieldCheck } from 'lucide-react'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [focused, setFocused] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await axios.post('/api/admin/login', form)
      localStorage.setItem('adminToken', res.data.token)
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Invalid admin credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&display=swap');
        @keyframes slideUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-6px)} 40%,80%{transform:translateX(6px)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.6} }
        .admin-card { animation: slideUp 0.55s cubic-bezier(.22,1,.36,1) both; }
        .error-shake { animation: shake 0.4s ease; }
        .input-wrap { transition: all 0.2s ease; }
        .input-wrap:hover { border-color: rgb(162,203,139) !important; }
        .submit-btn { transition: all 0.22s ease; }
        .submit-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 28px rgba(132,177,121,0.45) !important; }
        .back-link:hover { color: rgb(132,177,121) !important; }
        .eye-btn:hover { color: rgb(80,130,70) !important; }
      `}</style>

      {/* Background */}
      <div style={s.blob1} />
      <div style={s.blob2} />
      <div style={s.blob3} />
      <div style={s.grid} />

      {/* Decorative shield watermark */}
      <div style={s.watermark}>
        <Shield size={320} color="rgba(132,177,121,0.04)" />
      </div>

      <div className="admin-card" style={s.card}>

        <button className="back-link" onClick={() => navigate('/')} style={s.backBtn}>← Back to home</button>

        {/* Logo + admin badge */}
        <div style={s.logoWrap}>
          <div style={s.logoIcon}>
            <ShieldCheck size={26} color="white" />
          </div>
          <div>
            <div style={s.logoTitle}>Teacher CRM</div>
            <div style={s.adminBadge}>
              <span style={s.adminDot} />
              Admin Console
            </div>
          </div>
        </div>

        {/* Heading */}
        <div style={s.headWrap}>
          <h1 style={s.heading}>Admin Sign In</h1>
          <p style={s.subheading}>Restricted access — authorized personnel only</p>
        </div>

        {/* Security notice */}
        <div style={s.securityNote}>
          <Shield size={13} color="rgb(80,130,70)" style={{ flexShrink: 0 }} />
          <span>Secure admin portal — all activity is logged</span>
        </div>

        {/* Error */}
        {error && (
          <div className="error-shake" style={s.errorBanner}>
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={s.form}>

          {/* Username */}
          <div style={s.fieldWrap}>
            <label style={s.label}>Username</label>
            <div className="input-wrap" style={{ ...s.inputBox, borderColor: focused === 'user' ? 'rgb(132,177,121)' : 'rgb(220,232,218)', boxShadow: focused === 'user' ? '0 0 0 3px rgba(132,177,121,0.15)' : 'none' }}>
              <User size={16} color={focused === 'user' ? 'rgb(132,177,121)' : '#94a3b8'} style={{ flexShrink: 0, transition: 'color 0.2s' }} />
              <input
                type="text"
                placeholder="Admin username"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                onFocus={() => setFocused('user')}
                onBlur={() => setFocused(null)}
                required
                style={s.input}
              />
            </div>
          </div>

          {/* Password */}
          <div style={s.fieldWrap}>
            <label style={s.label}>Password</label>
            <div className="input-wrap" style={{ ...s.inputBox, borderColor: focused === 'pass' ? 'rgb(132,177,121)' : 'rgb(220,232,218)', boxShadow: focused === 'pass' ? '0 0 0 3px rgba(132,177,121,0.15)' : 'none' }}>
              <Lock size={16} color={focused === 'pass' ? 'rgb(132,177,121)' : '#94a3b8'} style={{ flexShrink: 0, transition: 'color 0.2s' }} />
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Admin password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                onFocus={() => setFocused('pass')}
                onBlur={() => setFocused(null)}
                required
                style={s.input}
              />
              <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)} style={s.eyeBtn}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button type="submit" className="submit-btn" disabled={loading} style={{ ...s.submitBtn, opacity: loading ? 0.8 : 1, cursor: loading ? 'not-allowed' : 'pointer', marginTop: 8 }}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                Authenticating...
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                <ShieldCheck size={16} /> Sign In to Admin <ArrowRight size={15} />
              </span>
            )}
          </button>
        </form>

        {/* Footer note */}
        <div style={s.footerNote}>
          Not an admin?{' '}
          <span onClick={() => navigate('/login')} style={s.footerLink}>Teacher login →</span>
        </div>
      </div>
    </div>
  )
}

const s = {
  page: { minHeight: '100vh', background: 'rgb(248,253,246)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Nunito', sans-serif", position: 'relative', overflow: 'hidden', padding: '40px 20px' },
  blob1: { position: 'fixed', top: -140, right: -140, width: 420, height: 420, borderRadius: '50%', background: 'radial-gradient(circle, rgba(132,177,121,0.18) 0%, transparent 70%)', pointerEvents: 'none' },
  blob2: { position: 'fixed', bottom: -100, left: -100, width: 350, height: 350, borderRadius: '50%', background: 'radial-gradient(circle, rgba(199,234,187,0.25) 0%, transparent 70%)', pointerEvents: 'none' },
  blob3: { position: 'fixed', top: '35%', left: '-5%', width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(162,203,139,0.12) 0%, transparent 70%)', pointerEvents: 'none' },
  grid: { position: 'fixed', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(132,177,121,0.06) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' },
  watermark: { position: 'fixed', bottom: -60, right: -60, pointerEvents: 'none', zIndex: 0 },
  card: { position: 'relative', zIndex: 1, background: '#fff', borderRadius: 24, padding: '40px 40px 36px', width: '100%', maxWidth: 420, boxShadow: '0 4px 6px rgba(0,0,0,0.03), 0 20px 60px rgba(132,177,121,0.12), 0 0 0 1px rgba(199,234,187,0.6)', display: 'flex', flexDirection: 'column' },
  backBtn: { background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 13, fontWeight: 600, alignSelf: 'flex-start', marginBottom: 24, padding: 0, fontFamily: 'inherit' },
  logoWrap: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 },
  logoIcon: { width: 44, height: 44, borderRadius: 14, background: 'linear-gradient(135deg, rgb(80,130,70), rgb(50,100,45))', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(80,130,70,0.45)' },
  logoTitle: { fontSize: 15, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.3px' },
  adminBadge: { display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, fontWeight: 800, color: 'rgb(80,130,70)', letterSpacing: '1.5px', textTransform: 'uppercase', background: 'rgb(232,245,189)', padding: '2px 8px', borderRadius: 999, marginTop: 3, width: 'fit-content' },
  adminDot: { width: 6, height: 6, borderRadius: '50%', background: 'rgb(132,177,121)', display: 'inline-block', animation: 'pulse 2s infinite' },
  headWrap: { marginBottom: 16 },
  heading: { fontSize: 26, fontWeight: 900, color: '#0f172a', margin: '0 0 6px', letterSpacing: '-0.5px' },
  subheading: { fontSize: 13, color: '#94a3b8', margin: 0, fontWeight: 500 },
  securityNote: { display: 'flex', alignItems: 'center', gap: 7, background: 'rgb(240,252,236)', border: '1px solid rgb(199,234,187)', borderRadius: 10, padding: '9px 13px', fontSize: 12, fontWeight: 700, color: 'rgb(60,110,50)', marginBottom: 20 },
  errorBanner: { display: 'flex', alignItems: 'center', gap: 9, background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, padding: '11px 14px', color: '#dc2626', fontSize: 13, fontWeight: 600, marginBottom: 18 },
  form: { display: 'flex', flexDirection: 'column', gap: 18 },
  fieldWrap: { display: 'flex', flexDirection: 'column' },
  label: { fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 7 },
  inputBox: { display: 'flex', alignItems: 'center', gap: 10, border: '1.5px solid rgb(220,232,218)', borderRadius: 12, padding: '11px 14px', background: '#fafffe', transition: 'all 0.2s' },
  input: { flex: 1, border: 'none', outline: 'none', fontSize: 14, fontWeight: 600, color: '#0f172a', background: 'transparent', fontFamily: 'inherit' },
  eyeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center', padding: 0 },
  submitBtn: { background: 'linear-gradient(135deg, rgb(80,130,70), rgb(50,100,45))', color: '#fff', border: 'none', borderRadius: 12, padding: '13px', fontSize: 15, fontWeight: 800, fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(80,130,70,0.35)' },
  footerNote: { textAlign: 'center', fontSize: 13, color: '#94a3b8', marginTop: 24, fontWeight: 500 },
  footerLink: { color: 'rgb(80,130,70)', fontWeight: 800, cursor: 'pointer' },
}