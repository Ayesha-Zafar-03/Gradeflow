import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { BookOpen, Shield, UserCheck } from 'lucide-react' // Lucide icons

// Inject Nunito font
const injectFont = () => {
  if (!document.getElementById('nunito-font')) {
    const link = document.createElement('link')
    link.id = 'nunito-font'
    link.rel = 'stylesheet'
    link.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&display=swap'
    document.head.appendChild(link)
  }
}

export default function LandingPage() {
  const navigate = useNavigate()
  const canvasRef = useRef(null)
  const [hoveredCard, setHoveredCard] = useState(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    injectFont()
    setMounted(true)

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()

    const particles = Array.from({ length: 40 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 2.5 + 1,
      opacity: Math.random() * 0.4 + 0.1,
    }))

    let animId
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(132,177,121,${p.opacity})`
        ctx.fill()
      })
      particles.forEach((a, i) => particles.slice(i + 1).forEach(b => {
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        if (d < 100) {
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.strokeStyle = `rgba(162,203,139,${0.12 * (1 - d / 100)})`
          ctx.lineWidth = 0.8
          ctx.stroke()
        }
      }))
      animId = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(animId)
  }, [])

  // Cards with Lucide icons
  const cards = [
    {
      id: 'admin',
      icon: Shield,
      label: 'ADMIN',
      title: 'Admin Portal',
      desc: 'Manage teachers, monitor sessions & system analytics',
      path: '/admin/login',
    },
    {
      id: 'teacher',
      icon: BookOpen,
      label: 'TEACHER',
      title: 'Teacher Portal',
      desc: 'Access your dashboard, sessions & AI-graded assessments',
      path: '/login',
    }
  ]

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: '#ffffff',
      display: 'flex',
      fontFamily: "'Nunito', 'Segoe UI', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif",
      overflow: 'hidden',
    }}>

      {/* Left decorative panel */}
      <div style={{
        width: '42%',
        background: 'linear-gradient(160deg, rgb(232,245,189) 0%, rgb(199,234,187) 40%, rgb(162,203,139) 100%)',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}>
        <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />

        <div style={{
          position: 'absolute', top: '-80px', left: '-80px',
          width: '320px', height: '320px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.15)',
        }} />
        <div style={{
          position: 'absolute', bottom: '-60px', right: '-60px',
          width: '260px', height: '260px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.12)',
        }} />
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '180px', height: '180px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.18)',
        }} />

        {/* Left panel content */}
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '40px' }}>
          <div style={{
            fontSize: '64px', marginBottom: '20px',
            filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.1))',
          }}>
            <UserCheck size={64} color="#14401e" />
          </div>
          <h2 style={{
            fontSize: '13px', fontWeight: '700', letterSpacing: '4px',
            textTransform: 'uppercase', color: 'rgba(30,70,30,0.6)',
            margin: '0 0 12px',
          }}>Teacher Assessment</h2>
          <h1 style={{
            fontSize: '36px', fontWeight: '900', color: 'rgb(20,60,20)',
            margin: '0 0 16px', lineHeight: 1.15, letterSpacing: '-0.5px',
          }}>CRM Platform</h1>
          <p style={{
            fontSize: '14px', color: 'rgba(20,60,20,0.55)',
            lineHeight: 1.7, maxWidth: '240px', margin: '0 auto', fontWeight: '500',
          }}>
            AI-powered grading, analytics, and student performance tracking
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '28px', alignItems: 'center' }}>
            {['✦ AI Grading Engine', '✦ Azure OCR', '✦ Real-time Analytics'].map((f, i) => (
              <div key={i} style={{
                background: 'rgba(255,255,255,0.45)',
                backdropFilter: 'blur(8px)',
                padding: '6px 16px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: '700',
                color: 'rgb(20,70,20)',
                letterSpacing: '0.3px',
              }}>{f}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px',
        background: '#ffffff',
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateX(0)' : 'translateX(20px)',
        transition: 'opacity 0.6s ease, transform 0.6s ease',
      }}>
        <div style={{
          fontSize: '11px', fontWeight: '800', letterSpacing: '3px',
          textTransform: 'uppercase', color: 'rgb(132,177,121)',
          marginBottom: '12px',
        }}>Welcome Back</div>

        <h2 style={{
          fontSize: '32px', fontWeight: '900', color: '#0f172a',
          margin: '0 0 8px', letterSpacing: '-0.5px',
        }}>Choose your portal</h2>
        <p style={{
          fontSize: '14px', color: '#94a3b8', fontWeight: '500',
          margin: '0 0 44px',
        }}>Select the portal that matches your role</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', maxWidth: '380px' }}>
          {cards.map(card => {
            const Icon = card.icon
            return (
              <div
                key={card.id}
                onClick={() => navigate(card.path)}
                onMouseEnter={() => setHoveredCard(card.id)}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  background: hoveredCard === card.id
                    ? 'linear-gradient(135deg, rgb(232,245,189), rgb(199,234,187))'
                    : '#f8fafc',
                  border: `2px solid ${hoveredCard === card.id ? 'rgb(132,177,121)' : '#f1f5f9'}`,
                  borderRadius: '16px',
                  padding: '24px 28px',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                  transform: hoveredCard === card.id ? 'translateX(6px)' : 'translateX(0)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '20px',
                  boxShadow: hoveredCard === card.id
                    ? '0 8px 32px rgba(132,177,121,0.25)'
                    : '0 1px 4px rgba(0,0,0,0.04)',
                }}
              >
                <div style={{
                  width: '54px', height: '54px', borderRadius: '14px', flexShrink: 0,
                  background: hoveredCard === card.id ? 'rgba(255,255,255,0.7)' : 'rgb(232,245,189)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '26px',
                  transition: 'all 0.25s ease',
                }}>
                  <Icon size={26} color={hoveredCard === card.id ? 'rgb(132,177,121)' : 'rgb(20,60,20)'} />
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: '10px', fontWeight: '800', letterSpacing: '2.5px',
                    color: 'rgb(132,177,121)', marginBottom: '4px',
                  }}>{card.label}</div>
                  <div style={{
                    fontSize: '16px', fontWeight: '800', color: '#0f172a',
                    marginBottom: '4px',
                  }}>{card.title}</div>
                  <div style={{
                    fontSize: '12px', color: '#94a3b8', lineHeight: 1.5,
                    fontWeight: '500',
                  }}>{card.desc}</div>
                </div>

                <div style={{
                  fontSize: '20px',
                  color: hoveredCard === card.id ? 'rgb(132,177,121)' : '#cbd5e1',
                  transition: 'all 0.25s ease',
                  transform: hoveredCard === card.id ? 'translateX(4px)' : 'translateX(0)',
                }}>→</div>
              </div>
            )
          })}
        </div>

        <div style={{
          marginTop: '36px', fontSize: '13px', color: '#cbd5e1',
          textAlign: 'center', fontWeight: '600',
        }}>
          New teacher?{' '}
          <span
            onClick={() => navigate('/signup')}
            style={{
              color: 'rgb(132,177,121)', fontWeight: '700',
              cursor: 'pointer', textDecoration: 'underline',
            }}
          >Create an account</span>
        </div>
      </div>
    </div>
  )
}