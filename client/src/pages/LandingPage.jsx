// client/src/pages/LandingPage.jsx
import { useNavigate } from 'react-router-dom'
import { useEffect, useRef } from 'react'

export default function LandingPage() {
  const navigate = useNavigate()
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 1,
    }))

    let animId
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(132,177,121,0.6)'
        ctx.fill()
      })
      particles.forEach((a, i) => particles.slice(i + 1).forEach(b => {
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        if (d < 120) {
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.strokeStyle = `rgba(162,203,139,${0.15 * (1 - d / 120)})`
          ctx.lineWidth = 0.5
          ctx.stroke()
        }
      }))
      animId = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(animId)
  }, [])

  return (
    <div style={styles.container}>
      <canvas ref={canvasRef} style={styles.canvas} />

      <div style={styles.content}>
        {/* Logo */}
        <div style={styles.logoWrap}>
          <div style={styles.logoIcon}>📚</div>
          <span style={styles.logoText}>Teacher Assessment CRM</span>
        </div>

        {/* Heading */}
        <h1 style={styles.heading}>
          Welcome Back
        </h1>
        <p style={styles.subheading}>Choose your portal to continue</p>

        {/* Cards */}
        <div style={styles.cards}>
          <div
            style={styles.card}
            onClick={() => navigate('/admin/login')}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-6px)'
              e.currentTarget.style.boxShadow = '0 20px 60px rgba(132,177,121,0.4)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)'
            }}
          >
            <div style={styles.cardIcon}>🛡️</div>
            <div style={styles.cardLine} />
            <h2 style={styles.cardTitle}>ADMIN LOGIN</h2>
            <p style={styles.cardDesc}>Manage teachers, analytics & system settings</p>
            <div style={styles.cardBtn}>Enter →</div>
          </div>

          <div
            style={styles.card}
            onClick={() => navigate('/login')}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-6px)'
              e.currentTarget.style.boxShadow = '0 20px 60px rgba(132,177,121,0.4)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)'
            }}
          >
            <div style={styles.cardIcon}>👩‍🏫</div>
            <div style={styles.cardLine} />
            <h2 style={styles.cardTitle}>TEACHER LOGIN</h2>
            <p style={styles.cardDesc}>Access your dashboard, sessions & assessments</p>
            <div style={styles.cardBtn}>Enter →</div>
          </div>
        </div>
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
  canvas: {
    position: 'absolute',
    top: 0, left: 0,
    width: '100%', height: '100%',
    pointerEvents: 'none',
  },
  content: {
    position: 'relative',
    zIndex: 1,
    textAlign: 'center',
    padding: '40px 20px',
    width: '100%',
    maxWidth: '700px',
  },
  logoWrap: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    marginBottom: '48px',
  },
  logoIcon: { fontSize: '28px' },
  logoText: {
    color: 'rgb(199,234,187)',
    fontSize: '16px',
    fontWeight: '600',
    letterSpacing: '2px',
    textTransform: 'uppercase',
  },
  heading: {
    color: '#ffffff',
    fontSize: '48px',
    fontWeight: '700',
    margin: '0 0 12px',
    letterSpacing: '-1px',
  },
  subheading: {
    color: 'rgba(199,234,187,0.6)',
    fontSize: '16px',
    marginBottom: '48px',
    letterSpacing: '1px',
  },
  cards: {
    display: 'flex',
    gap: '24px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  card: {
    background: 'rgba(13,33,55,0.8)',
    border: '1px solid rgba(132,177,121,0.3)',
    borderRadius: '16px',
    padding: '36px 32px',
    width: '260px',
    cursor: 'pointer',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
    backdropFilter: 'blur(10px)',
  },
  cardIcon: {
    fontSize: '40px',
    marginBottom: '16px',
  },
  cardLine: {
    height: '2px',
    background: 'linear-gradient(90deg, transparent, rgb(132,177,121), transparent)',
    marginBottom: '16px',
  },
  cardTitle: {
    color: 'rgb(199,234,187)',
    fontSize: '14px',
    fontWeight: '700',
    letterSpacing: '2px',
    margin: '0 0 10px',
  },
  cardDesc: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: '13px',
    lineHeight: '1.6',
    margin: '0 0 20px',
  },
  cardBtn: {
    color: 'rgb(132,177,121)',
    fontSize: '14px',
    fontWeight: '600',
    letterSpacing: '1px',
  },
}