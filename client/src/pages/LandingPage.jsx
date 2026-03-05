import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { BookOpen, Shield, UserCheck, Zap, Upload, FileBarChart, Star, ArrowRight, CheckCircle, Menu, X } from 'lucide-react'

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    injectFont()
    setMounted(true)

    const handleScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handleScroll)

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const particles = Array.from({ length: 50 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 2.5 + 1,
      opacity: Math.random() * 0.4 + 0.1,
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
        ctx.fillStyle = `rgba(132,177,121,${p.opacity})`
        ctx.fill()
      })
      particles.forEach((a, i) => particles.slice(i + 1).forEach(b => {
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        if (d < 110) {
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
          ctx.strokeStyle = `rgba(162,203,139,${0.13 * (1 - d / 110)})`
          ctx.lineWidth = 0.8; ctx.stroke()
        }
      }))
      animId = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(animId); window.removeEventListener('scroll', handleScroll); window.removeEventListener('resize', resize) }
  }, [])

  const portalCards = [
    { id: 'admin', icon: Shield, label: 'ADMIN', title: 'Admin Portal', desc: 'Manage teachers, monitor sessions & system analytics', path: '/admin/login' },
    { id: 'teacher', icon: BookOpen, label: 'TEACHER', title: 'Teacher Portal', desc: 'Access your dashboard, sessions & AI-graded assessments', path: '/login' },
  ]

  const features = [
    {
      icon: Zap,
      title: 'AI Grading Engine',
      desc: 'Upload answer sheets and receive detailed, rubric-aligned grades in minutes — powered by advanced LLMs.',
      highlights: ['Groq LLM powered', 'Rubric-based scoring', 'Instant feedback'],
    },
    {
      icon: Upload,
      title: 'Batch Uploads',
      desc: 'Upload entire class sets at once. PDF, JPG, PNG — drag, drop, done. No manual entry ever again.',
      highlights: ['PDF & image support', 'Drag & drop UI', 'Parallel processing'],
    },
    {
      icon: FileBarChart,
      title: 'Instant Reports',
      desc: 'Generate detailed session reports with score distributions, trends and per-student breakdowns.',
      highlights: ['CSV & PDF exports', 'Score analytics', 'Class insights'],
    },
  ]

  const stats = [
    { value: '10×', label: 'Faster grading' },
    { value: '98%', label: 'Accuracy rate' },
    { value: '500+', label: 'Teachers using' },
    { value: '<2min', label: 'Per submission' },
  ]

  return (
    <div style={{ fontFamily: "'Nunito', 'Segoe UI', sans-serif", background: '#fff', color: '#0f172a', overflowX: 'hidden' }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.06); } }
        @keyframes float { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
        .fade-up { animation: fadeUp 0.7s cubic-bezier(.22,1,.36,1) both; }
        .fade-up-1 { animation-delay: 0.1s; }
        .fade-up-2 { animation-delay: 0.22s; }
        .fade-up-3 { animation-delay: 0.34s; }
        .fade-up-4 { animation-delay: 0.46s; }
        .hero-badge { animation: fadeIn 0.5s ease both; }
        .cta-pulse:hover { animation: pulse 0.6s ease; }
        .float-icon { animation: float 4s ease-in-out infinite; }
        .nav-link { transition: color 0.2s; }
        .nav-link:hover { color: rgb(132,177,121) !important; }
        .feature-card { transition: all 0.28s cubic-bezier(.22,1,.36,1); }
        .feature-card:hover { transform: translateY(-6px); box-shadow: 0 20px 48px rgba(132,177,121,0.18) !important; border-color: rgb(162,203,139) !important; }
        .portal-card { transition: all 0.25s cubic-bezier(.22,1,.36,1); }
        .portal-card:hover { transform: translateX(6px); }
        .stat-card { transition: all 0.2s; }
        .stat-card:hover { transform: translateY(-3px); }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
        background: scrolled ? 'rgba(255,255,255,0.95)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid rgb(232,245,189)' : '1px solid transparent',
        transition: 'all 0.3s ease',
        padding: '0 40px',
        height: 68,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: 12, background: 'linear-gradient(135deg, rgb(132,177,121), rgb(99,148,89))', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(132,177,121,0.35)' }}>
            <UserCheck size={19} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: '#0f172a', letterSpacing: '-0.3px' }}>Teacher CRM</div>
            <div style={{ fontSize: 10, color: 'rgb(132,177,121)', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Assessment Platform</div>
          </div>
        </div>

        {/* Nav links desktop */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          {['Features', 'How it Works', 'Pricing'].map(l => (
            <span key={l} className="nav-link" style={{ fontSize: 14, fontWeight: 600, color: '#475569', cursor: 'pointer' }}>{l}</span>
          ))}
        </div>

        {/* Auth buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => navigate('/login')} style={{ padding: '8px 20px', borderRadius: 10, border: '1.5px solid rgb(199,234,187)', background: 'transparent', color: 'rgb(80,130,70)', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgb(232,245,189)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}>
            Login
          </button>
          <button onClick={() => navigate('/signup')} style={{ padding: '8px 20px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, rgb(132,177,121), rgb(99,148,89))', color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 14px rgba(132,177,121,0.35)', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(132,177,121,0.45)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(132,177,121,0.35)' }}>
            Sign Up Free
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', overflow: 'hidden', background: 'linear-gradient(160deg, rgb(248,253,246) 0%, rgb(232,245,189) 50%, rgb(199,234,187) 100%)' }}>
        <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />

        {/* Decorative blobs */}
        <div style={{ position: 'absolute', top: -120, right: -120, width: 500, height: 500, borderRadius: '50%', background: 'rgba(132,177,121,0.12)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -80, left: -80, width: 350, height: 350, borderRadius: '50%', background: 'rgba(199,234,187,0.2)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 1200, margin: '0 auto', padding: '120px 40px 80px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center', width: '100%' }}>

          {/* Left: copy */}
          <div>
            <div className="hero-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'rgba(132,177,121,0.15)', border: '1.5px solid rgba(132,177,121,0.35)', borderRadius: 999, padding: '5px 14px', marginBottom: 24 }}>
              <Zap size={12} color="rgb(80,130,70)" />
              <span style={{ fontSize: 11, fontWeight: 800, color: 'rgb(60,110,50)', letterSpacing: '1px', textTransform: 'uppercase' }}>AI-Powered Grading</span>
            </div>

            <h1 className="fade-up fade-up-1" style={{ fontSize: 52, fontWeight: 900, color: '#0f172a', lineHeight: 1.1, margin: '0 0 20px', letterSpacing: '-1.5px' }}>
              Grade Smarter,<br />
              <span style={{ color: 'rgb(99,148,89)' }}>Not Harder.</span>
            </h1>

            <p className="fade-up fade-up-2" style={{ fontSize: 17, color: '#475569', lineHeight: 1.7, margin: '0 0 36px', maxWidth: 460, fontWeight: 500 }}>
              AI-powered grading for teachers — upload answer sheets, get detailed results in minutes. No more late nights marking.
            </p>

            <div className="fade-up fade-up-3" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 40 }}>
              <button className="cta-pulse" onClick={() => navigate('/signup')} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 28px', borderRadius: 14, border: 'none', background: 'linear-gradient(135deg, rgb(132,177,121), rgb(80,140,70))', color: '#fff', fontWeight: 800, fontSize: 15, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 6px 24px rgba(132,177,121,0.45)', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 32px rgba(132,177,121,0.55)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(132,177,121,0.45)' }}>
                Start Free Trial <ArrowRight size={16} />
              </button>
              <button onClick={() => navigate('/login')} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 24px', borderRadius: 14, border: '2px solid rgb(199,234,187)', background: '#fff', color: 'rgb(60,110,50)', fontWeight: 700, fontSize: 15, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgb(232,245,189)' }}
                onMouseLeave={e => { e.currentTarget.style.background = '#fff' }}>
                Login to Dashboard
              </button>
            </div>

            <div className="fade-up fade-up-4" style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              {['No credit card required', 'Free forever plan', 'Setup in 2 minutes'].map((t, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#64748b' }}>
                  <CheckCircle size={14} color="rgb(132,177,121)" />{t}
                </div>
              ))}
            </div>
          </div>

          {/* Right: portal cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'rgb(132,177,121)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 4 }}>Choose your portal</div>
            {portalCards.map(card => {
              const Icon = card.icon
              return (
                <div key={card.id} className="portal-card"
                  onClick={() => navigate(card.path)}
                  onMouseEnter={() => setHoveredCard(card.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                  style={{ background: hoveredCard === card.id ? 'linear-gradient(135deg, rgba(255,255,255,0.95), rgb(240,252,236))' : 'rgba(255,255,255,0.85)', border: `2px solid ${hoveredCard === card.id ? 'rgb(132,177,121)' : 'rgb(199,234,187)'}`, borderRadius: 18, padding: '22px 24px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 18, backdropFilter: 'blur(8px)', boxShadow: hoveredCard === card.id ? '0 12px 36px rgba(132,177,121,0.2)' : '0 2px 12px rgba(0,0,0,0.04)' }}>
                  <div style={{ width: 52, height: 52, borderRadius: 14, background: hoveredCard === card.id ? 'rgb(232,245,189)' : 'rgb(248,253,246)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.25s' }}>
                    <Icon size={24} color={hoveredCard === card.id ? 'rgb(80,130,70)' : 'rgb(130,170,120)'} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '2px', color: 'rgb(132,177,121)', marginBottom: 3 }}>{card.label}</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#0f172a', marginBottom: 3 }}>{card.title}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500, lineHeight: 1.5 }}>{card.desc}</div>
                  </div>
                  <div style={{ color: hoveredCard === card.id ? 'rgb(132,177,121)' : '#cbd5e1', fontSize: 20, transition: 'all 0.25s', transform: hoveredCard === card.id ? 'translateX(4px)' : 'none' }}>→</div>
                </div>
              )
            })}

            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginTop: 8 }}>
              {stats.map((s, i) => (
                <div key={i} className="stat-card" style={{ background: 'rgba(255,255,255,0.85)', borderRadius: 14, padding: '14px 10px', textAlign: 'center', border: '1.5px solid rgb(232,245,189)', backdropFilter: 'blur(8px)' }}>
                  <div style={{ fontSize: 20, fontWeight: 900, color: 'rgb(60,110,50)', letterSpacing: '-0.5px' }}>{s.value}</div>
                  <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 700, marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ background: '#fff', padding: '100px 40px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'rgb(232,245,189)', border: '1px solid rgb(199,234,187)', borderRadius: 999, padding: '5px 14px', marginBottom: 16 }}>
              <Star size={12} color="rgb(80,130,70)" />
              <span style={{ fontSize: 11, fontWeight: 800, color: 'rgb(60,110,50)', letterSpacing: '1px', textTransform: 'uppercase' }}>Everything you need</span>
            </div>
            <h2 style={{ fontSize: 40, fontWeight: 900, color: '#0f172a', margin: '0 0 14px', letterSpacing: '-1px' }}>Built for modern teachers</h2>
            <p style={{ fontSize: 16, color: '#64748b', maxWidth: 500, margin: '0 auto', lineHeight: 1.7, fontWeight: 500 }}>From upload to report — our AI handles the heavy lifting so you can focus on teaching.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 }}>
            {features.map((f, i) => {
              const Icon = f.icon
              return (
                <div key={i} className="feature-card" style={{ background: '#f8fafc', borderRadius: 20, padding: '32px 28px', border: '1.5px solid #f1f5f9', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', cursor: 'default' }}>
                  <div style={{ width: 52, height: 52, borderRadius: 16, background: 'linear-gradient(135deg, rgb(232,245,189), rgb(199,234,187))', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, boxShadow: '0 4px 14px rgba(132,177,121,0.2)' }}>
                    <Icon size={24} color="rgb(80,130,70)" />
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: '0 0 10px', letterSpacing: '-0.3px' }}>{f.title}</h3>
                  <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.7, margin: '0 0 20px', fontWeight: 500 }}>{f.desc}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {f.highlights.map((h, j) => (
                      <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: 'rgb(60,110,50)' }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgb(132,177,121)', flexShrink: 0 }} />
                        {h}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ background: 'linear-gradient(160deg, rgb(248,253,246), rgb(232,245,189))', padding: '100px 40px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: '#fff', border: '1px solid rgb(199,234,187)', borderRadius: 999, padding: '5px 14px', marginBottom: 16 }}>
            <CheckCircle size={12} color="rgb(80,130,70)" />
            <span style={{ fontSize: 11, fontWeight: 800, color: 'rgb(60,110,50)', letterSpacing: '1px', textTransform: 'uppercase' }}>How it works</span>
          </div>
          <h2 style={{ fontSize: 38, fontWeight: 900, color: '#0f172a', margin: '0 0 56px', letterSpacing: '-1px' }}>Three steps to zero marking</h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 0, position: 'relative' }}>
            {/* Connector line */}
            <div style={{ position: 'absolute', top: 36, left: '16.5%', right: '16.5%', height: 2, background: 'linear-gradient(90deg, rgb(199,234,187), rgb(132,177,121), rgb(199,234,187))', zIndex: 0 }} />

            {[
              { step: '01', title: 'Create a Session', desc: 'Set up your grading session with a rubric and total marks.' },
              { step: '02', title: 'Upload Answer Sheets', desc: 'Drag & drop PDF or image files for your entire class.' },
              { step: '03', title: 'Get AI Results', desc: 'Review AI-generated scores, feedback and export reports.' },
            ].map((s, i) => (
              <div key={i} style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 20px' }}>
                <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, rgb(132,177,121), rgb(80,140,70))', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, boxShadow: '0 6px 20px rgba(132,177,121,0.35)', border: '4px solid #fff' }}>
                  <span style={{ fontSize: 16, fontWeight: 900, color: '#fff' }}>{s.step}</span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', margin: '0 0 8px' }}>{s.title}</h3>
                <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.65, fontWeight: 500, maxWidth: 200 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section style={{ background: 'linear-gradient(135deg, rgb(80,130,70), rgb(50,100,45))', padding: '80px 40px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -60, right: -60, width: 280, height: 280, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', bottom: -40, left: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 600, margin: '0 auto' }}>
          <h2 style={{ fontSize: 38, fontWeight: 900, color: '#fff', margin: '0 0 14px', letterSpacing: '-0.8px' }}>Ready to grade smarter?</h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.75)', margin: '0 0 36px', lineHeight: 1.65, fontWeight: 500 }}>Join hundreds of teachers saving hours every week with AI grading.</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => navigate('/signup')} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 28px', borderRadius: 14, border: 'none', background: '#fff', color: 'rgb(60,110,50)', fontWeight: 800, fontSize: 15, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 6px 20px rgba(0,0,0,0.2)', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)' }}>
              Start Free Trial <ArrowRight size={16} />
            </button>
            <button onClick={() => navigate('/login')} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 24px', borderRadius: 14, border: '2px solid rgba(255,255,255,0.4)', background: 'transparent', color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}>
              Login
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: '#0f172a', padding: '48px 40px 32px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 32, marginBottom: 40 }}>
            {/* Brand */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, rgb(132,177,121), rgb(99,148,89))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <UserCheck size={18} color="white" />
                </div>
                <div style={{ fontWeight: 800, fontSize: 15, color: '#fff' }}>Teacher CRM</div>
              </div>
              <p style={{ fontSize: 13, color: '#64748b', maxWidth: 220, lineHeight: 1.65, margin: 0, fontWeight: 500 }}>AI-powered grading and assessment management for modern teachers.</p>
            </div>

            {/* Links */}
            {[
              { title: 'Product', links: ['Features', 'How it Works', 'Pricing', 'Changelog'] },
              { title: 'Company', links: ['About', 'Blog', 'Careers', 'Contact'] },
              { title: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy'] },
            ].map((col, i) => (
              <div key={i}>
                <div style={{ fontSize: 11, fontWeight: 800, color: 'rgb(132,177,121)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 14 }}>{col.title}</div>
                {col.links.map(l => (
                  <div key={l} style={{ fontSize: 13, color: '#64748b', marginBottom: 9, cursor: 'pointer', fontWeight: 500, transition: 'color 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                    onMouseLeave={e => e.currentTarget.style.color = '#64748b'}>{l}</div>
                ))}
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid #1e293b', paddingTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ fontSize: 13, color: '#475569', fontWeight: 500 }}>© {new Date().getFullYear()} Teacher CRM. All rights reserved.</div>
            <div style={{ display: 'flex', gap: 6 }}>
              {['AI Grading', 'Azure OCR', 'Groq LLM'].map(t => (
                <span key={t} style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 999, background: 'rgba(132,177,121,0.15)', color: 'rgb(162,203,139)', border: '1px solid rgba(132,177,121,0.2)' }}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}