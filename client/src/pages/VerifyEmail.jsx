// client/src/pages/VerifyEmail.jsx
import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { authAPI } from '../services/api'
import { ArrowLeft } from 'lucide-react'

export default function VerifyEmail() {
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email || ''
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [countdown, setCountdown] = useState(60)
  const inputRefs = useRef([])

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
    if (otpString.length !== 6) return setError('Enter complete 6-digit code')
    setLoading(true)
    setError('')
    try {
      await authAPI.verifyEmail({ email, otp: otpString })
      setSuccess('Email verified! Redirecting to login...')
      setTimeout(() => navigate('/login'), 1500)
    } catch (err) {
      setError(err.message || 'Failed to verify OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    try {
      await authAPI.resendOtp({ email })
      setCountdown(60)
      setSuccess('New OTP sent! Check your email.')
      setError('')
    } catch {
      setError('Failed to resend OTP. Try again.')
    }
  }

  return (
    <div style={styles.container}>
      <button style={styles.backBtn} onClick={() => navigate('/signup')}>
        <ArrowLeft size={16} /> Back to Signup
      </button>

      <div style={styles.card}>
        <h1 style={styles.title}>Verify Your Email</h1>
        <p style={styles.subtitle}>
          Enter the 6-digit code sent to <strong>{email}</strong>
        </p>

        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.otpRow}>
            {otp.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => (inputRefs.current[idx] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(idx, e)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={handlePaste}
                style={{
                  ...styles.otpInput,
                  borderColor: digit ? 'rgb(132,177,121)' : 'rgba(132,177,121,0.2)',
                  color: digit ? 'rgb(132,177,121)' : 'rgba(255,255,255,0.3)',
                }}
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'VERIFYING...' : 'VERIFY EMAIL'}
          </button>
        </form>

        <p style={styles.resendText}>
          {countdown > 0 ? (
            <span>Resend code in {countdown}s</span>
          ) : (
            <button onClick={handleResend} style={styles.resendBtn}>Resend Code</button>
          )}
        </p>
      </div>
    </div>
  )
}

const styles = {
  container: { minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: "'Trebuchet MS', sans-serif", background: '#0a1628', padding: '20px', position: 'relative' },
  backBtn: { position: 'absolute', top: 20, left: 20, background: 'none', border: 'none', color: '#84b179', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 },
  card: { background: 'rgba(10,22,40,0.85)', borderRadius: 16, padding: 36, maxWidth: 400, width: '100%', border: '1px solid rgba(132,177,121,0.25)' },
  title: { color: 'rgb(132,177,121)', fontSize: 18, fontWeight: 700, textAlign: 'center', marginBottom: 8 },
  subtitle: { color: 'rgba(132,177,121,0.5)', fontSize: 13, textAlign: 'center', marginBottom: 20 },
  error: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 8, color: '#f87171', padding: 10, marginBottom: 16, textAlign: 'center', fontSize: 13 },
  success: { background: 'rgba(132,177,121,0.1)', border: '1px solid rgba(132,177,121,0.25)', borderRadius: 8, color: 'rgb(132,177,121)', padding: 10, marginBottom: 16, textAlign: 'center', fontSize: 13 },
  otpRow: { display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 20 },
  otpInput: { width: 48, height: 52, textAlign: 'center', fontSize: 22, fontWeight: 700, borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '2px solid rgba(132,177,121,0.2)', outline: 'none' },
  submitBtn: { width: '100%', background: 'rgb(132,177,121)', color: '#0a1628', border: 'none', borderRadius: 8, padding: 14, fontSize: 14, fontWeight: 700, cursor: 'pointer' },
  resendText: { textAlign: 'center', marginTop: 16, fontSize: 13 },
  resendBtn: { background: 'none', border: 'none', color: 'rgb(132,177,121)', fontWeight: 700, cursor: 'pointer', fontSize: 13 },
}