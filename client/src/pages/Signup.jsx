import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authAPI } from '../services/api'
import { GraduationCap, User, Mail, Lock, Building2, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react'

export default function Signup() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name: '', email: '', password: '', school_name: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [focused, setFocused] = useState(null)

  const validate = () => {
    const e = {}
    if (!form.full_name.trim()) e.full_name = 'Full name is required'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Please enter a valid email'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return }
    setLoading(true); setServerError('')
    try {
      await authAPI.signup(form)
      navigate('/verify-email', { state: { email: form.email } })
    } catch (err) {
      setServerError(err.response?.data?.message || err.response?.data?.error || 'Signup failed. Please try again.')
    } finally { setLoading(false) }
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' })
  }

  const passwordStrength = () => {
    if (!form.password) return null
    if (form.password.length < 6) return { label: 'Too short', color: '#ef4444', width: '20%' }
    if (form.password.length < 8) return { label: 'Weak', color: '#f59e0b', width: '45%' }
    if (form.password.length < 12) return { label: 'Good', color: 'rgb(132,177,121)', width: '70%' }
    return { label: 'Strong', color: 'rgb(80,140,70)', width: '100%' }
  }
  const strength = passwordStrength()

  const fields = [
    { name: 'full_name', label: 'Full Name', placeholder: 'Jane Smith', type: 'text', Icon: User, required: true },
    { name: 'email', label: 'Email Address', placeholder: 'you@school.com', type: 'email', Icon: Mail, required: true },
    { name: 'school_name', label: 'School Name', placeholder: 'Optional — e.g. Westwood Academy', type: 'text', Icon: Building2, required: false },
  ]

  return (
    <div style={s.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&display=swap');
        @keyframes slideUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-6px)} 40%,80%{transform:translateX(6px)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .signup-card { animation: slideUp 0.55s cubic-bezier(.22,1,.36,1) both; }
        .error-shake { animation: shake 0.4s ease; }
        .input-wrap { transition: all 0.2s ease; }
        .input-wrap:hover { border-color: rgb(162,203,139) !important; }
        .submit-btn { transition: all 0.22s ease; }
        .submit-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 28px rgba(132,177,121,0.45) !important; }
        .back-link:hover { color: rgb(132,177,121) !important; }
        .field-error { animation: slideUp 0.25s ease; }
      `}</style>

      <div style={s.blob1} />
      <div style={s.blob2} />
      <div style={s.blob3} />
      <div style={s.grid} />

      <div className="signup-card" style={s.card}>

        <button className="back-link" onClick={() => navigate('/')} style={s.backBtn}>← Back to home</button>

        {/* Logo */}
        <div style={s.logoWrap}>
          <div style={s.logoIcon}><GraduationCap size={26} color="white" /></div>
          <div>
            <div style={s.logoTitle}>Teacher CRM</div>
            <div style={s.logoSub}>Assessment Platform</div>
          </div>
        </div>

        <div style={s.headWrap}>
          <h1 style={s.heading}>Create your account</h1>
          <p style={s.subheading}>Start grading smarter in minutes — free forever</p>
        </div>

        {/* Server error */}
        {serverError && (
          <div className="error-shake" style={s.errorBanner}>
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={s.form}>

          {/* Text fields */}
          {fields.map(({ name, label, placeholder, type, Icon, required }) => (
            <div key={name} style={s.fieldWrap}>
              <label style={s.label}>{label}{!required && <span style={{ color: '#94a3b8', fontWeight: 500, fontSize: 11, marginLeft: 5 }}>(optional)</span>}</label>
              <div className="input-wrap" style={{ ...s.inputBox, borderColor: errors[name] ? 'rgba(239,68,68,0.5)' : focused === name ? 'rgb(132,177,121)' : 'rgb(220,232,218)', boxShadow: errors[name] ? '0 0 0 3px rgba(239,68,68,0.1)' : focused === name ? '0 0 0 3px rgba(132,177,121,0.15)' : 'none' }}>
                <Icon size={16} color={errors[name] ? '#ef4444' : focused === name ? 'rgb(132,177,121)' : '#94a3b8'} style={{ flexShrink: 0, transition: 'color 0.2s' }} />
                <input
                  type={type} name={name} placeholder={placeholder} value={form[name]}
                  onChange={handleChange}
                  onFocus={() => setFocused(name)}
                  onBlur={() => setFocused(null)}
                  required={required}
                  style={s.input}
                />
                {form[name] && !errors[name] && name !== 'school_name' && (
                  <CheckCircle size={15} color="rgb(132,177,121)" style={{ flexShrink: 0 }} />
                )}
              </div>
              {errors[name] && <div className="field-error" style={s.fieldError}><AlertCircle size={12} />{errors[name]}</div>}
            </div>
          ))}

          {/* Password field */}
          <div style={s.fieldWrap}>
            <label style={s.label}>Password</label>
            <div className="input-wrap" style={{ ...s.inputBox, borderColor: errors.password ? 'rgba(239,68,68,0.5)' : focused === 'pass' ? 'rgb(132,177,121)' : 'rgb(220,232,218)', boxShadow: errors.password ? '0 0 0 3px rgba(239,68,68,0.1)' : focused === 'pass' ? '0 0 0 3px rgba(132,177,121,0.15)' : 'none' }}>
              <Lock size={16} color={errors.password ? '#ef4444' : focused === 'pass' ? 'rgb(132,177,121)' : '#94a3b8'} style={{ flexShrink: 0, transition: 'color 0.2s' }} />
              <input
                type={showPass ? 'text' : 'password'} name="password"
                placeholder="Min 6 characters" value={form.password}
                onChange={handleChange} onFocus={() => setFocused('pass')} onBlur={() => setFocused(null)}
                required style={s.input}
              />
              <button type="button" onClick={() => setShowPass(!showPass)} style={s.eyeBtn}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <div className="field-error" style={s.fieldError}><AlertCircle size={12} />{errors.password}</div>}
            {/* Password strength */}
            {strength && !errors.password && (
              <div style={{ marginTop: 8 }}>
                <div style={{ height: 4, background: 'rgb(232,245,189)', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: strength.width, background: strength.color, borderRadius: 999, transition: 'all 0.3s ease' }} />
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: strength.color, marginTop: 4 }}>{strength.label} password</div>
              </div>
            )}
          </div>

          {/* Terms */}
          <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.6, fontWeight: 500 }}>
            By creating an account you agree to our{' '}
            <span style={{ color: 'rgb(80,130,70)', fontWeight: 700, cursor: 'pointer' }}>Terms of Service</span>{' '}and{' '}
            <span style={{ color: 'rgb(80,130,70)', fontWeight: 700, cursor: 'pointer' }}>Privacy Policy</span>.
          </div>

          {/* Submit */}
          <button type="submit" className="submit-btn" disabled={loading} style={{ ...s.submitBtn, opacity: loading ? 0.75 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                Creating account...
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                Create Account <ArrowRight size={16} />
              </span>
            )}
          </button>
        </form>

        <div style={s.divider}>
          <div style={s.dividerLine} />
          <span style={s.dividerText}>already a member?</span>
          <div style={s.dividerLine} />
        </div>

        <p style={s.loginText}>
          <Link to="/login" style={s.loginLink}>Sign in to your account →</Link>
        </p>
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
  card: { position: 'relative', zIndex: 1, background: '#fff', borderRadius: 24, padding: '36px 40px 32px', width: '100%', maxWidth: 440, boxShadow: '0 4px 6px rgba(0,0,0,0.03), 0 20px 60px rgba(132,177,121,0.12), 0 0 0 1px rgba(199,234,187,0.6)', display: 'flex', flexDirection: 'column' },
  backBtn: { background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 13, fontWeight: 600, alignSelf: 'flex-start', marginBottom: 20, padding: 0, fontFamily: 'inherit' },
  logoWrap: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 },
  logoIcon: { width: 44, height: 44, borderRadius: 14, background: 'linear-gradient(135deg, rgb(132,177,121), rgb(80,140,70))', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(132,177,121,0.4)' },
  logoTitle: { fontSize: 15, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.3px' },
  logoSub: { fontSize: 10, color: 'rgb(132,177,121)', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' },
  headWrap: { marginBottom: 22 },
  heading: { fontSize: 24, fontWeight: 900, color: '#0f172a', margin: '0 0 5px', letterSpacing: '-0.5px' },
  subheading: { fontSize: 13, color: '#64748b', margin: 0, fontWeight: 500 },
  errorBanner: { display: 'flex', alignItems: 'center', gap: 9, background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, padding: '11px 14px', color: '#dc2626', fontSize: 13, fontWeight: 600, marginBottom: 18 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  fieldWrap: { display: 'flex', flexDirection: 'column' },
  label: { fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 7 },
  inputBox: { display: 'flex', alignItems: 'center', gap: 10, border: '1.5px solid rgb(220,232,218)', borderRadius: 12, padding: '11px 14px', background: '#fafffe', transition: 'all 0.2s' },
  input: { flex: 1, border: 'none', outline: 'none', fontSize: 14, fontWeight: 600, color: '#0f172a', background: 'transparent', fontFamily: 'inherit' },
  eyeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center', padding: 0 },
  fieldError: { display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#dc2626', fontWeight: 600, marginTop: 6 },
  submitBtn: { background: 'linear-gradient(135deg, rgb(132,177,121), rgb(80,140,70))', color: '#fff', border: 'none', borderRadius: 12, padding: '13px', fontSize: 15, fontWeight: 800, fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(132,177,121,0.35)', marginTop: 4 },
  divider: { display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0 0' },
  dividerLine: { flex: 1, height: 1, background: 'rgb(232,245,189)' },
  dividerText: { fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' },
  loginText: { textAlign: 'center', fontSize: 13, margin: '12px 0 0', fontWeight: 500 },
  loginLink: { color: 'rgb(80,130,70)', fontWeight: 800, textDecoration: 'none' },
}