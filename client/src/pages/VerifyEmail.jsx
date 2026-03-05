// client/src/pages/VerifyEmail.jsx
import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { authAPI } from '../services/api'
import { ArrowLeft, Mail, ShieldCheck } from 'lucide-react'

export default function VerifyEmail() {
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email || ''
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [countdown, setCountdown] = useState(60)
  const [mounted, setMounted] = useState(false)
  const inputRefs = useRef([])

  useEffect(() => {
    setMounted(true)
    inputRefs.current[0]?.focus()
  }, [])

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  const handleChange = (index, e) => {
    const value = e.target.value.replace(/\D/g, '')
    if (!value) {
      const newOtp = [...otp]
      newOtp[index] = ''
      setOtp(newOtp)
      return
    }
    if (value.length === 6) {
      setOtp(value.split(''))
      inputRefs.current[5].focus()
      return
    }
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    if (index < 5) inputRefs.current[index + 1].focus()
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      const newOtp = [...otp]
      if (otp[index]) {
        newOtp[index] = ''
        setOtp(newOtp)
      } else if (index > 0) {
        newOtp[index - 1] = ''
        setOtp(newOtp)
        inputRefs.current[index - 1].focus()
      }
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length) {
      setOtp(pasted.split(''))
      inputRefs.current[Math.min(pasted.length - 1, 5)].focus()
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const otpString = otp.join('')
    if (otpString.length !== 6) return setError('Please enter the complete 6-digit code')
    setLoading(true)
    setError('')
    try {
      await authAPI.verifyEmail({ email, otp: otpString })
      setSuccess('Email verified! Redirecting to login...')
      setTimeout(() => navigate('/login'), 1500)
    } catch (err) {
      setError(err.message || 'Invalid code. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    try {
      await authAPI.resendOtp({ email })
      setCountdown(60)
      setSuccess('New code sent! Check your inbox.')
      setError('')
    } catch {
      setError('Failed to resend. Please try again.')
    }
  }

  const filled = otp.filter(d => d !== '').length

  return (
    <div style={s.page}>
      {/* Decorative background blobs */}
      <div style={s.blob1} />
      <div style={s.blob2} />
      <div style={s.blob3} />

      {/* Grid overlay */}
      <div style={s.grid} />

      {/* Back button */}
      <button style={s.backBtn} onClick={() => navigate('/signup')}>
        <ArrowLeft size={15} />
        <span>Back to Signup</span>
      </button>

      {/* Card */}
      <div style={{
        ...s.card,
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(24px)',
        transition: 'opacity 0.5s ease, transform 0.5s ease',
      }}>

        {/* Icon */}
        <div style={s.iconWrap}>
          <div style={s.iconRing} />
          <div style={s.iconInner}>
            <Mail size={28} color="rgb(132,177,121)" strokeWidth={1.5} />
          </div>
        </div>

        {/* Heading */}
        <h1 style={s.title}>Check your inbox</h1>
        <p style={s.subtitle}>
          We sent a 6-digit code to
        </p>
        <p style={s.email}>{email || 'your email'}</p>

        {/* Progress bar */}
        <div style={s.progressWrap}>
          <div style={{ ...s.progressBar, width: `${(filled / 6) * 100}%` }} />
        </div>

        {/* OTP inputs */}
        <form onSubmit={handleSubmit}>
          <div style={s.otpRow}>
            {otp.map((digit, idx) => (
              <div key={idx} style={s.otpCell}>
                <input
                  ref={el => inputRefs.current[idx] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleChange(idx, e)}
                  onKeyDown={e => handleKeyDown(idx, e)}
                  onPaste={handlePaste}
                  style={{
                    ...s.otpInput,
                    borderColor: digit
                      ? 'rgb(132,177,121)'
                      : 'rgba(132,177,121,0.2)',
                    background: digit
                      ? 'rgba(132,177,121,0.12)'
                      : 'rgba(255,255,255,0.03)',
                    color: digit ? 'rgb(199,234,187)' : 'rgba(255,255,255,0.2)',
                    boxShadow: digit
                      ? '0 0 16px rgba(132,177,121,0.25)'
                      : 'none',
                    transform: digit ? 'scale(1.06)' : 'scale(1)',
                  }}
                />
                {/* Dot indicator */}
                <div style={{
                  ...s.dot,
                  background: digit ? 'rgb(132,177,121)' : 'rgba(132,177,121,0.2)',
                  transform: digit ? 'scaleX(1)' : 'scaleX(0.4)',
                }} />
              </div>
            ))}
          </div>

          {/* Separator */}
          <div style={s.sep}>
            <div style={s.sepLine} />
            <span style={s.sepText}>{filled}/6 digits</span>
            <div style={s.sepLine} />
          </div>

          {/* Error / success */}
          {error && (
            <div style={s.error}>
              <span style={s.errorDot} />
              {error}
            </div>
          )}
          {success && (
            <div style={s.successBox}>
              <ShieldCheck size={15} color="rgb(132,177,121)" />
              {success}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading || filled < 6}
            style={{
              ...s.submitBtn,
              opacity: (loading || filled < 6) ? 0.5 : 1,
              cursor: (loading || filled < 6) ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? (
              <span style={s.spinnerWrap}>
                <span style={s.spinner} />
                Verifying...
              </span>
            ) : (
              'Verify Email'
            )}
          </button>
        </form>

        {/* Resend */}
        <div style={s.resendWrap}>
          {countdown > 0 ? (
            <span style={s.resendTimer}>
              Resend code in
              <span style={s.countdown}> {countdown}s</span>
            </span>
          ) : (
            <button onClick={handleResend} style={s.resendBtn}>
              Didn't receive it? <span style={s.resendLink}>Resend Code</span>
            </button>
          )}
        </div>

        {/* Footer note */}
        <p style={s.footerNote}>
          Check your spam folder if you can't find the email.
        </p>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse-ring {
          0% { transform: scale(0.95); opacity: 0.6; }
          50% { transform: scale(1.05); opacity: 0.3; }
          100% { transform: scale(0.95); opacity: 0.6; }
        }
      `}</style>
    </div>
  )
}

const s = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: "'Nunito', sans-serif",
    background: '#0a1628',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden',
  },

  // Background blobs matching color palette
  blob1: {
    position: 'absolute', top: '-120px', right: '-80px',
    width: '400px', height: '400px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(132,177,121,0.12) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  blob2: {
    position: 'absolute', bottom: '-100px', left: '-100px',
    width: '350px', height: '350px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(199,234,187,0.08) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  blob3: {
    position: 'absolute', top: '40%', left: '15%',
    width: '200px', height: '200px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(162,203,139,0.06) 0%, transparent 70%)',
    pointerEvents: 'none',
  },

  // Subtle grid
  grid: {
    position: 'absolute', inset: 0, pointerEvents: 'none',
    backgroundImage: `
      linear-gradient(rgba(132,177,121,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(132,177,121,0.04) 1px, transparent 1px)
    `,
    backgroundSize: '48px 48px',
  },

  backBtn: {
    position: 'absolute', top: 24, left: 24,
    background: 'rgba(132,177,121,0.08)',
    border: '1px solid rgba(132,177,121,0.2)',
    borderRadius: 8, color: 'rgb(132,177,121)',
    cursor: 'pointer', display: 'flex', alignItems: 'center',
    gap: 6, fontWeight: 600, fontSize: 13, padding: '8px 14px',
    fontFamily: "'Nunito', sans-serif",
    transition: 'all 0.2s',
  },

  card: {
    background: 'rgba(10,22,40,0.85)',
    backdropFilter: 'blur(20px)',
    borderRadius: 24,
    padding: '44px 40px 36px',
    maxWidth: 420,
    width: '100%',
    border: '1px solid rgba(132,177,121,0.18)',
    boxShadow: '0 32px 80px rgba(0,0,0,0.4), inset 0 1px 0 rgba(132,177,121,0.1)',
    position: 'relative',
    zIndex: 1,
    textAlign: 'center',
  },

  // Icon
  iconWrap: {
    position: 'relative',
    width: 72, height: 72,
    margin: '0 auto 24px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  iconRing: {
    position: 'absolute', inset: 0, borderRadius: '50%',
    border: '2px solid rgba(132,177,121,0.25)',
    animation: 'pulse-ring 3s ease-in-out infinite',
  },
  iconInner: {
    width: 60, height: 60, borderRadius: '50%',
    background: 'rgba(132,177,121,0.1)',
    border: '1px solid rgba(132,177,121,0.3)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },

  title: {
    color: '#fff',
    fontSize: 24, fontWeight: 800,
    margin: '0 0 8px',
    letterSpacing: '-0.5px',
  },
  subtitle: {
    color: 'rgba(199,234,187,0.5)',
    fontSize: 14, margin: '0 0 4px',
  },
  email: {
    color: 'rgb(162,203,139)',
    fontSize: 14, fontWeight: 700,
    margin: '0 0 24px',
    wordBreak: 'break-all',
  },

  // Progress bar
  progressWrap: {
    height: 3, background: 'rgba(132,177,121,0.1)',
    borderRadius: 999, marginBottom: 24, overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    background: 'linear-gradient(90deg, rgb(132,177,121), rgb(199,234,187))',
    borderRadius: 999,
    transition: 'width 0.3s ease',
  },

  // OTP
  otpRow: {
    display: 'flex', justifyContent: 'center',
    gap: 10, marginBottom: 20,
  },
  otpCell: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', gap: 6,
  },
  otpInput: {
    width: 50, height: 58,
    textAlign: 'center',
    fontSize: 24, fontWeight: 800,
    borderRadius: 12,
    border: '2px solid',
    outline: 'none',
    transition: 'all 0.2s ease',
    fontFamily: "'Nunito', sans-serif",
  },
  dot: {
    width: 20, height: 2,
    borderRadius: 999,
    transition: 'all 0.3s ease',
  },

  // Separator
  sep: {
    display: 'flex', alignItems: 'center',
    gap: 10, marginBottom: 16,
  },
  sepLine: {
    flex: 1, height: 1,
    background: 'rgba(132,177,121,0.12)',
  },
  sepText: {
    fontSize: 11, color: 'rgba(132,177,121,0.4)',
    fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase',
  },

  // Error / success
  error: {
    background: 'rgba(239,68,68,0.08)',
    border: '1px solid rgba(239,68,68,0.2)',
    borderRadius: 10, color: '#f87171',
    padding: '10px 14px',
    marginBottom: 14,
    fontSize: 13, fontWeight: 600,
    display: 'flex', alignItems: 'center', gap: 8,
    textAlign: 'left',
  },
  errorDot: {
    width: 6, height: 6, borderRadius: '50%',
    background: '#f87171', flexShrink: 0,
  },
  successBox: {
    background: 'rgba(132,177,121,0.08)',
    border: '1px solid rgba(132,177,121,0.25)',
    borderRadius: 10, color: 'rgb(162,203,139)',
    padding: '10px 14px',
    marginBottom: 14,
    fontSize: 13, fontWeight: 600,
    display: 'flex', alignItems: 'center', gap: 8,
    textAlign: 'left',
  },

  // Submit
  submitBtn: {
    width: '100%',
    background: 'linear-gradient(135deg, rgb(132,177,121), rgb(162,203,139))',
    color: '#0a1628',
    border: 'none', borderRadius: 12,
    padding: '14px',
    fontSize: 15, fontWeight: 800,
    letterSpacing: '0.3px',
    fontFamily: "'Nunito', sans-serif",
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 20px rgba(132,177,121,0.3)',
    marginBottom: 20,
  },
  spinnerWrap: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'center', gap: 8,
  },
  spinner: {
    display: 'inline-block',
    width: 14, height: 14,
    border: '2px solid rgba(10,22,40,0.3)',
    borderTopColor: '#0a1628',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },

  // Resend
  resendWrap: {
    textAlign: 'center', marginBottom: 16,
  },
  resendTimer: {
    fontSize: 13, color: 'rgba(132,177,121,0.4)', fontWeight: 600,
  },
  countdown: {
    color: 'rgb(132,177,121)', fontWeight: 800,
  },
  resendBtn: {
    background: 'none', border: 'none',
    fontSize: 13, color: 'rgba(199,234,187,0.5)',
    cursor: 'pointer', fontFamily: "'Nunito', sans-serif",
  },
  resendLink: {
    color: 'rgb(132,177,121)', fontWeight: 800,
    textDecoration: 'underline',
  },

  footerNote: {
    fontSize: 11, color: 'rgba(132,177,121,0.25)',
    textAlign: 'center', margin: 0,
    letterSpacing: '0.2px',
  },
}